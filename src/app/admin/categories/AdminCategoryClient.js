"use client";

import { useState } from "react";
import { createCategory, deleteCategory } from "@/app/actions/admin";
import { toast } from "sonner";
import { Playfair_Display } from "next/font/google";

const playfair = Playfair_Display({ subsets: ['latin'], style: ['italic', 'normal'] });

export default function AdminCategoryClient({ categories }) {
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    const res = await createCategory(formData);
    
    if (res.success) {
      toast.success("Category created successfully!");
      setIsAdding(false);
      e.target.reset();
    } else {
      toast.error(res.error || "Failed to create category");
    }
    setLoading(false);
  };

  const handleDelete = async (id, productCount) => {
    if (productCount > 0) {
      toast.error("Cannot delete category because it has active products.");
      return;
    }
    
    if (confirm("Are you sure you want to delete this category?")) {
      const res = await deleteCategory(id);
      if (res.success) {
        toast.success("Category deleted.");
      } else {
        toast.error(res.error);
      }
    }
  };

  return (
    <div>
      {/* Action Bar */}
      <div className="mb-6 flex justify-end">
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-[#1A1A1A] text-white px-6 py-3 font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors rounded-sm"
        >
          {isAdding ? "Cancel" : "+ Add New Category"}
        </button>
      </div>

      {/* Add Category Form */}
      {isAdding && (
        <div className="bg-white p-8 border border-[#EAE5DF] rounded-sm mb-12 animate-in slide-in-from-top-4 duration-300 shadow-sm">
          <h2 className={`font-serif text-2xl text-[#1A1A1A] mb-6 ${playfair.className}`}>Create Category</h2>
          
          <form onSubmit={handleAddCategory} className="flex flex-col gap-4">
            <div className="w-full">
              <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Category Name</label>
              <input 
                required 
                name="name" 
                type="text" 
                placeholder="e.g. Winter Collection"
                className="w-full h-12 border border-[#EAE5DF] bg-transparent px-4 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" 
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full h-12 bg-[#1A1A1A] text-white font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors rounded-sm disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Category"}
            </button>
          </form>
        </div>
      )}

      {/* Category List */}
      <div className="bg-white border border-[#EAE5DF] rounded-sm overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FDFBF7] border-b border-[#EAE5DF]">
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium">Category Name</th>
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium">Slug</th>
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium text-center">Products Linked</th>
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map(category => (
                <tr key={category.id} className="border-b border-[#EAE5DF] last:border-0 hover:bg-[#FDFBF7] transition-colors">
                  <td className="p-4">
                    <p className="font-serif text-lg text-[#1A1A1A]">{category.name}</p>
                  </td>
                  <td className="p-4 font-sans text-xs text-[#666666]">
                    /{category.slug}
                  </td>
                  <td className="p-4 text-center">
                    <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-sans text-xs ${category._count.products > 0 ? 'bg-[#F4F0E8] text-[#1A1A1A]' : 'bg-gray-100 text-gray-400'}`}>
                      {category._count.products}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => handleDelete(category.id, category._count.products)}
                      className={`px-3 py-1.5 border font-sans text-[9px] uppercase tracking-widest transition-all rounded-sm ${category._count.products > 0 ? 'border-[#EAE5DF] text-[#CCCCCC] cursor-not-allowed' : 'border-[#FFE5E5] text-[#CC0000] hover:bg-[#FFF5F5] hover:border-[#CC0000]'}`}
                      title={category._count.products > 0 ? "Cannot delete category with active products" : "Delete category"}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-12 text-center font-sans text-sm text-[#8A8784]">
                    No categories found. Click "Add New Category" to create your first one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
