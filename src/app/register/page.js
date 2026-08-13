import RegisterForm from "@/components/auth/RegisterForm";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
export const metadata = {
  title: "Create Account | Ashley's",
  description: "Create your Ashley's account to start shopping.",
};

export default async function RegisterPage() {
  const session = await auth();
  if (session?.user) {
    redirect("/account");
  }

  return (
    <main className="min-h-screen bg-[#FDFBF7] flex flex-col justify-center items-center py-24 px-4">
      <div className="w-full max-w-[440px] bg-white p-8 md:p-12 shadow-[0_4px_40px_rgba(0,0,0,0.04)] border border-[#EAE5DF]">
        <div className="text-center mb-10">
          <h1 className="font-serif text-3xl text-[#1A1A1A] mb-3 leading-tight">Create Account</h1>
          <p className="font-sans text-[13px] font-light text-[#666666]">Join Ashley&apos;s for exclusive access.</p>
        </div>
        
        <RegisterForm />
      </div>
    </main>
  );
}
