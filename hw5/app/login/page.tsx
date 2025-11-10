"use client";

import { useState } from "react";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  const [userId, setUserId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUserIdLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/user-id-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userId.trim().replace(/^@/, ""),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Unable to login with this userID.");
        return;
      }

      // Dynamically import signIn to avoid build-time issues
      const { signIn } = await import("next-auth/react");
      await signIn(data.provider, { callbackUrl: "/" });
    } catch (err) {
      setError("Something went wrong, please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      // Dynamically import signIn to avoid build-time issues
      const { signIn } = await import("next-auth/react");
      await signIn("google", { callbackUrl: "/setup" });
    } catch (err) {
      console.error("Sign in error:", err);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <div className="w-full max-w-md px-6 py-8 rounded-3xl bg-neutral-950/90 border border-neutral-800 shadow-xl">
        {/* Logo / Title */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-full bg-sky-500 flex items-center justify-center text-black font-black">
            X
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Log in to X-Clone
          </h1>
        </div>

        {/*  */}
        <form onSubmit={handleUserIdLogin} className="space-y-3 mb-5">
          <label className="text-sm text-neutral-400">
            Sign in with your <span className="text-white">userID</span>
          </label>
          <input
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="@yourid"
            className="w-full px-4 py-3 rounded-full bg-black/80 border border-neutral-700
                       focus:outline-none focus:border-sky-500 text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-white text-black font-semibold
                       hover:bg-neutral-200 transition disabled:opacity-50 text-sm"
          >
            {loading ? "Checking..." : "Log in"}
          </button>
          {error && (
            <p className="text-xs text-red-400 mt-1 px-2">{error}</p>
          )}
        </form>

        {/* */}
        <div className="flex items-center gap-3 mb-4 text-neutral-500 text-xs">
          <div className="flex-1 h-px bg-neutral-800" />
          <span>or</span>
          <div className="flex-1 h-px bg-neutral-800" />
        </div>

        {/* Google登入 */}
        <button
          onClick={handleGoogleSignIn}
          className="w-full py-3 rounded-full bg-sky-500/90 hover:bg-sky-400
                     text-black font-semibold text-sm flex items-center justify-center gap-2"
        >
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white text-xs font-bold">
            G
          </span>
          <span>Continue with Google</span>
        </button>
      </div>
    </div>
  );
}
