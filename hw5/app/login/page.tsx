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

  const handleGitHubSignIn = async () => {
    try {
      // Dynamically import signIn to avoid build-time issues
      const { signIn } = await import("next-auth/react");
      await signIn("github", { callbackUrl: "/setup" });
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
                     text-black font-semibold text-sm flex items-center justify-center gap-2 mb-3"
        >
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white text-xs font-bold">
            G
          </span>
          <span>Continue with Google</span>
        </button>

        {/* GitHub登入 */}
        <button
          onClick={handleGitHubSignIn}
          className="w-full py-3 rounded-full bg-neutral-800 hover:bg-neutral-700
                     text-white font-semibold text-sm flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path fillRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z" clipRule="evenodd" />
          </svg>
          <span>Continue with GitHub</span>
        </button>
      </div>
    </div>
  );
}
