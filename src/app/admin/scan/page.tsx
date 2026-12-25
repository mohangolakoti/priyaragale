import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/auth";
import { AdminHeader } from "@/components/AdminHeader";
import { QrScanner } from "@/components/QrScanner";

export const metadata = {
  title: "QR Scanner — Priya Raagaalee",
};

export const dynamic = "force-dynamic";

export default async function AdminScanPage() {
  const admin = await getAdminUser();
  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <AdminHeader active="scan" subtitle="Check-in Scanner" />
      <QrScanner />
    </div>
  );
}
