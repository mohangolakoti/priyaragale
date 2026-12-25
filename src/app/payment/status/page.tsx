import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PaymentStatusClient } from "@/components/PaymentStatusClient";

export const metadata = {
  title: "Payment Status — Priya Raagaalee",
};

export const dynamic = "force-dynamic";

export default async function PaymentStatusPage({
  searchParams,
}: {
  searchParams: Promise<{ order_id?: string }>;
}) {
  const params = await searchParams;
  const orderId = params.order_id ?? "";

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <Header />
      <main className="flex-1 py-section px-5 sm:px-gutter-lg">
        <PaymentStatusClient orderId={orderId} />
      </main>
      <Footer />
    </div>
  );
}
