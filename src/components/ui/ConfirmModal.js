"use client";

import { useEffect } from "react";

export default function ConfirmModal({ isOpen, title, message, onConfirm, onCancel, confirmText = "Confirm", cancelText = "Cancel", isDestructive = false }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity">
      <div className="bg-white p-8 w-full max-w-md mx-4 rounded-sm shadow-2xl animate-in zoom-in-95 duration-200">
        <h3 className="font-serif text-2xl text-[#1A1A1A] mb-3">{title}</h3>
        <p className="font-sans text-sm text-[#666666] leading-relaxed mb-8">{message}</p>
        <div className="flex gap-4">
          <button 
            onClick={onCancel}
            className="flex-1 py-3 border border-[#EAE5DF] text-[#1A1A1A] font-sans text-[10px] uppercase tracking-widest hover:bg-[#FDFBF7] hover:border-[#1A1A1A] transition-colors rounded-sm"
          >
            {cancelText}
          </button>
          <button 
            onClick={onConfirm}
            className={`flex-1 py-3 font-sans text-[10px] uppercase tracking-widest transition-colors rounded-sm text-white shadow-sm ${
              isDestructive 
                ? 'bg-[#CC0000] hover:bg-[#A30000]' 
                : 'bg-[#1A1A1A] hover:bg-[#3A3532]'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
