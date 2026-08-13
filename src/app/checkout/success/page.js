import Link from 'next/link';
import { Playfair_Display } from 'next/font/google';
import { prisma } from '@/lib/db';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';

const playfair = Playfair_Display({ subsets: ['latin'], style: ['italic', 'normal'] });

export const metadata = {
  title: "Order Success | Ashley's",
  description: "Thank you for your order.",
};

export default async function OrderSuccessPage({ searchParams }) {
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
    <main className="w-full min-h-[80vh] bg-[#FDFBF7] flex items-center justify-center py-20 px-6">
      <div className="max-w-2xl w-full bg-white border border-[#EAE5DF] p-8 md:p-16 rounded-sm text-center shadow-sm relative overflow-hidden">
        
        {/* Decorative corner accents */}
        <div className="absolute top-0 left-0 w-16 h-16 border-t border-l border-[#1A1A1A] m-2 pointer-events-none opacity-20"></div>
        <div className="absolute top-0 right-0 w-16 h-16 border-t border-r border-[#1A1A1A] m-2 pointer-events-none opacity-20"></div>
        <div className="absolute bottom-0 left-0 w-16 h-16 border-b border-l border-[#1A1A1A] m-2 pointer-events-none opacity-20"></div>
        <div className="absolute bottom-0 right-0 w-16 h-16 border-b border-r border-[#1A1A1A] m-2 pointer-events-none opacity-20"></div>

        <div className="w-20 h-20 bg-[#F4F0E8] rounded-full flex items-center justify-center mx-auto mb-8">
          <svg className="w-8 h-8 text-[#1A1A1A]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5 13l4 4L19 7"></path></svg>
        </div>

        <span className="font-sans text-[10px] md:text-xs uppercase tracking-[0.3em] text-[#8A8784] mb-4 block">Order Confirmed</span>
        
        <h1 className={`font-serif text-4xl md:text-5xl text-[#1A1A1A] mb-6 ${playfair.className}`}>
          Thank You, {session.user.name?.split(' ')[0] || 'Guest'}
        </h1>
        
        <p className="font-sans text-sm md:text-base text-[#666666] leading-relaxed max-w-md mx-auto mb-10">
          Your order has been successfully placed and is now being processed by our team. We will dispatch your items shortly.
        </p>

        <div className="bg-[#FDFBF7] border border-[#EAE5DF] p-6 rounded-sm text-left mb-10 flex flex-col md:flex-row justify-between gap-6">
          <div>
            <span className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-1">Order Number</span>
            <span className="font-mono text-sm text-[#1A1A1A] font-medium">{order.id.split('-')[0].toUpperCase()}</span>
          </div>
          <div>
            <span className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-1">Date</span>
            <span className="font-sans text-sm text-[#1A1A1A] font-medium">{new Date(order.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
          </div>
          <div>
            <span className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-1">Total</span>
            <span className="font-sans text-sm text-[#1A1A1A] font-medium">Rs. {order.totalAmount.toLocaleString()}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link 
            href="/account"
            className="w-full sm:w-auto px-10 py-4 bg-[#1A1A1A] text-white font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors rounded-sm"
          >
            View Order Status
          </Link>
          <Link 
            href="/all-products"
            className="w-full sm:w-auto px-10 py-4 bg-transparent border border-[#1A1A1A] text-[#1A1A1A] font-sans text-[10px] uppercase tracking-widest hover:bg-[#F4F0E8] transition-colors rounded-sm"
          >
            Continue Shopping
          </Link>
        </div>
        
      </div>
    </main>
  );
}
