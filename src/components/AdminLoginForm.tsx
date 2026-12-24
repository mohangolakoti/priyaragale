"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (signInErr) {
        setError(signInErr.message || "Invalid email or password.");
        setLoading(false);
        return;
      }

      // Verify membership in public.admins allowlist server-side
      const verifyRes = await fetch("/api/admin/verify", { cache: "no-store" });
      if (!verifyRes.ok) {
        const body = (await verifyRes.json().catch(() => ({}))) as { error?: string };
        setError(
          body.error || "This email is not authorized to access the admin portal."
        );
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Authentication failed. Check Supabase configuration."
      );
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
      <div className="flex flex-col gap-1">
        <label
          htmlFor="admin-email"
          className="font-body text-body-md font-semibold text-midnight/85"
        >
          Admin Email
        </label>
        <input
          id="admin-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@priyaraagale.in"
          className="w-full rounded border border-wine/25 bg-ivory-50 px-gutter-md py-2.5 font-body text-body-md text-midnight/85 focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="admin-password"
          className="font-body text-body-md font-semibold text-midnight/85"
        >
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full rounded border border-wine/25 bg-ivory-50 px-gutter-md py-2.5 font-body text-body-md text-midnight/85 focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 text-rose px-gutter-md py-2.5 text-body-md"
        >
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-rose text-ivory border border-rose px-gutter-xl py-3 font-label text-label-lg hover:bg-wine transition-colors shadow-md disabled:opacity-70"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
        ) : (
          <Lock className="w-4 h-4" aria-hidden="true" />
        )}
        {loading ? "Signing in..." : "Sign In to Admin"}
      </button>
    </form>
  );
}
