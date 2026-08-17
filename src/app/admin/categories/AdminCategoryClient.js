"use client";

import { useState, useTransition, useOptimistic } from "react";
import { createCategory, updateCategory, deleteCategory } from "@/app/actions/admin";
import { toast } from "sonner";
import { Playfair_Display } from "next/font/google";
import ConfirmModal from "@/components/ui/ConfirmModal";
import CloudinaryUpload from "@/components/admin/CloudinaryUpload";

const playfair = Playfair_Display({ subsets: ['latin'], style: ['italic', 'normal'] });

export default function AdminCategoryClient({ categories }) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, categoryId: null });
  const [imageUrl, setImageUrl] = useState("");
  const [isPending, startTransition] = useTransition();

  const [optimisticCategories, dispatchCategories] = useOptimistic(
    categories,
    (state, action) => {
      switch (action.type) {
        case 'ADD':
          return [...state, { ...action.payload, id: `temp-${Date.now()}`, _count: { products: 0 } }];
        case 'UPDATE':
          return state.map(c => c.id === action.payload.id ? { ...c, ...action.payload } : c);
        case 'DELETE':
          return state.filter(c => c.id !== action.payload);
        default:
          return state;
      }
    }
  );

  const handleOpenAdd = () => {
    setEditingCategory(null);
    setImageUrl("");
    setIsAdding(!isAdding);
  };

  const handleOpenEdit = (category) => {
    setEditingCategory(category);
    setImageUrl(category.imageUrl || "");
    setIsAdding(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    formData.append("imageUrl", imageUrl);

    const name = formData.get("name");
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    startTransition(async () => {
      if (editingCategory) {
        dispatchCategories({ type: 'UPDATE', payload: { id: editingCategory.id, name, slug, imageUrl } });
        const res = await updateCategory(editingCategory.id, formData);
        if (res.success) toast.success("Category updated successfully!");
        else toast.error(res.error || "Failed to update category");
      } else {
        dispatchCategories({ type: 'ADD', payload: { name, slug, imageUrl } });
        const res = await createCategory(formData);
        if (res.success) toast.success("Category created successfully!");
        else toast.error(res.error || "Failed to create category");
      }
      setIsAdding(false);
      setEditingCategory(null);
      setImageUrl("");
    });
  };

  const handleDelete = (id, productCount) => {
    if (productCount > 0) {
      toast.error("Cannot delete category because it has active products.");
      return;
    }
    setDeleteModal({ isOpen: true, categoryId: id });
  };

  const confirmDelete = () => {
    if (!deleteModal.categoryId) return;
    const idToDelete = deleteModal.categoryId;
    setDeleteModal({ isOpen: false, categoryId: null });

    startTransition(async () => {
      dispatchCategories({ type: 'DELETE', payload: idToDelete });
      const res = await deleteCategory(idToDelete);
      if (res.success) {
        toast.success("Category deleted.");
      } else {
        toast.error(res.error || "Failed to delete category.");
      }
    });
  };

  return (
    <div>
      {/* Action Bar */}
      <div className="mb-6 flex justify-end">
        <button 
          onClick={handleOpenAdd}
          className="bg-[#1A1A1A] text-white px-6 py-3 font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors rounded-sm"
        >
          {isAdding && !editingCategory ? "Cancel" : "+ Add New Category"}
        </button>
      </div>

      {/* Add/Edit Category Form */}
      {isAdding && (
        <div className="bg-white p-8 border border-[#EAE5DF] rounded-sm mb-12 animate-in slide-in-from-top-4 duration-300 shadow-sm">
          <h2 className={`font-serif text-2xl text-[#1A1A1A] mb-6 ${playfair.className}`}>
            {editingCategory ? "Edit Category" : "Create Category"}
          </h2>
          
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="w-full">
              <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Category Name</label>
              <input 
                required 
                name="name" 
                type="text" 
                defaultValue={editingCategory?.name || ""}
                placeholder="e.g. Winter Collection"
                className="w-full h-12 border border-[#EAE5DF] bg-transparent px-4 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" 
              />
            </div>

            <div className="w-full">
              <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Category Image (Required for Homepage Sections)</label>
              
              {imageUrl ? (
                <div className="relative w-full h-48 bg-[#F4F0E8] rounded-sm overflow-hidden mb-4 border border-[#EAE5DF]">
                  <img src={imageUrl} alt="Category preview" className="w-full h-full object-cover mix-blend-multiply" />
                  <button 
                    type="button"
                    onClick={() => setImageUrl("")}
                    className="absolute top-2 right-2 bg-white text-[#1A1A1A] p-2 rounded-full shadow-sm hover:bg-[#FDFBF7]"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                  </button>
                </div>
              ) : (
                <CloudinaryUpload 
                  onUploadSuccess={(url) => setImageUrl(url)} 
                  text="Click to Upload Category Image"
                />
              )}
            </div>

            <div className="flex gap-4">
              <button 
                type="submit" 
                disabled={isPending}
                className="flex-1 h-12 bg-[#1A1A1A] text-white font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors rounded-sm disabled:opacity-50"
              >
                {isPending ? "Saving..." : (editingCategory ? "Update Category" : "Save Category")}
              </button>
              {editingCategory && (
                <button 
                  type="button" 
                  onClick={() => {
                    setIsAdding(false);
                    setEditingCategory(null);
                    setImageUrl("");
                  }}
                  className="w-1/3 h-12 border border-[#EAE5DF] text-[#1A1A1A] font-sans text-[10px] uppercase tracking-widest hover:border-[#1A1A1A] transition-colors rounded-sm"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Category List */}
      <div className="bg-white border border-[#EAE5DF] rounded-sm overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FDFBF7] border-b border-[#EAE5DF]">
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium w-16">Image</th>
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium">Category Name</th>
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium">Slug</th>
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium text-center">Products Linked</th>
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {optimisticCategories.map(category => (
                <tr key={category.id} className={`border-b border-[#EAE5DF] last:border-0 hover:bg-[#FDFBF7] transition-all ${isPending ? 'opacity-70' : 'opacity-100'}`}>
                  <td className="p-4">
                    {category.imageUrl ? (
                      <div className="w-10 h-10 bg-[#F4F0E8] rounded-sm overflow-hidden">
                        <img src={category.imageUrl} alt={category.name} className="w-full h-full object-cover mix-blend-multiply" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 bg-[#F4F0E8] rounded-sm flex items-center justify-center text-[#8A8784]">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                      </div>
                    )}
                  </td>
                  <td className="p-4">
                    <p className="font-serif text-lg text-[#1A1A1A]">{category.name}</p>
                  </td>
                  <td className="p-4 font-sans text-xs text-[#666666]">
                    /{category.slug}
                  </td>
                  <td className="p-4 text-center">
                    <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-sans text-xs ${category._count?.products > 0 ? 'bg-[#F4F0E8] text-[#1A1A1A]' : 'bg-gray-100 text-gray-400'}`}>
                      {category._count?.products || 0}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleOpenEdit(category)}
                        disabled={isPending}
                        className="px-3 py-1.5 border border-[#EAE5DF] text-[#1A1A1A] font-sans text-[9px] uppercase tracking-widest hover:border-[#1A1A1A] transition-all rounded-sm disabled:opacity-50"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(category.id, category._count?.products || 0)}
                        disabled={isPending}
                        className={`px-3 py-1.5 border font-sans text-[9px] uppercase tracking-widest transition-all rounded-sm disabled:opacity-50 ${category._count?.products > 0 ? 'border-[#EAE5DF] text-[#CCCCCC] cursor-not-allowed' : 'border-[#FFE5E5] text-[#CC0000] hover:bg-[#FFF5F5] hover:border-[#CC0000]'}`}
                        title={category._count?.products > 0 ? "Cannot delete category with active products" : "Delete category"}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {optimisticCategories.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-12 text-center font-sans text-sm text-[#8A8784]">
                    No categories found. Click "Add New Category" to create your first one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal 
        isOpen={deleteModal.isOpen} 
        title="Delete Category" 
        message="Are you sure you want to delete this category? This action cannot be undone." 
        confirmText="Delete" 
        cancelText="Cancel" 
        isDestructive={true} 
        onConfirm={confirmDelete} 
        onCancel={() => setDeleteModal({ isOpen: false, categoryId: null })} 
      />
    </div>
  );
}
