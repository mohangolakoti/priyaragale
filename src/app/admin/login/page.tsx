import Link from "next/link";
import { redirect } from "next/navigation";
import { EVENT_INFO } from "@/lib/constants";
import { getAdminUser } from "@/lib/auth";
import { AdminLoginForm } from "@/components/AdminLoginForm";

export const metadata = {
  title: "Admin Login — Priya Raagale",
};

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const admin = await getAdminUser();
  if (admin) {
    redirect("/admin");
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-maroon via-maroon to-maroon-dark px-5 py-12">
      <div className="w-full max-w-md bg-cream rounded-xl border border-gold shadow-2xl p-6 sm:p-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col items-center text-center gap-1 border-b border-outline-variant pb-gutter-md">
          <span className="font-telugu text-headline-md text-maroon">
            {EVENT_INFO.titleTelugu}
          </span>
          <span className="font-label text-[10px] tracking-[2.4px] uppercase text-on-surface-muted">
            Admin Portal
          </span>
          <h1 className="font-headline text-headline-md text-on-surface pt-2">
            Sign In
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Restricted to authorized organisers.
          </p>
        </div>

        <AdminLoginForm />

        <div className="text-center">
          <Link
            href="/"
            className="font-body text-body-md text-maroon hover:underline"
          >
            ← Back to Event Home
          </Link>
        </div>
      </div>
    </div>
  );
}
