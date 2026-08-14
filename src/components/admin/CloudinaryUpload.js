"use client";

import { CldUploadWidget } from "next-cloudinary";

export default function CloudinaryUpload({ onUploadSuccess, folder = "ashleys_store", multiple = false, maxFiles = 1, text = "Click to Upload Image", className = "min-h-[200px]" }) {
  return (
    <CldUploadWidget
      signatureEndpoint="/api/cloudinary/sign"
      uploadPreset="ml_default" // Will be overridden by signature, but required by component usually, wait no, if signed we don't necessarily need a strict preset or we can use default. Actually for signed uploads, Cloudinary recommends passing `signatureEndpoint`.
      options={{
        folder: folder,
        multiple: multiple,
        maxFiles: maxFiles,
        clientAllowedFormats: ["jpeg", "png", "jpg", "webp", "avif"],
        maxFileSize: 5000000, // 5MB
      }}
      onSuccess={(result, { widget }) => {
        if (result?.info?.secure_url) {
          onUploadSuccess(result.info.secure_url);
          // Auto close widget on successful upload to prevent UI lock (only for single file uploads)
          if (!multiple && widget && widget.close) {
            widget.close();
          }
        }
      }}
      onClose={() => {
        document.body.style.overflow = 'unset';
      }}
      onError={(error) => {
        console.error("Upload error:", error);
      }}
    >
      {({ open }) => {
        return (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              open();
            }}
            className={`w-full h-full border-2 border-dashed border-[#EAE5DF] bg-[#FDFBF7] flex flex-col items-center justify-center gap-3 hover:border-[#1A1A1A] hover:bg-[#F4F0E8] transition-all cursor-pointer rounded-sm ${className}`}
          >
            <svg className="w-6 h-6 text-[#1A1A1A]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"></path></svg>
            <span className="font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] text-center px-4">{text}</span>
          </button>
        );
      }}
    </CldUploadWidget>
  );
}
