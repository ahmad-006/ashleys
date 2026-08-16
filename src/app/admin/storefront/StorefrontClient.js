"use client";

import { useState, useTransition, useOptimistic } from "react";
import { toast } from "sonner";
import { 
  manageBanner, 
  deleteBanner, 
  reorderBanners, 
  updateHomepageLayout, 
  addCategorySection, 
  deleteSection, 
  updateSectionConfig 
} from "@/app/actions/admin";
import CloudinaryUpload from "@/components/admin/CloudinaryUpload";
import { Playfair_Display } from "next/font/google";
import ConfirmModal from "@/components/ui/ConfirmModal";

const playfair = Playfair_Display({ subsets: ['latin'], style: ['italic', 'normal'] });

export default function StorefrontClient({ initialBanners, initialSections, categories }) {
  const [activeTab, setActiveTab] = useState("banners"); // "banners" | "layout"
  const [isPending, startTransition] = useTransition();

  // BANNERS STATE
  const [optimisticBanners, setOptimisticBanners] = useOptimistic(
    initialBanners,
    (state, action) => {
      switch (action.type) {
        case 'ADD': return [...state, action.payload].sort((a, b) => a.order - b.order);
        case 'UPDATE': return state.map(b => b.id === action.payload.id ? { ...b, ...action.payload } : b).sort((a, b) => a.order - b.order);
        case 'DELETE': return state.filter(b => b.id !== action.payload);
        case 'REORDER': return action.payload; // Pass fully sorted array
        default: return state;
      }
    }
  );

  const [editingBanner, setEditingBanner] = useState(null);
  const [isAddingBanner, setIsAddingBanner] = useState(false);
  const [uploadedDesktopUrl, setUploadedDesktopUrl] = useState("");
  const [uploadedMobileUrl, setUploadedMobileUrl] = useState("");

  const [deleteBannerModal, setDeleteBannerModal] = useState({ isOpen: false, id: null });

  // LAYOUT STATE
  const [optimisticSections, setOptimisticSections] = useOptimistic(
    initialSections,
    (state, action) => {
      switch (action.type) {
        case 'UPDATE_LAYOUT': return action.payload; // Full array
        case 'ADD_SECTION': return [...state, action.payload];
        case 'DELETE_SECTION': return state.filter(s => s.id !== action.payload);
        default: return state;
      }
    }
  );

  const [isAddingCategoryRow, setIsAddingCategoryRow] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");

  // ================= BANNERS LOGIC =================
  const handleEditBanner = (banner) => {
    setEditingBanner(banner);
    setUploadedDesktopUrl(banner.imageUrl);
    setUploadedMobileUrl(banner.mobileImageUrl || "");
    setIsAddingBanner(true);
  };

  const cancelBannerEdit = () => {
    setEditingBanner(null);
    setUploadedDesktopUrl("");
    setUploadedMobileUrl("");
    setIsAddingBanner(false);
  };

  const handleSaveBanner = async (e) => {
    e.preventDefault();
    if (!uploadedDesktopUrl) {
      toast.error("Desktop image is required.");
      return;
    }

    const formData = new FormData(e.target);
    formData.append("imageUrl", uploadedDesktopUrl);
    if (uploadedMobileUrl) {
      formData.append("mobileImageUrl", uploadedMobileUrl);
    }

    const payload = {
      id: editingBanner ? editingBanner.id : `temp-${Date.now()}`,
      imageUrl: uploadedDesktopUrl,
      mobileImageUrl: uploadedMobileUrl || null,
      linkUrl: formData.get("linkUrl") || null,
      isActive: formData.get("isActive") === "on",
      order: editingBanner ? editingBanner.order : optimisticBanners.length + 1
    };

    startTransition(async () => {
      setOptimisticBanners({ type: editingBanner ? 'UPDATE' : 'ADD', payload });
      const res = await manageBanner(formData, editingBanner?.id);
      if (res.success) {
        toast.success(editingBanner ? "Banner updated." : "Banner added.");
        cancelBannerEdit();
      } else {
        toast.error(res.error);
      }
    });
  };

  const confirmDeleteBanner = () => {
    if (!deleteBannerModal.id) return;
    const id = deleteBannerModal.id;
    setDeleteBannerModal({ isOpen: false, id: null });

    startTransition(async () => {
      setOptimisticBanners({ type: 'DELETE', payload: id });
      const res = await deleteBanner(id);
      if (res.success) toast.success("Banner deleted.");
      else toast.error(res.error);
    });
  };

  const moveBanner = (index, direction) => {
    if (direction === -1 && index === 0) return;
    if (direction === 1 && index === optimisticBanners.length - 1) return;

    const newArr = [...optimisticBanners];
    const temp = newArr[index];
    newArr[index] = newArr[index + direction];
    newArr[index + direction] = temp;
    
    // Update order values
    const reordered = newArr.map((b, i) => ({ ...b, order: i + 1 }));

    startTransition(async () => {
      setOptimisticBanners({ type: 'REORDER', payload: reordered });
      await reorderBanners(reordered.map(b => b.id));
    });
  };

  // ================= LAYOUT LOGIC =================
  const moveSection = (index, direction) => {
    if (direction === -1 && index === 0) return;
    if (direction === 1 && index === optimisticSections.length - 1) return;

    const newArr = [...optimisticSections];
    const temp = newArr[index];
    newArr[index] = newArr[index + direction];
    newArr[index + direction] = temp;
    
    // Update order values
    const reordered = newArr.map((s, i) => ({ ...s, order: i + 1 }));

    startTransition(async () => {
      setOptimisticSections({ type: 'UPDATE_LAYOUT', payload: reordered });
      await updateHomepageLayout(reordered);
    });
  };

  const toggleSectionVisibility = (section) => {
    const updated = optimisticSections.map(s => s.id === section.id ? { ...s, isVisible: !s.isVisible } : s);
    startTransition(async () => {
      setOptimisticSections({ type: 'UPDATE_LAYOUT', payload: updated });
      await updateHomepageLayout(updated);
    });
  };

  const handleUpdateSectionTitle = (sectionId, newTitle) => {
    const updated = optimisticSections.map(s => s.id === sectionId ? { ...s, title: newTitle } : s);
    startTransition(async () => {
      setOptimisticSections({ type: 'UPDATE_LAYOUT', payload: updated });
      await updateHomepageLayout(updated);
    });
  };

  const handleAddCategoryRow = async () => {
    if (!selectedCategoryId) return;
    const cat = categories.find(c => c.id === selectedCategoryId);
    const newSection = {
      id: `temp-${Date.now()}`,
      type: 'CATEGORY_ROW',
      categoryId: selectedCategoryId,
      category: { name: cat.name },
      isVisible: true,
      order: optimisticSections.length + 1
    };

    setIsAddingCategoryRow(false);
    setSelectedCategoryId("");

    startTransition(async () => {
      setOptimisticSections({ type: 'ADD_SECTION', payload: newSection });
      const res = await addCategorySection(cat.id);
      if (res.success) toast.success("Category collection added to homepage.");
      else toast.error(res.error);
    });
  };

  const handleDeleteSection = (sectionId) => {
    startTransition(async () => {
      setOptimisticSections({ type: 'DELETE_SECTION', payload: sectionId });
      const res = await deleteSection(sectionId);
      if (res.success) toast.success("Section removed.");
      else toast.error(res.error);
    });
  };

  const handleUpdateAutoplay = (e) => {
    e.preventDefault();
    const heroSection = optimisticSections.find(s => s.type === 'HERO');
    if (!heroSection) return;
    
    const interval = parseInt(new FormData(e.target).get("autoplayInterval"));
    const config = { autoplayInterval: interval * 1000 };

    startTransition(async () => {
      toast.success("Autoplay setting saved.");
      await updateSectionConfig(heroSection.id, config);
    });
  };

  return (
    <div>
      {/* Tabs */}
      <div className="flex border-b border-[#EAE5DF] mb-8">
        <button 
          onClick={() => setActiveTab("banners")}
          className={`pb-4 px-6 font-sans text-xs uppercase tracking-widest transition-colors ${activeTab === 'banners' ? 'border-b-2 border-[#1A1A1A] text-[#1A1A1A]' : 'text-[#8A8784] hover:text-[#1A1A1A]'}`}
        >
          Hero Banners
        </button>
        <button 
          onClick={() => setActiveTab("layout")}
          className={`pb-4 px-6 font-sans text-xs uppercase tracking-widest transition-colors ${activeTab === 'layout' ? 'border-b-2 border-[#1A1A1A] text-[#1A1A1A]' : 'text-[#8A8784] hover:text-[#1A1A1A]'}`}
        >
          Page Layout
        </button>
      </div>

      {activeTab === 'banners' && (
        <div className="space-y-8 animate-in fade-in duration-300">
          
          <div className="flex justify-between items-center bg-white p-6 border border-[#EAE5DF] rounded-sm">
            <div>
              <h3 className="font-serif text-xl text-[#1A1A1A] mb-1">Banner Settings</h3>
              <p className="font-sans text-xs text-[#8A8784]">Set the delay between banner transitions (in seconds).</p>
            </div>
            <form onSubmit={handleUpdateAutoplay} className="flex gap-4">
              <input 
                name="autoplayInterval" 
                type="number" 
                min="1" 
                max="20"
                defaultValue={optimisticSections.find(s => s.type === 'HERO')?.config?.autoplayInterval / 1000 || 3}
                className="w-24 h-10 border border-[#EAE5DF] bg-transparent px-3 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm text-center" 
              />
              <button disabled={isPending} type="submit" className="h-10 px-6 bg-[#1A1A1A] text-white font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors rounded-sm disabled:opacity-50">Save</button>
            </form>
          </div>

          <div className="flex justify-between items-end">
            <h2 className={`font-serif text-2xl text-[#1A1A1A] ${playfair.className}`}>Manage Banners</h2>
            <button 
              onClick={() => { setIsAddingBanner(!isAddingBanner); setEditingBanner(null); setUploadedDesktopUrl(""); setUploadedMobileUrl(""); }}
              className="bg-[#1A1A1A] text-white px-6 py-3 font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors rounded-sm"
            >
              {isAddingBanner ? "Cancel" : "+ Add Banner"}
            </button>
          </div>

          {isAddingBanner && (
            <div className="bg-white p-8 border border-[#EAE5DF] rounded-sm mb-8">
              <h3 className="font-serif text-xl text-[#1A1A1A] mb-6">{editingBanner ? "Edit Banner" : "New Banner"}</h3>
              <form onSubmit={handleSaveBanner} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Desktop Image */}
                  <div>
                    <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Desktop Image (Landscape) *</label>
                    <div className="w-full aspect-[21/9] bg-[#F4F0E8] border border-[#EAE5DF] rounded-sm overflow-hidden relative group">
                      {uploadedDesktopUrl ? (
                        <>
                          <img src={uploadedDesktopUrl} alt="Desktop" className="w-full h-full object-cover" />
                          <button type="button" onClick={() => setUploadedDesktopUrl("")} className="absolute inset-0 bg-black/50 text-white flex justify-center items-center opacity-0 group-hover:opacity-100 transition-opacity font-sans text-[10px] uppercase tracking-widest">Remove</button>
                        </>
                      ) : (
                        <CloudinaryUpload onUploadSuccess={setUploadedDesktopUrl} text="Upload Desktop" />
                      )}
                    </div>
                  </div>

                  {/* Mobile Image */}
                  <div>
                    <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Mobile Image (Portrait) - Optional</label>
                    <div className="w-[200px] aspect-[9/16] bg-[#F4F0E8] border border-[#EAE5DF] rounded-sm overflow-hidden relative group">
                      {uploadedMobileUrl ? (
                        <>
                          <img src={uploadedMobileUrl} alt="Mobile" className="w-full h-full object-cover" />
                          <button type="button" onClick={() => setUploadedMobileUrl("")} className="absolute inset-0 bg-black/50 text-white flex justify-center items-center opacity-0 group-hover:opacity-100 transition-opacity font-sans text-[10px] uppercase tracking-widest">Remove</button>
                        </>
                      ) : (
                        <CloudinaryUpload onUploadSuccess={setUploadedMobileUrl} text="Upload Mobile" />
                      )}
                    </div>
                    <p className="mt-2 font-sans text-xs text-[#8A8784]">If omitted, the desktop image will be centered and cropped on mobile screens.</p>
                  </div>
                </div>

                <div className="pt-6 border-t border-[#EAE5DF]">
                  <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Link URL (Optional)</label>
                  <input name="linkUrl" defaultValue={editingBanner?.linkUrl || ''} type="text" placeholder="/collections/summer" className="w-full h-12 border border-[#EAE5DF] bg-transparent px-4 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm" />
                </div>

                <div className="flex items-center gap-3">
                  <input type="checkbox" name="isActive" defaultChecked={editingBanner ? editingBanner.isActive : true} id="isActiveBanner" className="w-4 h-4 accent-[#1A1A1A]" />
                  <label htmlFor="isActiveBanner" className="font-sans text-xs text-[#1A1A1A]">Banner is Active</label>
                </div>

                <button disabled={isPending} type="submit" className="w-full h-14 bg-[#1A1A1A] text-white font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors rounded-sm disabled:opacity-50">
                  {isPending ? "Saving..." : "Save Banner"}
                </button>
              </form>
            </div>
          )}

          <div className="bg-white border border-[#EAE5DF] rounded-sm overflow-hidden">
            {optimisticBanners.length === 0 ? (
              <div className="p-12 text-center text-[#8A8784] font-sans text-sm">No banners configured. Add one above.</div>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-[#FDFBF7] border-b border-[#EAE5DF]">
                    <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784]">Order</th>
                    <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784]">Banner</th>
                    <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784]">Link</th>
                    <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784]">Status</th>
                    <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {optimisticBanners.map((banner, i) => (
                    <tr key={banner.id} className={`border-b border-[#EAE5DF] last:border-0 ${isPending ? 'opacity-70' : ''}`}>
                      <td className="p-4 w-20">
                        <div className="flex flex-col gap-1">
                          <button onClick={() => moveBanner(i, -1)} disabled={i === 0 || isPending} className="text-[#8A8784] hover:text-[#1A1A1A] disabled:opacity-30">▲</button>
                          <span className="text-center font-sans text-xs font-bold">{i + 1}</span>
                          <button onClick={() => moveBanner(i, 1)} disabled={i === optimisticBanners.length - 1 || isPending} className="text-[#8A8784] hover:text-[#1A1A1A] disabled:opacity-30">▼</button>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-4 items-center">
                          <div className="w-24 h-12 bg-[#F4F0E8] overflow-hidden rounded-sm relative">
                            <img src={banner.imageUrl} alt="Desktop" className="w-full h-full object-cover" />
                            <span className="absolute bottom-0 left-0 bg-black/60 text-white text-[8px] px-1 uppercase">Desk</span>
                          </div>
                          {banner.mobileImageUrl && (
                            <div className="w-8 h-12 bg-[#F4F0E8] overflow-hidden rounded-sm relative">
                              <img src={banner.mobileImageUrl} alt="Mobile" className="w-full h-full object-cover" />
                              <span className="absolute bottom-0 left-0 bg-black/60 text-white text-[8px] px-1 uppercase w-full text-center">Mob</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-4 font-sans text-xs text-[#8A8784]">{banner.linkUrl || '-'}</td>
                      <td className="p-4">
                        <span className={`inline-block px-2 py-1 font-sans text-[9px] uppercase tracking-widest rounded-sm ${banner.isActive ? 'bg-[#1A1A1A] text-white' : 'border border-[#EAE5DF] text-[#8A8784]'}`}>
                          {banner.isActive ? 'Active' : 'Hidden'}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-3">
                        <button onClick={() => handleEditBanner(banner)} disabled={isPending} className="px-3 py-1.5 border border-[#EAE5DF] text-[#1A1A1A] hover:bg-[#FDFBF7] font-sans text-[9px] uppercase tracking-widest rounded-sm disabled:opacity-50">Edit</button>
                        <button onClick={() => setDeleteBannerModal({ isOpen: true, id: banner.id })} disabled={isPending} className="px-3 py-1.5 border border-[#FFE5E5] text-[#CC0000] hover:bg-[#FFF5F5] font-sans text-[9px] uppercase tracking-widest rounded-sm disabled:opacity-50">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeTab === 'layout' && (
        <div className="space-y-8 animate-in fade-in duration-300">
          
          <div className="flex justify-between items-end">
            <div>
              <h2 className={`font-serif text-2xl text-[#1A1A1A] mb-1 ${playfair.className}`}>Page Layout</h2>
              <p className="font-sans text-xs text-[#8A8784]">Reorder blocks or inject Category Collections directly into the homepage.</p>
            </div>
            {!isAddingCategoryRow && (
              <button 
                onClick={() => setIsAddingCategoryRow(true)}
                className="bg-[#1A1A1A] text-white px-6 py-3 font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors rounded-sm"
              >
                + Add Collection
              </button>
            )}
          </div>

          {isAddingCategoryRow && (
            <div className="bg-[#FDFBF7] border border-[#EAE5DF] p-6 rounded-sm flex items-end gap-4">
              <div className="flex-1">
                <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Select Category</label>
                <select 
                  value={selectedCategoryId} 
                  onChange={(e) => setSelectedCategoryId(e.target.value)}
                  className="w-full h-12 border border-[#EAE5DF] bg-white px-4 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] rounded-sm appearance-none"
                >
                  <option value="" disabled>Choose a category...</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <button onClick={handleAddCategoryRow} disabled={!selectedCategoryId || isPending} className="h-12 px-6 bg-[#1A1A1A] text-white font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] rounded-sm disabled:opacity-50">Add to Homepage</button>
              <button onClick={() => setIsAddingCategoryRow(false)} className="h-12 px-6 border border-[#EAE5DF] text-[#1A1A1A] hover:bg-white font-sans text-[10px] uppercase tracking-widest rounded-sm">Cancel</button>
            </div>
          )}

          <div className="bg-white border border-[#EAE5DF] rounded-sm flex flex-col">
            {optimisticSections.map((section, i) => (
              <div key={section.id} className={`flex items-center p-4 border-b border-[#EAE5DF] last:border-0 hover:bg-[#FDFBF7] transition-colors ${isPending ? 'opacity-70' : ''}`}>
                <div className="flex flex-col gap-1 w-12 items-center">
                  <button onClick={() => moveSection(i, -1)} disabled={i === 0 || isPending} className="text-[#8A8784] hover:text-[#1A1A1A] disabled:opacity-30">▲</button>
                  <button onClick={() => moveSection(i, 1)} disabled={i === optimisticSections.length - 1 || isPending} className="text-[#8A8784] hover:text-[#1A1A1A] disabled:opacity-30">▼</button>
                </div>
                
                <div className="flex-1 px-4">
                  <p className="font-sans text-xs uppercase tracking-widest text-[#8A8784] mb-1">
                    {section.type === 'HERO' && 'Hero Banners'}
                    {section.type === 'NEW_ARRIVALS' && 'New Arrivals Grid'}
                    {section.type === 'FEATURED' && 'Featured Carousel'}
                    {section.type === 'TOP_SELLING' && 'Top Selling Carousel'}
                    {section.type === 'CATEGORY_ROW' && `Collection: ${section.category?.name}`}
                  </p>
                  
                  {section.type !== 'HERO' ? (
                    <input 
                      type="text" 
                      defaultValue={section.title || ""}
                      onBlur={(e) => {
                        if (e.target.value !== section.title) {
                          handleUpdateSectionTitle(section.id, e.target.value);
                        }
                      }}
                      placeholder="Section Title (e.g. Trending Now)"
                      className="w-full max-w-sm h-10 border border-transparent bg-transparent font-serif text-xl text-[#1A1A1A] focus:border-[#EAE5DF] focus:bg-white focus:outline-none px-2 -ml-2 rounded-sm transition-all"
                    />
                  ) : (
                    <p className="font-serif text-xl text-[#1A1A1A]">Main Storefront Entry</p>
                  )}
                </div>

                <div className="flex items-center gap-6">
                  <button 
                    onClick={() => toggleSectionVisibility(section)}
                    disabled={isPending}
                    className={`w-12 h-6 rounded-full relative transition-colors ${section.isVisible ? 'bg-[#1A1A1A]' : 'bg-[#EAE5DF]'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${section.isVisible ? 'right-1' : 'left-1'}`} />
                  </button>

                  {section.type === 'CATEGORY_ROW' ? (
                    <button onClick={() => handleDeleteSection(section.id)} disabled={isPending} className="text-[#CC0000] hover:text-[#990000] font-sans text-[10px] uppercase tracking-widest w-16 text-right">Remove</button>
                  ) : (
                    <span className="text-[#8A8784] font-sans text-[10px] uppercase tracking-widest w-16 text-right">System</span>
                  )}
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      <ConfirmModal 
        isOpen={deleteBannerModal.isOpen} 
        title="Delete Banner" 
        message="Are you sure you want to delete this banner? This cannot be undone." 
        confirmText="Delete" 
        cancelText="Cancel" 
        isDestructive={true} 
        onConfirm={confirmDeleteBanner} 
        onCancel={() => setDeleteBannerModal({ isOpen: false, id: null })} 
      />
    </div>
  );
}
