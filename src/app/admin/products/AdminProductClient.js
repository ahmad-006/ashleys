"use client";

import { useState, useRef, useTransition, useOptimistic } from "react";
import { addProduct, updateProduct, deleteProduct } from "@/app/actions/admin";
import CloudinaryUpload from "@/components/admin/CloudinaryUpload";
import { toast } from "sonner";
import { Playfair_Display } from "next/font/google";
import ConfirmModal from "@/components/ui/ConfirmModal";

const playfair = Playfair_Display({ subsets: ['latin'], style: ['italic', 'normal'] });

export default function AdminProductClient({ products, categories }) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [uploadedGalleryUrls, setUploadedGalleryUrls] = useState([]);
  const formRef = useRef(null);
  const [isPending, startTransition] = useTransition();

  const [optimisticProducts, dispatchProducts] = useOptimistic(
    products,
    (state, action) => {
      switch (action.type) {
        case 'DELETE':
          return state.filter(p => p.id !== action.payload);
        case 'ADD':
          return [action.payload, ...state];
        case 'UPDATE':
          return state.map(p => p.id === action.payload.id ? { ...p, ...action.payload } : p);
        default:
          return state;
      }
    }
  );
  
  // Category State
  const [selectedCategory, setSelectedCategory] = useState("");
  const [newCategoryName, setNewCategoryName] = useState("");

  // Specifications State
  const [specs, setSpecs] = useState([{ key: "", value: "" }]);

  // Variants State
  const [variants, setVariants] = useState([]);

  const [deleteModal, setDeleteModal] = useState({ isOpen: false, productId: null });
  const [searchTerm, setSearchTerm] = useState("");

  const filteredProducts = optimisticProducts.filter(product => 
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    product.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setUploadedImageUrl(product.imageUrl || "");
    setUploadedGalleryUrls(product.images || []);
    setSelectedCategory(product.categoryId || "");
    setNewCategoryName("");
    
    let parsedSpecs = [{ key: "", value: "" }];
    if (product.specifications) {
      if (Array.isArray(product.specifications)) {
        parsedSpecs = product.specifications.length > 0 ? product.specifications : [{ key: "", value: "" }];
      } else if (typeof product.specifications === 'object') {
        parsedSpecs = Object.entries(product.specifications).map(([key, value]) => ({ key, value }));
      }
    }
    setSpecs(parsedSpecs);
    setVariants(product.variants || []);
    setIsAdding(true);
    
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleDeleteClick = (id) => {
    setDeleteModal({ isOpen: true, productId: id });
  };

  const confirmDelete = () => {
    if (!deleteModal.productId) return;
    const idToDelete = deleteModal.productId;
    setDeleteModal({ isOpen: false, productId: null });

    startTransition(async () => {
      dispatchProducts({ type: 'DELETE', payload: idToDelete });
      const res = await deleteProduct(idToDelete);
      if (res.success) {
        toast.success("Product deleted successfully.");
      } else {
        toast.error(res.error || "Failed to delete product.");
      }
    });
  };

  const handleAddSpec = () => setSpecs([...specs, { key: "", value: "" }]);
  const handleRemoveSpec = (index) => setSpecs(specs.filter((_, i) => i !== index));
  const handleSpecChange = (index, field, val) => {
    const newSpecs = [...specs];
    newSpecs[index][field] = val;
    setSpecs(newSpecs);
  };

  const handleAddVariant = () => setVariants([...variants, { option1Value: "", option2Value: "", option3Value: "", sku: "", price: "", weight: "", imageUrl: "", inventoryCount: 10 }]);
  const handleRemoveVariant = (index) => setVariants(variants.filter((_, i) => i !== index));
  const handleVariantChange = (index, field, val) => {
    const newVariants = [...variants];
    newVariants[index][field] = val;
    setVariants(newVariants);
  };
  const handleVariantImageUpload = (index, url) => {
    const newVariants = [...variants];
    newVariants[index].imageUrl = url;
    setVariants(newVariants);
  };

  const handleAddOrUpdateProduct = async (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);
    if (uploadedImageUrl) {
      formData.append("imageUrl", uploadedImageUrl);
    } else if (!editingProduct) {
      toast.error("Please upload a primary product image first.");
      return;
    }

    if (uploadedGalleryUrls.length > 0) {
      formData.append("images", JSON.stringify(uploadedGalleryUrls));
    }

    if (selectedCategory === "create-new" && !newCategoryName.trim()) {
      toast.error("Please provide a name for the new category.");
      return;
    }
    
    // Filter out empty specs
    const validSpecs = specs.filter(s => s.key.trim() !== "" && s.value.trim() !== "");
    if (validSpecs.length > 0) {
      formData.append("specifications", JSON.stringify(validSpecs));
    }

    // Process Variants
    const validVariants = variants.filter(v => v.option1Value || v.option2Value || v.option3Value);
    if (validVariants.length > 0) {
      formData.append("variants", JSON.stringify(validVariants));
    }

    const optimisticPayload = {
      id: editingProduct ? editingProduct.id : `temp-${Date.now()}`,
      name: formData.get("name"),
      price: parseInt(formData.get("price")),
      compareAtPrice: formData.get("compareAtPrice") ? parseInt(formData.get("compareAtPrice")) : null,
      inventoryCount: parseInt(formData.get("inventoryCount")),
      isFeatured: formData.get("isFeatured") === "on",
      imageUrl: uploadedImageUrl,
      category: categories.find(c => c.id === selectedCategory) || { name: newCategoryName || "Unknown" },
      categoryId: selectedCategory
    };

    startTransition(async () => {
      if (editingProduct) {
        dispatchProducts({ type: 'UPDATE', payload: optimisticPayload });
        const res = await updateProduct(editingProduct.id, formData);
        if (res.success) {
          toast.success("Product updated successfully!");
        } else {
          toast.error(res.error || "Failed to update product");
        }
      } else {
        dispatchProducts({ type: 'ADD', payload: optimisticPayload });
        const res = await addProduct(formData);
        if (res.success) {
          toast.success("Product added successfully!");
        } else {
          toast.error(res.error || "Failed to add product");
        }
      }

      setIsAdding(false);
      setEditingProduct(null);
      setUploadedImageUrl("");
      setUploadedGalleryUrls([]);
      setSpecs([{ key: "", value: "" }]);
      setVariants([]);
      setSelectedCategory("");
      setNewCategoryName("");
      e.target.reset();
    });
  };

  const toggleAdding = () => {
    if (isAdding) {
      setEditingProduct(null);
      setUploadedImageUrl("");
      setUploadedGalleryUrls([]);
      setSpecs([{ key: "", value: "" }]);
      setVariants([]);
      setSelectedCategory("");
      setNewCategoryName("");
    }
    setIsAdding(!isAdding);
  };

  return (
    <div ref={formRef}>
      {/* Action Bar */}
      <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="w-full md:w-1/3">
          <input 
            type="text" 
            placeholder="Search products by name or ID..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-12 border border-[#EAE5DF] bg-white px-4 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm"
          />
        </div>
        <button 
          onClick={toggleAdding}
          className="bg-[#1A1A1A] text-white px-6 py-3 font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors rounded-sm"
        >
          {isAdding ? "Cancel" : "+ Add New Product"}
        </button>
      </div>

      {/* Add/Edit Product Form */}
      {isAdding && (
        <div className="bg-white p-8 border border-[#EAE5DF] rounded-sm mb-12 animate-in slide-in-from-top-4 duration-300 shadow-sm">
          <h2 className={`font-serif text-2xl text-[#1A1A1A] mb-6 ${playfair.className}`}>
            {editingProduct ? 'Edit Product' : 'Create Product'}
          </h2>
          
          <form key={editingProduct ? editingProduct.id : 'new'} onSubmit={handleAddOrUpdateProduct} className="flex flex-col gap-6">
            {/* Top Row: Basic Info & Image */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Left Column: Core Details */}
              <div className="space-y-6">
                <div>
                  <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Product Name</label>
                  <input required name="name" defaultValue={editingProduct?.name || ''} type="text" className="w-full h-12 border border-[#EAE5DF] bg-transparent px-4 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Price (PKR)</label>
                    <input required name="price" defaultValue={editingProduct?.price || ''} type="number" min="0" className="w-full h-12 border border-[#EAE5DF] bg-transparent px-4 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" />
                  </div>
                  <div>
                    <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Compare at Price (PKR)</label>
                    <input name="compareAtPrice" defaultValue={editingProduct?.compareAtPrice || ''} type="number" min="0" className="w-full h-12 border border-[#EAE5DF] bg-transparent px-4 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" />
                  </div>
                  <div>
                    <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Weight (kg)</label>
                    <input name="weight" defaultValue={editingProduct?.weight || '0'} type="number" step="0.01" min="0" className="w-full h-12 border border-[#EAE5DF] bg-transparent px-4 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" />
                  </div>
                  <div>
                    <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Stock (Qty)</label>
                    <input name="inventoryCount" defaultValue={editingProduct?.inventoryCount ?? '10'} type="number" min="0" className="w-full h-12 border border-[#EAE5DF] bg-transparent px-4 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" />
                  </div>
                </div>

                <div>
                  <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Category</label>
                  <select 
                    required 
                    name="categoryId" 
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full h-12 border border-[#EAE5DF] bg-transparent px-4 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm appearance-none cursor-pointer"
                  >
                    <option value="" disabled>Select a category</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                    <option value="create-new" className="font-bold text-[#1A1A1A]">+ Create New Category</option>
                  </select>
                </div>

                {selectedCategory === "create-new" && (
                  <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                    <label className="block font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] mb-2">New Category Name</label>
                    <input 
                      required 
                      name="newCategoryName" 
                      type="text" 
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="e.g. Summer Collection"
                      className="w-full h-12 border border-[#1A1A1A] bg-[#FDFBF7] px-4 font-sans text-sm focus:outline-none rounded-sm" 
                    />
                  </div>
                )}

                <div className="flex items-center gap-3 pt-2">
                  <input type="checkbox" name="isFeatured" defaultChecked={editingProduct?.isFeatured || false} id="isFeatured" className="w-4 h-4 accent-[#1A1A1A]" />
                  <label htmlFor="isFeatured" className="font-sans text-xs text-[#1A1A1A]">Feature on Homepage</label>
                </div>
              </div>

              {/* Right Column: Image Upload */}
              <div className="flex flex-col">
                <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Primary Image {editingProduct ? '' : '*'}</label>
                <div className="w-full h-[240px] mb-6">
                  {uploadedImageUrl ? (
                    <div className="relative w-full h-full bg-[#F4F0E8] rounded-sm overflow-hidden group border border-[#EAE5DF]">
                      <img src={uploadedImageUrl} alt="Uploaded" className="w-full h-full object-cover" />
                      <button 
                        type="button" 
                        onClick={() => setUploadedImageUrl("")}
                        className="absolute inset-0 bg-black/50 text-white flex justify-center items-center opacity-0 group-hover:opacity-100 transition-opacity font-sans text-xs uppercase tracking-widest"
                      >
                        Change Image
                      </button>
                    </div>
                  ) : (
                    <CloudinaryUpload onUploadSuccess={(url) => setUploadedImageUrl(url)} text="Upload Primary Image" />
                  )}
                </div>

                <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Product Gallery (Optional)</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {uploadedGalleryUrls.map((url, i) => (
                    <div key={i} className="relative aspect-square w-full bg-[#F4F0E8] rounded-sm overflow-hidden group border border-[#EAE5DF]">
                      <img src={url} alt={`Gallery ${i}`} className="w-full h-full object-cover" />
                      <button type="button" onClick={() => setUploadedGalleryUrls(uploadedGalleryUrls.filter((_, idx) => idx !== i))} className="absolute inset-0 bg-black/50 text-white flex justify-center items-center opacity-0 group-hover:opacity-100 transition-opacity font-sans text-[10px] uppercase tracking-widest">
                        Remove
                      </button>
                    </div>
                  ))}
                  <div className="relative aspect-square w-full">
                    <CloudinaryUpload 
                      onUploadSuccess={(url) => setUploadedGalleryUrls(prev => [...prev, url])} 
                      multiple={true} 
                      maxFiles={5} 
                      text="+ Images" 
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Row: Full Width Fields */}
            <div className="space-y-6 pt-6 border-t border-[#EAE5DF]">
              <div>
                <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Description</label>
                <textarea name="description" defaultValue={editingProduct?.description || ''} rows="4" className="w-full border border-[#EAE5DF] bg-transparent p-4 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm resize-y"></textarea>
              </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784]">Specifications (Optional)</label>
                  </div>
                  <div className="space-y-3">
                    {specs.map((spec, index) => (
                      <div key={index} className="flex flex-col md:flex-row gap-2 items-start md:items-center">
                        <input 
                          type="text" 
                          placeholder="Property e.g. Brand" 
                          value={spec.key}
                          onChange={(e) => handleSpecChange(index, 'key', e.target.value)}
                          className="w-full md:flex-1 h-10 border border-[#EAE5DF] bg-transparent px-3 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" 
                        />
                        <input 
                          type="text" 
                          placeholder="Value e.g. Ashley's" 
                          value={spec.value}
                          onChange={(e) => handleSpecChange(index, 'value', e.target.value)}
                          className="w-full md:flex-1 h-10 border border-[#EAE5DF] bg-transparent px-3 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" 
                        />
                        {specs.length > 1 && (
                          <button type="button" onClick={() => handleRemoveSpec(index)} className="w-full md:w-8 h-10 flex items-center justify-center text-[#8A8784] hover:text-[#1A1A1A] transition-colors border border-transparent hover:border-[#EAE5DF] rounded-sm bg-[#F5F5F5] md:bg-transparent mt-2 md:mt-0">
                            <span className="md:hidden font-sans text-[10px] uppercase tracking-widest mr-2">Remove</span>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                          </button>
                        )}
                      </div>
                    ))}
                    <button type="button" onClick={handleAddSpec} className="w-full h-12 border border-[#EAE5DF] text-[#1A1A1A] hover:bg-[#FDFBF7] hover:border-[#1A1A1A] font-sans text-[10px] uppercase tracking-widest transition-all rounded-sm mt-2">
                      + Add Specification
                    </button>
                  </div>
                </div>
            </div>

            {/* Variants Block */}
            <div className="space-y-6 pt-6 border-t border-[#EAE5DF]">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784]">Product Variants (Optional)</label>
                </div>
                <p className="font-sans text-xs text-[#666666] mb-4">Define up to 3 custom options (e.g. Size, Color, Bundle), then add your variants below.</p>
                
                {/* Option Name Definitions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div>
                    <label className="block font-sans text-[9px] uppercase tracking-widest text-[#1A1A1A] mb-1">Option 1 Name</label>
                    <input name="option1Name" type="text" placeholder="e.g. Size" defaultValue={editingProduct?.option1Name || ''} className="w-full h-10 border border-[#EAE5DF] bg-transparent px-3 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" />
                  </div>
                  <div>
                    <label className="block font-sans text-[9px] uppercase tracking-widest text-[#1A1A1A] mb-1">Option 2 Name</label>
                    <input name="option2Name" type="text" placeholder="e.g. Color" defaultValue={editingProduct?.option2Name || ''} className="w-full h-10 border border-[#EAE5DF] bg-transparent px-3 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" />
                  </div>
                  <div>
                    <label className="block font-sans text-[9px] uppercase tracking-widest text-[#1A1A1A] mb-1">Option 3 Name</label>
                    <input name="option3Name" type="text" placeholder="e.g. Style" defaultValue={editingProduct?.option3Name || ''} className="w-full h-10 border border-[#EAE5DF] bg-transparent px-3 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" />
                  </div>
                </div>

                <div className="space-y-4">
                  {variants.map((variant, index) => (
                    <div key={index} className="flex flex-col md:flex-row gap-4 p-4 border border-[#EAE5DF] bg-[#FDFBF7] rounded-sm relative items-start">
                      <button type="button" onClick={() => handleRemoveVariant(index)} className="absolute top-4 right-4 text-[#8A8784] hover:text-[#CC0000] transition-colors z-10">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                      </button>
                      
                      {/* Image Upload for Variant */}
                      <div className="w-20 h-24 shrink-0 bg-white border border-[#EAE5DF] rounded-sm overflow-hidden relative group mt-2">
                        {variant.imageUrl ? (
                          <>
                            <img src={variant.imageUrl} alt="Variant" className="w-full h-full object-cover mix-blend-multiply" />
                            <button type="button" onClick={() => handleVariantImageUpload(index, null)} className="absolute inset-0 bg-black/50 text-white flex justify-center items-center opacity-0 group-hover:opacity-100 transition-opacity font-sans text-[9px] uppercase tracking-widest">
                              Clear
                            </button>
                          </>
                        ) : (
                          <div className="scale-75 origin-top-left -ml-2 -mt-2">
                            <CloudinaryUpload onUploadSuccess={(url) => handleVariantImageUpload(index, url)} text="+ Img" />
                          </div>
                        )}
                      </div>

                      {/* Variant Fields */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-4 flex-1 pr-8">
                        <div>
                          <label className="block font-sans text-[9px] uppercase tracking-widest text-[#8A8784] mb-1">Option 1 Value</label>
                          <input type="text" placeholder="e.g. Small" value={variant.option1Value || ''} onChange={(e) => handleVariantChange(index, 'option1Value', e.target.value)} className="w-full h-10 border border-[#EAE5DF] bg-white px-3 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" />
                        </div>
                        <div>
                          <label className="block font-sans text-[9px] uppercase tracking-widest text-[#8A8784] mb-1">Option 2 Value</label>
                          <input type="text" placeholder="e.g. Red" value={variant.option2Value || ''} onChange={(e) => handleVariantChange(index, 'option2Value', e.target.value)} className="w-full h-10 border border-[#EAE5DF] bg-white px-3 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" />
                        </div>
                        <div>
                          <label className="block font-sans text-[9px] uppercase tracking-widest text-[#8A8784] mb-1">Option 3 Value</label>
                          <input type="text" placeholder="e.g. Bundle" value={variant.option3Value || ''} onChange={(e) => handleVariantChange(index, 'option3Value', e.target.value)} className="w-full h-10 border border-[#EAE5DF] bg-white px-3 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" />
                        </div>
                        <div>
                          <label className="block font-sans text-[9px] uppercase tracking-widest text-[#8A8784] mb-1">Price</label>
                          <input type="number" placeholder="Base Price" value={variant.price || ''} onChange={(e) => handleVariantChange(index, 'price', e.target.value)} className="w-full h-10 border border-[#EAE5DF] bg-white px-3 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" />
                        </div>
                        <div>
                          <label className="block font-sans text-[9px] uppercase tracking-widest text-[#8A8784] mb-1">Compare at</label>
                          <input type="number" placeholder="Discount from" value={variant.compareAtPrice || ''} onChange={(e) => handleVariantChange(index, 'compareAtPrice', e.target.value)} className="w-full h-10 border border-[#EAE5DF] bg-white px-3 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" />
                        </div>
                        <div>
                          <label className="block font-sans text-[9px] uppercase tracking-widest text-[#8A8784] mb-1">Weight</label>
                          <input type="number" step="0.01" placeholder="Base Weight" value={variant.weight || ''} onChange={(e) => handleVariantChange(index, 'weight', e.target.value)} className="w-full h-10 border border-[#EAE5DF] bg-white px-3 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" />
                        </div>
                        <div>
                          <label className="block font-sans text-[9px] uppercase tracking-widest text-[#8A8784] mb-1">Stock (Qty)</label>
                          <input type="number" placeholder="Qty" value={variant.inventoryCount ?? 10} onChange={(e) => handleVariantChange(index, 'inventoryCount', e.target.value)} className="w-full h-10 border border-[#EAE5DF] bg-white px-3 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" />
                        </div>
                      </div>
                    </div>
                  ))}
                  <button type="button" onClick={handleAddVariant} className="w-full h-12 border border-[#EAE5DF] text-[#1A1A1A] hover:bg-[#FDFBF7] hover:border-[#1A1A1A] font-sans text-[10px] uppercase tracking-widest transition-all rounded-sm mt-2">
                    + Add Variant
                  </button>
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isPending}
              className="mt-4 w-full h-14 bg-[#1A1A1A] text-white font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors rounded-sm disabled:opacity-50"
            >
              {isPending ? (editingProduct ? "Updating Product..." : "Adding Product...") : (editingProduct ? "Update Product" : "Save Product")}
            </button>
          </form>
        </div>
      )}

      {/* Product List */}
      <div className="bg-white border border-[#EAE5DF] rounded-sm overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FDFBF7] border-b border-[#EAE5DF]">
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium">Image</th>
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium">Product Details</th>
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium">Price</th>
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium">Category</th>
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium">Status</th>
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map(product => (
                <tr key={product.id} className={`border-b border-[#EAE5DF] last:border-0 hover:bg-[#FDFBF7] transition-all ${isPending ? 'opacity-70' : 'opacity-100'}`}>
                  <td className="p-4 w-24">
                    <div className="w-16 h-16 bg-[#F4F0E8] rounded-sm overflow-hidden">
                      <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover mix-blend-multiply" />
                    </div>
                  </td>
                  <td className="p-4">
                    <p className="font-serif text-lg text-[#1A1A1A] mb-1">{product.name}</p>
                    <p className="font-sans text-[10px] text-[#8A8784] uppercase tracking-wider">ID: {product.id.substring(0,8)}</p>
                  </td>
                  <td className="p-4 font-sans text-sm text-[#1A1A1A]">
                    Rs. {product.price.toLocaleString()}
                  </td>
                  <td className="p-4 font-sans text-sm text-[#666666]">
                    {product.category?.name || "Uncategorized"}
                  </td>
                  <td className="p-4">
                    {product.isFeatured ? (
                      <span className="inline-block bg-[#1A1A1A] text-white px-2 py-1 font-sans text-[9px] uppercase tracking-widest rounded-sm">Featured</span>
                    ) : (
                      <span className="inline-block border border-[#EAE5DF] text-[#8A8784] px-2 py-1 font-sans text-[9px] uppercase tracking-widest rounded-sm">Standard</span>
                    )}
                  </td>
                  <td className="p-4 text-right space-x-3">
                    <button 
                      onClick={() => handleEditClick(product)}
                      disabled={isPending}
                      className="px-3 py-1.5 border border-[#EAE5DF] text-[#1A1A1A] hover:bg-[#FDFBF7] hover:border-[#1A1A1A] font-sans text-[9px] uppercase tracking-widest transition-all rounded-sm disabled:opacity-50"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteClick(product.id)}
                      disabled={isPending}
                      className="px-3 py-1.5 border border-[#FFE5E5] text-[#CC0000] hover:bg-[#FFF5F5] hover:border-[#CC0000] font-sans text-[9px] uppercase tracking-widest transition-all rounded-sm disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-12 text-center font-sans text-sm text-[#8A8784]">
                    No products found. Click "Add New Product" to create your first item.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal 
        isOpen={deleteModal.isOpen} 
        title="Delete Product" 
        message="Are you sure you want to delete this product? This action cannot be undone." 
        confirmText="Delete" 
        cancelText="Cancel" 
        isDestructive={true} 
        onConfirm={confirmDelete} 
        onCancel={() => setDeleteModal({ isOpen: false, productId: null })} 
      />
    </div>
  );
}
