import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

export default async function ProtectedAdmin({ children }) {
  const session = await auth();
  
  if (!session?.user?.email) {
    redirect("/"); 
  }

  const dbUser = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { role: true }
  });

  if (!dbUser || dbUser.role !== "ADMIN") {
    redirect("/");
  }

  return <>{children}</>;
}
