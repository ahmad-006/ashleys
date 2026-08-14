"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

// We'll need a Server Action to handle the DB update
import { processPaymentProof } from '@/app/actions/uploadProof';

export default function BankTransferUpload({ orderId, totalAmount }) {
  const router = useRouter();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const uploadToCloudinary = async (fileToUpload) => {
    const timestamp = Math.round(new Date().getTime() / 1000);
    const paramsToSign = {
      timestamp,
      folder: 'ashleys_receipts',
    };

    const sigRes = await fetch('/api/cloudinary/sign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paramsToSign }),
    });

    if (!sigRes.ok) throw new Error("Failed to get signature");
    const { signature } = await sigRes.json();

    const uploadData = new FormData();
    uploadData.append('file', fileToUpload);
    uploadData.append('api_key', process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY);
    uploadData.append('timestamp', timestamp);
    uploadData.append('signature', signature);
    uploadData.append('folder', 'ashleys_receipts');

    const cloudRes = await fetch(`https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: uploadData,
    });

    if (!cloudRes.ok) {
      throw new Error("Failed to upload image to Cloudinary");
    }

    const json = await cloudRes.json();
    return json.secure_url;
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error("Please select a screenshot or photo of your receipt.");
      return;
    }

    setLoading(true);
    
    try {
      // 1. Upload to Cloudinary
      const imageUrl = await uploadToCloudinary(file);

      // 2. Save URL to database
      const result = await processPaymentProof(orderId, imageUrl);

      if (result.success) {
        toast.success("Receipt uploaded successfully! We will verify it shortly.");
        setIsSuccess(true);
        router.refresh();
      } else {
        throw new Error(result.error || "Failed to update order.");
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="bg-[#E6DCCF]/30 border border-[#E6DCCF] p-8 md:p-12 text-center rounded-sm h-full flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-6 text-[#3A3532] shadow-sm">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
        </div>
        <h3 className="font-serif text-3xl text-[#1A1A1A] mb-3">Receipt Received</h3>
        <p className="font-sans text-base text-[#666666] max-w-md mx-auto">
          Our team is actively verifying your payment. Your order status will automatically update to <strong>'Processing'</strong> once approved. You will receive an email confirmation.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#FDFBF7] border border-[#1A1A1A] p-8 md:p-12 text-left rounded-sm relative overflow-hidden h-full flex flex-col">
      {/* Background accents */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-[#F4F0E8] rounded-bl-[150px] -z-10 opacity-60"></div>

      <div className="flex items-center gap-3 mb-6">
        <svg className="w-6 h-6 text-[#1A1A1A]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z"></path></svg>
        <h3 className="font-serif text-2xl text-[#1A1A1A]">Complete Your Payment</h3>
      </div>
      
      <div className="space-y-4 mb-8">
        <p className="font-sans text-sm text-[#1A1A1A] font-medium leading-relaxed">
          Your order has been placed successfully, but its status is currently <span className="uppercase tracking-wider text-[#8A8784] font-bold">Pending</span>.
        </p>
        <p className="font-sans text-sm text-[#666666] leading-relaxed">
          To process your order, please transfer exactly <strong>Rs. {totalAmount.toLocaleString()}</strong> to the bank account below. Once transferred, upload a screenshot of your transaction receipt to confirm.
        </p>
        
        <div className="bg-[#FFF5F5] border border-[#FFE0E0] p-4 rounded-sm flex gap-3 items-start mt-2">
          <svg className="w-5 h-5 text-[#CC0000] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
          <div>
            <h4 className="font-sans text-xs uppercase tracking-widest text-[#CC0000] font-bold mb-1">Important Action Required</h4>
            <p className="font-sans text-[13px] text-[#A30000] leading-relaxed">
              When making the transfer via your banking app, you <strong>MUST</strong> include your Order ID <strong className="font-mono text-sm bg-white px-1.5 py-0.5 border border-[#FFE0E0]">{orderId.split('-')[0].toUpperCase()}</strong> in the "Reference" or "Message" field.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#EAE5DF] p-6 rounded-sm mb-8 space-y-4">
        <div className="flex justify-between items-center border-b border-[#EAE5DF] pb-4">
          <span className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784]">Bank Name</span>
          <span className="font-sans font-medium text-[#1A1A1A] text-sm">Meezan Bank Ltd.</span>
        </div>
        <div className="flex justify-between items-center border-b border-[#EAE5DF] pb-4">
          <span className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784]">Account Title</span>
          <span className="font-sans font-medium text-[#1A1A1A] text-sm">Ashley's Luxury</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784]">Account Number</span>
          <span className="font-mono font-medium text-[#1A1A1A] text-base tracking-wider">0101 23456789 001</span>
        </div>
      </div>

      <div className="space-y-4 flex-1 flex flex-col justify-end">
        <h4 className="font-sans text-xs uppercase tracking-[0.15em] text-[#1A1A1A] font-medium">Upload Payment Receipt</h4>
        
        <div className="border-2 border-dashed border-[#EAE5DF] bg-white hover:bg-[#F4F0E8]/50 transition-colors rounded-sm relative flex-1 min-h-[140px]">
          <input 
            type="file" 
            accept="image/*"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
            {file ? (
              <div className="flex flex-col items-center">
                <svg className="w-8 h-8 text-[#8A8784] mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                <span className="font-sans text-sm text-[#1A1A1A] font-medium line-clamp-1">{file.name}</span>
                <span className="font-sans text-xs text-[#8A8784] mt-1 text-blue-600 underline pointer-events-none">Click to change</span>
              </div>
            ) : (
              <>
                <svg className="w-8 h-8 text-[#8A8784] mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                <span className="font-sans text-sm text-[#666666]">Click to upload screenshot (JPG, PNG)</span>
              </>
            )}
          </div>
        </div>

        <button 
          onClick={handleUpload}
          disabled={loading || !file}
          className="w-full h-14 bg-[#1A1A1A] text-white font-sans text-[10px] uppercase tracking-[0.2em] hover:bg-[#3A3532] transition-colors disabled:opacity-50 flex items-center justify-center rounded-sm mt-2"
        >
          {loading ? (
             <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
            "Submit Receipt"
          )}
        </button>
      </div>
    </div>
  );
}
