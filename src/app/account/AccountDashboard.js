"use client";

import { useState, useTransition, useOptimistic } from "react";
import Link from "next/link";
import LogoutButton from "@/components/auth/LogoutButton";
import { updateProfile, addAddress, removeAddress } from "@/app/actions/user";

export default function AccountDashboard({ user, pendingOrders, pastOrders }) {
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [isPending, startTransition] = useTransition();

  // Optimistic UI States
  const [optimisticName, setOptimisticName] = useOptimistic(user.name, (state, newName) => newName);
  const [optimisticAddresses, dispatchOptimisticAddresses] = useOptimistic(
    user.addresses,
    (state, action) => {
      if (action.type === 'ADD') {
        // If default, remove default from others
        const newState = action.payload.isDefault 
          ? state.map(a => ({ ...a, isDefault: false })) 
          : [...state];
        return [...newState, { ...action.payload, id: `temp-${Date.now()}` }];
      }
      if (action.type === 'REMOVE') {
        return state.filter(a => a.id !== action.payload);
      }
      return state;
    }
  );

  const handleUpdateProfile = (formData) => {
    setErrorMsg("");
    const newName = formData.get("name");
    
    startTransition(async () => {
      setOptimisticName(newName);
      const res = await updateProfile(formData);
      if (res?.success) setIsEditingProfile(false);
      else if (res?.error) setErrorMsg(res.error);
    });
  };

  const handleAddAddress = (formData) => {
    setErrorMsg("");
    const newAddress = {
      street: formData.get("street"),
      city: formData.get("city"),
      state: formData.get("state"),
      postalCode: formData.get("postalCode"),
      country: formData.get("country") || "Pakistan",
      isDefault: formData.get("isDefault") === "on",
    };

    startTransition(async () => {
      dispatchOptimisticAddresses({ type: 'ADD', payload: newAddress });
      const res = await addAddress(formData);
      if (res?.success) setIsAddingAddress(false);
      else if (res?.error) setErrorMsg(res.error);
    });
  };

  const handleRemoveAddress = (id) => {
    setErrorMsg("");
    startTransition(async () => {
      dispatchOptimisticAddresses({ type: 'REMOVE', payload: id });
      const res = await removeAddress(id);
      if (res?.error) setErrorMsg(res.error);
    });
  };

  return (
    <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row gap-12">
      
      {/* Sidebar */}
      <aside className="w-full md:w-1/4">
        <div className="md:sticky md:top-32">
          <h1 className="font-serif text-3xl md:text-4xl text-[#1A1A1A] mb-6 md:mb-8">My Account</h1>
          
          <div className="flex flex-row md:flex-col gap-6 md:gap-4 font-sans text-xs uppercase tracking-widest text-[#666666] pb-4 md:pb-0 overflow-x-auto whitespace-nowrap scrollbar-hide border-b border-[#EAE5DF] md:border-0">
            <button 
              onClick={() => setActiveTab('profile')} 
              className={`text-left transition-colors cursor-pointer ${activeTab === 'profile' ? 'text-[#1A1A1A] font-medium' : 'hover:text-[#1A1A1A]'}`}
            >
              Profile Details
            </button>
            <button 
              onClick={() => setActiveTab('orders')} 
              className={`text-left transition-colors cursor-pointer ${activeTab === 'orders' ? 'text-[#1A1A1A] font-medium' : 'hover:text-[#1A1A1A]'}`}
            >
              Order History
            </button>
            <button 
              onClick={() => setActiveTab('addresses')} 
              className={`text-left transition-colors cursor-pointer ${activeTab === 'addresses' ? 'text-[#1A1A1A] font-medium' : 'hover:text-[#1A1A1A]'}`}
            >
              Saved Addresses
            </button>
            <div className="hidden md:block mt-8">
              <LogoutButton />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col gap-8 md:gap-16 min-h-[500px]">
        
        {/* Profile Section */}
        {activeTab === 'profile' && (
          <section id="profile" className="border-t border-[#EAE5DF] pt-12 animate-in fade-in duration-300">
            <div className="flex justify-between items-end mb-6">
              <h2 className="font-serif text-2xl text-[#1A1A1A]">Profile Details</h2>
              {!isEditingProfile && (
                <button onClick={() => { setIsEditingProfile(true); setErrorMsg(""); }} className="font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] underline hover:text-[#8A8784] transition-colors cursor-pointer">
                  Edit Profile
                </button>
              )}
            </div>
            
            {errorMsg && activeTab === 'profile' && (
              <div className="mb-4 p-4 bg-[#FFF5F5] border border-[#FFCCCC] text-[#CC0000] font-sans text-xs">
                {errorMsg}
              </div>
            )}

            <div className="bg-white p-8 border border-[#EAE5DF] flex flex-col gap-4">
              {isEditingProfile ? (
                <form action={handleUpdateProfile} className="flex flex-col gap-6">
                  <div>
                    <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Full Name</label>
                    <input 
                      type="text" 
                      name="name" 
                      defaultValue={optimisticName || ''} 
                      required
                      disabled={isPending}
                      className="w-full border-b border-[#EAE5DF] py-2 font-sans text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] transition-colors bg-transparent"
                    />
                  </div>
                  <div>
                    <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Email Address</label>
                    <input 
                      type="email" 
                      value={user.email} 
                      disabled
                      className="w-full border-b border-[#EAE5DF] py-2 font-sans text-sm text-[#8A8784] bg-transparent cursor-not-allowed"
                    />
                    <p className="font-sans text-[9px] mt-1 text-[#8A8784]">Email cannot be changed.</p>
                  </div>
                  <div className="flex gap-4 mt-2">
                    <button type="submit" disabled={isPending} className="bg-[#1A1A1A] text-white px-6 py-3 font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors disabled:opacity-50">
                      {isPending ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button type="button" onClick={() => setIsEditingProfile(false)} disabled={isPending} className="border border-[#EAE5DF] px-6 py-3 font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] hover:bg-[#F5F5F5] transition-colors disabled:opacity-50">
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div>
                    <p className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-1">Full Name</p>
                    <p className="font-sans text-sm text-[#1A1A1A]">{optimisticName || 'Not provided'}</p>
                  </div>
                  <div>
                    <p className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-1">Email Address</p>
                    <p className="font-sans text-sm text-[#1A1A1A]">{user.email}</p>
                  </div>
                </>
              )}
            </div>
          </section>
        )}

        {/* Orders Section */}
        {activeTab === 'orders' && (
          <div className="flex flex-col gap-16 animate-in fade-in duration-300">
            {/* Pending Orders Section */}
            {pendingOrders.length > 0 && (
              <section id="pending" className="border-t border-[#EAE5DF] pt-12">
                <h2 className="font-serif text-2xl text-[#1A1A1A] mb-6 flex items-center gap-3">
                  Active Orders <span className="bg-[#1A1A1A] text-white text-[10px] font-sans px-2 py-1 rounded-full">{pendingOrders.length}</span>
                </h2>
                <div className="flex flex-col gap-6">
                  {pendingOrders.map(order => (
                    <div key={order.id} className="bg-white border border-[#EAE5DF] p-6">
                      <div className="flex justify-between items-start mb-6 border-b border-[#EAE5DF] pb-4">
                        <div>
                          <p className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-1">Order #{order.id.slice(0, 8)}</p>
                          <p className="font-sans text-xs text-[#1A1A1A]">{new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-1">Status</p>
                          <p className="font-sans text-xs font-medium text-[#D4AF37] uppercase tracking-widest">{order.status}</p>
                        </div>
                      </div>
                      
                      <div className="flex flex-col gap-4">
                        {order.orderItems.map(item => (
                          <div key={item.id} className="flex gap-4 items-center">
                            <div className="w-16 h-20 bg-[#F5F5F5] overflow-hidden flex-shrink-0">
                              {item.product.imageUrl && (
                                <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                              )}
                            </div>
                            <div className="flex-1">
                              <h4 className="font-sans text-xs text-[#1A1A1A] mb-1">{item.product.name}</h4>
                              <p className="font-sans text-[10px] text-[#666666]">Qty: {item.quantity}</p>
                            </div>
                            <p className="font-sans text-xs text-[#1A1A1A]">Rs. {item.priceAtPurchase.toLocaleString()}</p>
                          </div>
                        ))}
                      </div>
                      <div className="mt-6 pt-4 border-t border-[#EAE5DF] flex justify-between items-center">
                        <span className="font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A]">Total</span>
                        <span className="font-sans text-sm font-medium text-[#1A1A1A]">Rs. {order.totalAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Past Orders Section */}
            <section id="orders-past" className="border-t border-[#EAE5DF] pt-12">
              <h2 className="font-serif text-2xl text-[#1A1A1A] mb-6">Order History</h2>
              {pastOrders.length === 0 && pendingOrders.length === 0 ? (
                <div className="bg-white p-12 border border-[#EAE5DF] text-center">
                  <p className="font-sans text-sm text-[#666666] mb-6">You haven't placed any orders yet.</p>
                  <Link href="/collections" className="inline-block bg-[#1A1A1A] text-white px-8 py-4 font-sans text-xs uppercase tracking-[0.2em] hover:bg-[#3A3532] transition-colors">
                    Start Shopping
                  </Link>
                </div>
              ) : pastOrders.length === 0 ? (
                <p className="font-sans text-sm text-[#666666]">No past orders.</p>
              ) : (
                <div className="flex flex-col gap-6">
                  {pastOrders.map(order => (
                    <div key={order.id} className="bg-white border border-[#EAE5DF] p-6 opacity-75 hover:opacity-100 transition-opacity">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-1">Order #{order.id.slice(0, 8)}</p>
                          <p className="font-sans text-xs text-[#1A1A1A]">{new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-sans text-sm font-medium text-[#1A1A1A] mb-1">Rs. {order.totalAmount.toLocaleString()}</p>
                          <p className="font-sans text-[10px] uppercase tracking-widest text-[#666666]">{order.status}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Addresses Section */}
        {activeTab === 'addresses' && (
          <section id="addresses" className="border-t border-[#EAE5DF] pt-12 animate-in fade-in duration-300">
            <div className="flex justify-between items-end mb-6">
              <h2 className="font-serif text-2xl text-[#1A1A1A]">Saved Addresses</h2>
              {!isAddingAddress && (
                <button onClick={() => { setIsAddingAddress(true); setErrorMsg(""); }} className="font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] underline hover:text-[#8A8784] transition-colors cursor-pointer">
                  + Add New
                </button>
              )}
            </div>
            
            {errorMsg && activeTab === 'addresses' && (
              <div className="mb-4 p-4 bg-[#FFF5F5] border border-[#FFCCCC] text-[#CC0000] font-sans text-xs">
                {errorMsg}
              </div>
            )}
            
            {isAddingAddress && (
              <div className="bg-white p-8 border border-[#EAE5DF] mb-8 animate-in fade-in slide-in-from-top-2">
                <h3 className="font-serif text-xl text-[#1A1A1A] mb-6">Add New Address</h3>
                <form action={handleAddAddress} className="flex flex-col gap-6">
                  <div>
                    <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Street Address</label>
                    <input type="text" name="street" required disabled={isPending} className="w-full border-b border-[#EAE5DF] py-2 font-sans text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] transition-colors bg-transparent" />
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">City</label>
                      <input type="text" name="city" required disabled={isPending} className="w-full border-b border-[#EAE5DF] py-2 font-sans text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] transition-colors bg-transparent" />
                    </div>
                    <div>
                      <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">State / Province</label>
                      <input type="text" name="state" disabled={isPending} className="w-full border-b border-[#EAE5DF] py-2 font-sans text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] transition-colors bg-transparent" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Postal Code</label>
                      <input type="text" name="postalCode" required disabled={isPending} className="w-full border-b border-[#EAE5DF] py-2 font-sans text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] transition-colors bg-transparent" />
                    </div>
                    <div>
                      <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Country</label>
                      <input type="text" name="country" defaultValue="Pakistan" disabled={isPending} className="w-full border-b border-[#EAE5DF] py-2 font-sans text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] transition-colors bg-transparent" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    <input type="checkbox" name="isDefault" id="isDefault" disabled={isPending} className="w-4 h-4 accent-[#1A1A1A]" />
                    <label htmlFor="isDefault" className="font-sans text-xs text-[#1A1A1A] cursor-pointer">Set as default shipping address</label>
                  </div>
                  <div className="flex gap-4 mt-4">
                    <button type="submit" disabled={isPending} className="bg-[#1A1A1A] text-white px-6 py-3 font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors disabled:opacity-50">
                      {isPending ? 'Saving...' : 'Save Address'}
                    </button>
                    <button type="button" onClick={() => setIsAddingAddress(false)} disabled={isPending} className="border border-[#EAE5DF] px-6 py-3 font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] hover:bg-[#F5F5F5] transition-colors disabled:opacity-50">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}
            
            {!isAddingAddress && optimisticAddresses.length === 0 ? (
              <div className="bg-white p-8 border border-[#EAE5DF] text-center">
                <p className="font-sans text-sm text-[#666666]">No saved addresses.</p>
              </div>
            ) : !isAddingAddress && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {optimisticAddresses.map(address => (
                  <div key={address.id} className={`bg-white p-6 border ${address.isDefault ? 'border-[#1A1A1A]' : 'border-[#EAE5DF]'} relative transition-colors opacity-100 ${isPending ? 'opacity-70' : ''}`}>
                    {address.isDefault && (
                      <span className="absolute top-6 right-6 font-sans text-[9px] uppercase tracking-widest text-[#8A8784] bg-[#F5F5F5] px-2 py-1">Default</span>
                    )}
                    <h3 className="font-sans text-sm text-[#1A1A1A] mb-3">{optimisticName}</h3>
                    <p className="font-sans text-xs text-[#666666] leading-relaxed">
                      {address.street}<br/>
                      {address.city}{address.state ? `, ${address.state}` : ''}<br/>
                      {address.postalCode}<br/>
                      {address.country}
                    </p>
                    <div className="mt-6 flex gap-4">
                      <button className="font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] underline hover:text-[#8A8784] transition-colors cursor-pointer">Edit</button>
                      <button onClick={() => setAddressToDelete(address.id)} disabled={isPending} className="font-sans text-[10px] uppercase tracking-widest text-[#FF4444] underline hover:text-[#CC0000] transition-colors cursor-pointer disabled:opacity-50">Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

      </div>

      {/* Delete Address Modal */}
      {addressToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white p-8 max-w-sm w-full mx-4 shadow-xl border border-[#EAE5DF]">
            <h3 className="font-serif text-xl text-[#1A1A1A] mb-4">Remove Address</h3>
            <p className="font-sans text-xs text-[#666666] mb-8 leading-relaxed">
              Are you sure you want to remove this address from your saved addresses? This action cannot be undone.
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => {
                  handleRemoveAddress(addressToDelete);
                  setAddressToDelete(null);
                }} 
                disabled={isPending} 
                className="flex-1 bg-[#CC0000] text-white px-4 py-3 font-sans text-[10px] uppercase tracking-widest hover:bg-[#AA0000] transition-colors disabled:opacity-50"
              >
                Yes, Remove
              </button>
              <button 
                onClick={() => setAddressToDelete(null)} 
                disabled={isPending} 
                className="flex-1 border border-[#EAE5DF] px-4 py-3 font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] hover:bg-[#F5F5F5] transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Mobile Logout Button (Shows at bottom on small screens) */}
      <div className="block md:hidden mt-8 border-t border-[#EAE5DF] pt-8 pb-12 text-center">
        <LogoutButton />
      </div>
    </div>
  );
}
