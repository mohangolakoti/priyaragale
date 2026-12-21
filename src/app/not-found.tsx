import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />
      <main className="flex-1 flex flex-col items-center justify-center px-5 py-20 text-center gap-4">
        <span className="font-label text-label-sm text-maroon uppercase tracking-widest">
          404 • Not Found
        </span>
        <h1 className="font-headline text-headline-lg text-on-surface">
          We couldn&apos;t find that page
        </h1>
        <p className="font-body text-body-lg text-on-surface-muted max-w-md">
          The ticket or page you are looking for doesn&apos;t exist or may have moved.
        </p>
        <Link
          href="/"
          className="mt-2 rounded-full bg-gold text-on-secondary border border-gold-light px-8 py-3 font-label text-label-lg hover:bg-gold-light transition-colors"
        >
          Back to Home
        </Link>
      </main>
      <Footer />
    </div>
  );
}
