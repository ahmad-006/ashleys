import { Suspense } from "react";
import Link from 'next/link';
import { Playfair_Display } from 'next/font/google';
import { prisma } from '@/lib/db';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import BankTransferUpload from '@/components/checkout/BankTransferUpload';

const playfair = Playfair_Display({ subsets: ['latin'], style: ['italic', 'normal'] });

export const metadata = {
  title: "Order Success | Ashley's",
  description: "Thank you for your order.",
};

async function SuccessFetcher({ searchParams }) {
  const session = await auth();
  const params = await searchParams;
  const orderId = params?.orderId;

  if (!session?.user) {
    redirect('/');
  }

  if (!orderId) {
    redirect('/account');
  }

  // Verify the order belongs to the user
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      orderItems: {
        include: {
          product: true,
          variant: true
        }
      },
      shippingAddress: true
    }
  });

  if (!order || order.userId !== session.user.id) {
    redirect('/account');
  }

  return (
    <>
      <div className={`w-full max-w-6xl grid grid-cols-1 ${order.paymentMethod === 'BANK_TRANSFER' ? 'lg:grid-cols-12 gap-8' : 'max-w-3xl'}`}>
        
        {/* Left Column: Order Confirmation */}
        <div className={`bg-white border border-[#EAE5DF] p-8 md:p-12 rounded-sm shadow-sm relative overflow-hidden flex flex-col justify-between ${order.paymentMethod === 'BANK_TRANSFER' ? 'lg:col-span-5 lg:sticky lg:top-24 h-fit' : ''}`}>
          
          {/* Decorative corner accents */}
          <div className="absolute top-0 left-0 w-12 h-12 border-t border-l border-[#1A1A1A] m-2 pointer-events-none opacity-10"></div>
          <div className="absolute bottom-0 right-0 w-12 h-12 border-b border-r border-[#1A1A1A] m-2 pointer-events-none opacity-10"></div>

          <div>
            <div className="w-16 h-16 bg-[#F4F0E8] rounded-full flex items-center justify-center mb-6">
              <svg className="w-6 h-6 text-[#1A1A1A]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5 13l4 4L19 7"></path></svg>
            </div>

            <span className="font-sans text-[10px] md:text-xs uppercase tracking-[0.3em] text-[#8A8784] mb-3 block">Order Confirmed</span>
            
            <h1 className={`font-serif text-3xl md:text-4xl text-[#1A1A1A] mb-4 ${playfair.className}`}>
              Thank You, {session.user.name?.split(' ')[0] || 'Guest'}
            </h1>
            
            <p className="font-sans text-sm text-[#666666] leading-relaxed mb-8">
              Your order has been successfully placed. We will dispatch your items shortly.
            </p>

            <div className="bg-[#FDFBF7] p-5 rounded-sm text-left mb-8 space-y-4 border border-[#EAE5DF]">
              <div className="flex justify-between items-center border-b border-[#EAE5DF] pb-3">
                <span className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784]">Order Number</span>
                <span className="font-mono text-sm text-[#1A1A1A] font-medium">{order.id.split('-')[0].toUpperCase()}</span>
              </div>
              <div className="flex justify-between items-center border-b border-[#EAE5DF] pb-3">
                <span className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784]">Date</span>
                <span className="font-sans text-sm text-[#1A1A1A] font-medium">{new Date(order.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784]">Total Amount</span>
                <span className="font-sans text-sm text-[#1A1A1A] font-medium">Rs. {order.totalAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Payment Verification (Conditional) */}
        {order.paymentMethod === 'BANK_TRANSFER' && (
          <div className="lg:col-span-7 h-full">
            {order.paymentStatus === 'PENDING' && !order.paymentProofUrl ? (
              <BankTransferUpload orderId={order.id} totalAmount={order.totalAmount} />
            ) : (
              <div className="bg-[#E6DCCF]/30 border border-[#E6DCCF] p-8 md:p-12 text-center rounded-sm h-full flex flex-col items-center justify-center min-h-[400px]">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-6 text-[#3A3532] shadow-sm">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                </div>
                <h3 className="font-serif text-3xl text-[#1A1A1A] mb-3">Receipt Received</h3>
                <p className="font-sans text-base text-[#666666] max-w-md mx-auto">
                  Our team is actively verifying your payment. Your order status will automatically update to <strong>'Processing'</strong> once approved. You will receive an email confirmation.
                </p>
              </div>
            )}
          </div>
        )}
        
      </div>
      
      {/* Navigation Buttons placed explicitly at the bottom to ensure user reads all content */}
      <div className={`w-full max-w-6xl mt-8 flex flex-col sm:flex-row justify-end items-center gap-4 ${order.paymentMethod === 'BANK_TRANSFER' ? '' : 'max-w-3xl justify-center'}`}>
        <Link 
          href="/account"
          className="w-full sm:w-auto px-10 py-4 bg-[#1A1A1A] text-white font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors rounded-sm text-center"
        >
          View Order Status
        </Link>
        <Link 
          href="/all-products"
          className="w-full sm:w-auto px-10 py-4 bg-transparent border border-[#1A1A1A] text-[#1A1A1A] font-sans text-[10px] uppercase tracking-widest hover:bg-[#F4F0E8] transition-colors rounded-sm text-center"
        >
          Continue Shopping
        </Link>
      </div>
    </>
  );
}

function SuccessSkeleton() {
  return (
    <div className="w-full max-w-3xl animate-pulse">
      <div className="bg-white border border-[#EAE5DF] p-8 md:p-12 rounded-sm h-[500px] flex flex-col gap-6">
        <div className="w-16 h-16 bg-gray-200/60 rounded-full mb-2"></div>
        <div className="h-4 w-32 bg-gray-200/60 rounded"></div>
        <div className="h-10 w-64 bg-gray-200/60 rounded mb-4"></div>
        <div className="h-4 w-full bg-gray-200/40 rounded"></div>
        <div className="h-4 w-3/4 bg-gray-200/40 rounded"></div>
        <div className="bg-[#FDFBF7] p-5 border border-[#EAE5DF] h-40 rounded-sm mt-4"></div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage({ searchParams }) {
  return (
    <main className="w-full min-h-[calc(100vh-100px)] bg-[#FDFBF7] py-10 px-4 sm:px-6 md:px-12 flex flex-col items-center justify-start">
      <Suspense fallback={<SuccessSkeleton />}>
        <SuccessFetcher searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
