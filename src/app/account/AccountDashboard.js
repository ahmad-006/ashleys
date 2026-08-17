"use client";

import { useState, useTransition, useOptimistic, useRef, useEffect } from "react";
import Link from "next/link";
import LogoutButton from "@/components/auth/LogoutButton";
import { updateProfile, addAddress, removeAddress, updateAddress, changePassword } from "@/app/actions/user";
import { CldUploadWidget } from "next-cloudinary";

export default function AccountDashboard({ user, pendingOrders, pastOrders }) {
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [uploadedAvatarUrl, setUploadedAvatarUrl] = useState(user.image || "");
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [addressToDelete, setAddressToDelete] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [orderView, setOrderView] = useState('active');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState(null);
  const passwordFormRef = useRef(null);
  const [isPending, startTransition] = useTransition();

  // Verification States
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [otp, setOtp] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    let timer;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown(prev => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [resendCooldown]);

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
      if (action.type === 'UPDATE') {
        let newState = [...state];
        if (action.payload.isDefault) {
          newState = newState.map(a => ({ ...a, isDefault: false }));
        }
        return newState.map(a => a.id === action.payload.id ? action.payload : a);
      }
      return state;
    }
  );

  const handleSendVerificationOTP = async () => {
    setIsSendingOtp(true);
    setVerifyMsg(null);
    try {
      const res = await fetch('/api/auth/verify-email', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setIsVerifyModalOpen(true);
        setResendCooldown(60); // Start 60 second cooldown
      } else {
        setErrorMsg(data.error || "Failed to send code.");
      }
    } catch (err) {
      setErrorMsg("An error occurred. Try again.");
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleConfirmVerification = async () => {
    if (otp.length !== 6) {
      setVerifyMsg({ type: 'error', text: 'Enter a valid 6-digit code.' });
      return;
    }
    setIsVerifying(true);
    setVerifyMsg(null);
    try {
      const res = await fetch('/api/auth/verify-email', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otp })
      });
      const data = await res.json();
      if (res.ok) {
        setVerifyMsg({ type: 'success', text: 'Email verified! Refreshing...' });
        setTimeout(() => window.location.reload(), 1500);
      } else {
        setVerifyMsg({ type: 'error', text: data.error || "Invalid code." });
      }
    } catch (err) {
      setVerifyMsg({ type: 'error', text: "An error occurred." });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleUpdateProfile = (formData) => {
    setErrorMsg("");
    const newName = formData.get("name");
    
    startTransition(async () => {
      setOptimisticName(newName);
      const res = await updateProfile(formData);
      if (res?.success) {
        setIsEditingProfile(false);
      }
      else if (res?.error) setErrorMsg(res.error);
    });
  };

  const handleChangePassword = (formData) => {
    setPasswordMsg(null);
    startTransition(async () => {
      const res = await changePassword(formData);
      if (res?.success) {
        setPasswordMsg({ type: 'success', text: 'Password successfully changed.' });
        setIsChangingPassword(false);
        if (passwordFormRef.current) passwordFormRef.current.reset();
      } else if (res?.error) {
        setPasswordMsg({ type: 'error', text: res.error });
      }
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

  const handleUpdateAddress = (formData) => {
    setErrorMsg("");
    const updatedAddress = {
      id: formData.get("id"),
      street: formData.get("street"),
      city: formData.get("city"),
      state: formData.get("state"),
      postalCode: formData.get("postalCode"),
      country: formData.get("country") || "Pakistan",
      isDefault: formData.get("isDefault") === "on",
    };

    startTransition(async () => {
      dispatchOptimisticAddresses({ type: 'UPDATE', payload: updatedAddress });
      const res = await updateAddress(formData);
      if (res?.success) setEditingAddress(null);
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

          {/* Admin Access Block moved outside the horizontal scroll container for mobile */}
          {user.role === 'ADMIN' && (
            <div className="mt-6 md:mt-8 border-t border-[#EAE5DF] pt-6 md:pt-8">
              <p className="font-serif text-sm text-[#1A1A1A] mb-3 capitalize normal-case tracking-normal">Administrator Access</p>
              <Link 
                href="/admin" 
                className="flex items-center justify-between bg-[#1A1A1A] text-white p-4 hover:bg-[#3A3532] transition-colors rounded-sm group"
              >
                <span className="font-sans text-[10px] uppercase tracking-widest">Admin Dashboard</span>
                <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
              </Link>
            </div>
          )}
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
                <button onClick={() => { setIsEditingProfile(true); setErrorMsg(""); }} className="px-5 py-2 border border-[#EAE5DF] text-[#1A1A1A] hover:bg-[#FDFBF7] hover:border-[#1A1A1A] font-sans text-[10px] uppercase tracking-widest transition-all rounded-sm cursor-pointer">
                  Edit Profile
                </button>
              )}
            </div>
            
            {errorMsg && activeTab === 'profile' && (
              <div className="mb-4 p-4 bg-[#FFF5F5] border border-[#FFCCCC] text-[#CC0000] font-sans text-xs">
                {errorMsg}
              </div>
            )}

            <div className="bg-white p-6 md:p-10 border border-[#EAE5DF] shadow-sm">
              <div className="flex flex-col md:flex-row gap-8 md:gap-10 items-center md:items-start">
                
                {/* Avatar Section */}
                <div className="flex flex-col items-center gap-4 shrink-0 w-full md:w-auto">
                  <div className="w-24 h-24 md:w-40 md:h-40 rounded-full border border-[#EAE5DF] bg-[#F4F0E8] overflow-hidden relative group shadow-inner mx-auto">
                    {(uploadedAvatarUrl || user.image) ? (
                      <img src={uploadedAvatarUrl || user.image} alt={optimisticName || 'User'} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-serif text-3xl md:text-5xl text-[#8A8784] uppercase bg-[#FDFBF7]">
                        {(optimisticName || 'U').charAt(0)}
                      </div>
                    )}
                    
                    {isEditingProfile && (
                      <CldUploadWidget
                        signatureEndpoint="/api/cloudinary/sign"
                        options={{ folder: "ashleys_avatars", multiple: false, maxFiles: 1, cropping: true, clientAllowedFormats: ["jpeg", "png", "jpg", "webp"] }}
                        onSuccess={(result) => { 
                          if (result?.info?.secure_url) {
                            const newUrl = result.info.secure_url;
                            setUploadedAvatarUrl(newUrl);
                            // Auto-save the image
                            const formData = new FormData();
                            formData.append("name", optimisticName);
                            formData.append("image", newUrl);
                            handleUpdateProfile(formData);
                          } 
                        }}
                      >
                        {({ open }) => (
                          <button 
                            type="button" 
                            onClick={(e) => { e.preventDefault(); open(); }}
                            className="absolute inset-0 bg-black/60 text-white flex justify-center items-center opacity-0 group-hover:opacity-100 transition-opacity font-sans text-[9px] md:text-[10px] uppercase tracking-widest cursor-pointer backdrop-blur-sm"
                          >
                            Change
                          </button>
                        )}
                      </CldUploadWidget>
                    )}
                  </div>
                  {isEditingProfile && (
                    <p className="font-sans text-[9px] uppercase tracking-widest text-[#8A8784] text-center px-4">
                      Tap image to upload <br/> a new avatar
                    </p>
                  )}
                </div>

                {/* Form Details Section */}
                <div className="flex-1 w-full max-w-md flex flex-col gap-4 mt-2 md:mt-4">
                  {isEditingProfile ? (
                    <form action={handleUpdateProfile} className="flex flex-col gap-8 w-full">
                      <input type="hidden" name="image" value={uploadedAvatarUrl || user.image || ''} />
                      <div className="w-full">
                        <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-3">Full Name</label>
                        <input 
                          type="text" 
                          name="name" 
                          defaultValue={optimisticName || ''} 
                          required
                          disabled={isPending}
                          className="w-full border-b border-[#EAE5DF] pb-2 font-sans text-base md:text-lg text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] transition-colors bg-transparent placeholder-[#EAE5DF]"
                        />
                      </div>
                      <div className="w-full">
                        <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-3">Email Address</label>
                        <input 
                          type="email" 
                          value={user.email} 
                          disabled
                          className="w-full border-b border-[#EAE5DF] pb-2 font-sans text-base md:text-lg text-[#8A8784] bg-transparent cursor-not-allowed"
                        />
                        <p className="font-sans text-[9px] mt-2 text-[#8A8784] uppercase tracking-wider">Email cannot be changed.</p>
                      </div>
                      <div className="flex flex-col md:flex-row gap-4 mt-4 w-full">
                        <button type="submit" disabled={isPending} className="w-full md:w-auto bg-[#1A1A1A] text-white px-8 py-3.5 font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors disabled:opacity-50 rounded-sm shadow-sm">
                          {isPending ? 'Saving...' : 'Save Profile'}
                        </button>
                        <button type="button" onClick={() => { setIsEditingProfile(false); setUploadedAvatarUrl(user.image || ""); }} disabled={isPending} className="w-full md:w-auto border border-[#EAE5DF] px-8 py-3.5 font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] hover:bg-[#F5F5F5] hover:border-[#1A1A1A] transition-all disabled:opacity-50 rounded-sm">
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-6 md:space-y-8 w-full text-center md:text-left">
                      <div>
                        <p className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Full Name</p>
                        <p className="font-serif text-xl md:text-2xl text-[#1A1A1A]">{optimisticName || 'Not provided'}</p>
                      </div>
                      <div>
                        <p className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Email Address</p>
                        <div className="flex flex-col md:flex-row items-center gap-2 md:gap-3">
                          <p className="font-sans text-base md:text-lg text-[#1A1A1A] break-all">
                            {user.email} 
                          </p>
                          {user.emailVerified ? (
                            <span className="inline-flex items-center justify-center bg-[#F0FFF4] text-[#22543D] text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-sm border border-[#C6F6D5]">Verified</span>
                          ) : (
                            <span className="inline-flex items-center justify-center bg-[#FFF5F5] text-[#CC0000] text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-sm border border-[#FFCCCC]">Unverified</span>
                          )}
                        </div>
                      </div>

                      {!user.emailVerified && (
                        <div className="bg-[#FDFBF7] border border-[#1A1A1A] p-6 mt-4">
                          <h4 className="font-serif text-lg text-[#1A1A1A] mb-2">Verify Your Email</h4>
                          <p className="font-sans text-xs text-[#666666] mb-4 leading-relaxed">
                            You must verify your email address before you can complete any purchases. This secures your account and ensures you receive order updates.
                          </p>
                          <button 
                            onClick={handleSendVerificationOTP}
                            disabled={isSendingOtp}
                            className="bg-[#1A1A1A] text-white px-6 py-2.5 font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors disabled:opacity-50"
                          >
                            {isSendingOtp ? "Sending Code..." : "Send Verification Code"}
                          </button>
                        </div>
                      )}

                      <div className="pt-6 border-t border-[#EAE5DF] flex flex-col md:flex-row items-center md:items-start gap-2">
                        <p className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-0 md:mb-2 md:w-full">Account Status</p>
                        <div className="flex items-center gap-2 justify-center md:justify-start w-full">
                          <span className="w-2 h-2 rounded-full bg-[#1A1A1A]"></span>
                          <span className="font-sans text-xs text-[#1A1A1A] uppercase tracking-widest">Active Member</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Change Password Block */}
            <div className="mt-8">
              <div className="flex justify-between items-end mb-6">
                <h2 className="font-serif text-2xl text-[#1A1A1A]">Change Password</h2>
                {!isChangingPassword && (
                  <button onClick={() => { setIsChangingPassword(true); setPasswordMsg(null); }} className="px-4 py-2 border border-[#EAE5DF] text-[#1A1A1A] hover:bg-[#FDFBF7] hover:border-[#1A1A1A] font-sans text-[10px] uppercase tracking-widest transition-all rounded-sm cursor-pointer">
                    Change Password
                  </button>
                )}
              </div>
              
              {passwordMsg && (
                <div className={`mb-4 p-4 font-sans text-xs border ${passwordMsg.type === 'error' ? 'bg-[#FFF5F5] border-[#FFCCCC] text-[#CC0000]' : 'bg-[#F0FFF4] border-[#C6F6D5] text-[#22543D]'}`}>
                  {passwordMsg.text}
                </div>
              )}

              {isChangingPassword && (
                <div className="bg-white p-8 border border-[#EAE5DF]">
                  <div className="max-w-md flex flex-col gap-4">
                    <form action={handleChangePassword} ref={passwordFormRef} className="flex flex-col gap-6">
                      <div>
                        <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Current Password</label>
                        <input type="password" name="currentPassword" required disabled={isPending} className="w-full border-b border-[#EAE5DF] py-2 font-sans text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] transition-colors bg-transparent" />
                      </div>
                      <div>
                        <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">New Password</label>
                        <input type="password" name="newPassword" required disabled={isPending} className="w-full border-b border-[#EAE5DF] py-2 font-sans text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] transition-colors bg-transparent" />
                      </div>
                      <div className="flex gap-4 mt-2">
                        <button type="submit" disabled={isPending} className="bg-[#1A1A1A] text-white px-6 py-3 font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors disabled:opacity-50">
                          {isPending ? 'Updating...' : 'Update Password'}
                        </button>
                        <button type="button" onClick={() => setIsChangingPassword(false)} disabled={isPending} className="border border-[#EAE5DF] px-6 py-3 font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] hover:bg-[#F5F5F5] transition-colors disabled:opacity-50">
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Orders Section */}
        {activeTab === 'orders' && (
          <div className="flex flex-col pt-12 animate-in fade-in duration-300">
            {/* Horizontal Tabs for Orders */}
            <div className="flex gap-8 border-b border-[#EAE5DF] mb-8 pb-4">
              <button 
                onClick={() => setOrderView('active')}
                className={`font-sans text-xs uppercase tracking-widest transition-colors ${orderView === 'active' ? 'text-[#1A1A1A] font-medium' : 'text-[#8A8784] hover:text-[#1A1A1A]'}`}
              >
                Active Orders ({pendingOrders.length})
              </button>
              <button 
                onClick={() => setOrderView('past')}
                className={`font-sans text-xs uppercase tracking-widest transition-colors ${orderView === 'past' ? 'text-[#1A1A1A] font-medium' : 'text-[#8A8784] hover:text-[#1A1A1A]'}`}
              >
                Past Orders ({pastOrders.length})
              </button>
            </div>

            {/* Active Orders View */}
            {orderView === 'active' && (
              <section id="pending" className="animate-in fade-in duration-300">
                {pendingOrders.length === 0 ? (
                  <p className="font-sans text-sm text-[#666666]">No active orders.</p>
                ) : (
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
                                  <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover mix-blend-multiply" />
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
                        
                        {order.paymentMethod === 'BANK_TRANSFER' && order.paymentStatus === 'PENDING' && !order.paymentProofUrl && (
                          <div className="mt-6 bg-[#FFF5F5] border border-[#FFE0E0] p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
                            <div className="flex items-start gap-3">
                              <svg className="w-5 h-5 text-[#CC0000] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                              <div>
                                <h4 className="font-sans text-[11px] uppercase tracking-widest text-[#CC0000] font-bold mb-1">Missing Payment Proof</h4>
                                <p className="font-sans text-xs text-[#A30000] leading-relaxed">
                                  Your order is pending until you upload the Bank Transfer receipt.
                                </p>
                              </div>
                            </div>
                            <Link 
                              href={`/checkout/success?orderId=${order.id}`}
                              className="whitespace-nowrap px-6 py-2.5 bg-[#CC0000] text-white font-sans text-[9px] uppercase tracking-widest hover:bg-[#AA0000] transition-colors rounded-sm"
                            >
                              Upload Receipt
                            </Link>
                          </div>
                        )}

                        <div className="mt-6 pt-4 border-t border-[#EAE5DF] flex justify-between items-center">
                          <span className="font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A]">Total</span>
                          <span className="font-sans text-sm font-medium text-[#1A1A1A]">Rs. {order.totalAmount.toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Past Orders View */}
            {orderView === 'past' && (
              <section id="orders-past" className="animate-in fade-in duration-300">
                {pastOrders.length === 0 ? (
                  <p className="font-sans text-sm text-[#666666]">No past orders.</p>
                ) : (
                  <div className="flex flex-col gap-6">
                    {pastOrders.map(order => (
                      <div key={order.id} className="bg-white border border-[#EAE5DF] p-6 opacity-80 hover:opacity-100 transition-opacity">
                        <div className="flex justify-between items-start mb-6 border-b border-[#EAE5DF] pb-4">
                          <div>
                            <p className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-1">Order #{order.id.slice(0, 8)}</p>
                            <p className="font-sans text-xs text-[#1A1A1A]">{new Date(order.createdAt).toLocaleDateString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-1">Status</p>
                            <p className={`font-sans text-xs font-medium uppercase tracking-widest ${order.status === 'CANCELLED' ? 'text-[#CC0000]' : 'text-[#1A1A1A]'}`}>{order.status}</p>
                          </div>
                        </div>
                        
                        <div className="flex flex-col gap-4">
                          {order.orderItems.map(item => (
                            <div key={item.id} className="flex gap-4 items-center">
                              <div className="w-16 h-20 bg-[#F5F5F5] overflow-hidden flex-shrink-0">
                                {item.product.imageUrl && (
                                  <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover mix-blend-multiply" />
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
                )}
              </section>
            )}
          </div>
        )}

        {/* Addresses Section */}
        {activeTab === 'addresses' && (
          <section id="addresses" className="border-t border-[#EAE5DF] pt-12 animate-in fade-in duration-300">
            <div className="flex justify-between items-end mb-6">
              <h2 className="font-serif text-2xl text-[#1A1A1A]">Saved Addresses</h2>
              {!isAddingAddress && (
                <button onClick={() => { setIsAddingAddress(true); setErrorMsg(""); }} className="px-5 py-2.5 bg-[#1A1A1A] text-white hover:bg-[#3A3532] font-sans text-[10px] uppercase tracking-widest transition-all rounded-sm cursor-pointer shadow-sm">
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
                  editingAddress?.id === address.id ? (
                    <div key={`edit-${address.id}`} className="bg-white p-8 border border-[#1A1A1A] animate-in fade-in md:col-span-2 shadow-sm">
                      <h3 className="font-serif text-xl text-[#1A1A1A] mb-6">Edit Address</h3>
                      <form action={handleUpdateAddress} className="flex flex-col gap-6">
                        <input type="hidden" name="id" value={address.id} />
                        <div>
                          <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Street Address</label>
                          <input type="text" name="street" defaultValue={address.street} required disabled={isPending} className="w-full border-b border-[#EAE5DF] py-2 font-sans text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] transition-colors bg-transparent" />
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                          <div>
                            <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">City</label>
                            <input type="text" name="city" defaultValue={address.city} required disabled={isPending} className="w-full border-b border-[#EAE5DF] py-2 font-sans text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] transition-colors bg-transparent" />
                          </div>
                          <div>
                            <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">State / Province</label>
                            <input type="text" name="state" defaultValue={address.state} disabled={isPending} className="w-full border-b border-[#EAE5DF] py-2 font-sans text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] transition-colors bg-transparent" />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                          <div>
                            <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Postal Code</label>
                            <input type="text" name="postalCode" defaultValue={address.postalCode} required disabled={isPending} className="w-full border-b border-[#EAE5DF] py-2 font-sans text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] transition-colors bg-transparent" />
                          </div>
                          <div>
                            <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Country</label>
                            <input type="text" name="country" defaultValue={address.country || "Pakistan"} disabled={isPending} className="w-full border-b border-[#EAE5DF] py-2 font-sans text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] transition-colors bg-transparent" />
                          </div>
                        </div>
                        <div className="flex items-center gap-3 mt-2">
                          <input type="checkbox" name="isDefault" id={`edit-default-${address.id}`} defaultChecked={address.isDefault} disabled={isPending} className="w-4 h-4 accent-[#1A1A1A]" />
                          <label htmlFor={`edit-default-${address.id}`} className="font-sans text-xs text-[#1A1A1A] cursor-pointer">Set as default shipping address</label>
                        </div>
                        <div className="flex gap-4 mt-4">
                          <button type="submit" disabled={isPending} className="bg-[#1A1A1A] text-white px-6 py-3 font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors disabled:opacity-50 cursor-pointer">
                            {isPending ? 'Updating...' : 'Update Address'}
                          </button>
                          <button type="button" onClick={() => setEditingAddress(null)} disabled={isPending} className="border border-[#EAE5DF] px-6 py-3 font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] hover:bg-[#F5F5F5] transition-colors disabled:opacity-50 cursor-pointer">
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  ) : (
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
                      <div className="mt-6 flex gap-3">
                        <button onClick={() => setEditingAddress(address)} disabled={isPending} className="px-3 py-1.5 border border-[#EAE5DF] text-[#1A1A1A] hover:bg-[#FDFBF7] hover:border-[#1A1A1A] font-sans text-[9px] uppercase tracking-widest transition-all rounded-sm cursor-pointer disabled:opacity-50">Edit</button>
                        <button onClick={() => setAddressToDelete(address.id)} disabled={isPending} className="px-3 py-1.5 border border-[#FFE5E5] text-[#CC0000] hover:bg-[#FFF5F5] hover:border-[#CC0000] font-sans text-[9px] uppercase tracking-widest transition-all rounded-sm disabled:opacity-50 cursor-pointer">Remove</button>
                      </div>
                    </div>
                  )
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

      {/* Verification Modal */}
      {isVerifyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white p-8 max-w-sm w-full mx-4 shadow-xl border border-[#1A1A1A]">
            <h3 className="font-serif text-2xl text-[#1A1A1A] mb-4">Enter Code</h3>
            <p className="font-sans text-xs text-[#666666] mb-6 leading-relaxed">
              We sent a 6-digit verification code to <strong>{user.email}</strong>. It will expire in 15 minutes.
            </p>
            
            {verifyMsg && (
              <div className={`mb-4 p-3 font-sans text-[10px] uppercase tracking-widest border ${verifyMsg.type === 'error' ? 'bg-[#FFF5F5] border-[#FFCCCC] text-[#CC0000]' : 'bg-[#F0FFF4] border-[#C6F6D5] text-[#22543D]'}`}>
                {verifyMsg.text}
              </div>
            )}

            <input 
              type="text" 
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && otp.length === 6 && !isVerifying) {
                  handleConfirmVerification();
                }
              }}
              autoFocus
              placeholder="000000"
              className="w-full text-center text-2xl tracking-[0.5em] border-b-2 border-[#1A1A1A] py-2 focus:outline-none mb-6 font-mono bg-transparent"
            />
            
            <div className="flex flex-col gap-3">
              <button 
                onClick={handleConfirmVerification}
                disabled={isVerifying || otp.length !== 6} 
                className="w-full bg-[#1A1A1A] text-white px-4 py-3.5 font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors disabled:opacity-50"
              >
                {isVerifying ? "Verifying..." : "Verify"}
              </button>
              
              <button 
                onClick={() => {
                  if (resendCooldown === 0) {
                    handleSendVerificationOTP();
                  }
                }}
                disabled={resendCooldown > 0 || isSendingOtp}
                className="w-full text-center font-sans text-[10px] uppercase tracking-widest text-[#666666] hover:text-[#1A1A1A] transition-colors py-2 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
              >
                {resendCooldown > 0 ? `Didn't receive it? Resend in ${resendCooldown}s` : "Didn't receive it? Resend now"}
              </button>

              <button 
                onClick={() => setIsVerifyModalOpen(false)} 
                disabled={isVerifying} 
                className="w-full border border-[#EAE5DF] px-4 py-3.5 font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] hover:bg-[#F5F5F5] transition-colors disabled:opacity-50 mt-2"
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
