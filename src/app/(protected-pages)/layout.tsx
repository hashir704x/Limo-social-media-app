import { redirect } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { getSession } from "@/lib/auth-utils";


async function AuthGuard({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  return <>{children}</>;
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AuthGuard>
        <nav>
          <Link href="/">Home</Link>
          <Link href="/self-profile">Profile</Link>
        </nav>
        {children}
      </AuthGuard>
    </Suspense>
  );
}
