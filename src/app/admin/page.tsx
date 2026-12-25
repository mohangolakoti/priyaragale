import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/auth";
import { AdminHeader } from "@/components/AdminHeader";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata = {
  title: "Admin Dashboard — Priya Raagaalee",
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getAdminUser();
  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <AdminHeader active="dashboard" subtitle="Admin Portal" />
      <AdminDashboard />
    </div>
  );
}
