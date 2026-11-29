"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/features/auth/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SocialAuthButtons } from "@/components/shared/SocialAuthButtons";
import { Logo } from "@/components/shared/Logo";
import { setUsernameSchema } from "@prep-os/shared";
import { apiFetch } from "@/lib/api-client";
import { Check, X, Loader2 } from "lucide-react";

export default function RegisterPage() {
  const { register } = useAuth();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Debounced username check state & derived validation
  const cleanUsername = username.trim().toLowerCase();
  const clientValidation = useMemo(() => {
    if (!cleanUsername) return { status: "idle" as const, msg: "" };
    const parsed = setUsernameSchema.safeParse({ username: cleanUsername });
    if (!parsed.success) {
      return {
        status: "invalid" as const,
        msg: parsed.error.issues[0]?.message || "Invalid username",
      };
    }
    return null;
  }, [cleanUsername]);

  const [asyncStatus, setAsyncStatus] = useState<{
    status: "checking" | "available" | "taken" | "idle";
    msg: string;
  }>({ status: "idle", msg: "" });

  const usernameStatus = clientValidation
    ? clientValidation.status
    : asyncStatus.status;
  const usernameMsg = clientValidation ? clientValidation.msg : asyncStatus.msg;

  useEffect(() => {
    if (clientValidation !== null) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      if (cancelled) return;
      setAsyncStatus({ status: "checking", msg: "Checking availability..." });
      try {
        const res = await apiFetch<{ available: boolean; message: string }>(
          `/api/auth/check-username?username=${encodeURIComponent(cleanUsername)}`,
        );
        if (cancelled) return;
        if (res.available) {
          setAsyncStatus({
            status: "available",
            msg: `@${cleanUsername} is available!`,
          });
        } else {
          setAsyncStatus({
            status: "taken",
            msg: res.message || "Username already taken",
          });
        }
      } catch {
        if (!cancelled) {
          setAsyncStatus({ status: "idle", msg: "" });
        }
      }
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [cleanUsername, clientValidation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (usernameStatus === "taken" || usernameStatus === "invalid") {
      setError("Please choose a valid & available username.");
      return;
    }

    setLoading(true);

    try {
      await register({
        username: username.trim().toLowerCase(),
        email,
        password,
      });
    } catch (err: unknown) {
      setError((err as Error).message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background transition-colors duration-200">
      <div className="flex items-center justify-between p-6">
        <Logo href="/" size="md" />
      </div>
      <div className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6 rounded-2xl border border-border bg-card p-8 shadow-sm">
          <div className="space-y-3 text-center flex flex-col items-center">
            <Logo size="lg" />
            <h1 className="text-2xl font-black tracking-tight text-foreground">
              Create Account
            </h1>
            <p className="text-xs font-semibold text-muted-foreground">
              Join PrepOS to track your placement prep
            </p>
          </div>

          {error && (
            <div className="rounded-md bg-rose-500/10 p-3 text-sm text-rose-400 border border-rose-500/20">
              {error}
            </div>
          )}

          <SocialAuthButtons onError={(err) => setError(err)} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="register-username"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                Unique Username
              </label>
              <div className="relative">
                <Input
                  id="register-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  placeholder="alex_dev"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value.toLowerCase());
                    setAsyncStatus({ status: "idle", msg: "" });
                  }}
                  required
                  minLength={3}
                  maxLength={20}
                  className="bg-background text-foreground border-border rounded-xl pr-10"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {usernameStatus === "checking" && (
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  )}
                  {usernameStatus === "available" && (
                    <Check className="h-4 w-4 text-emerald-500" />
                  )}
                  {(usernameStatus === "taken" ||
                    usernameStatus === "invalid") && (
                    <X className="h-4 w-4 text-rose-500" />
                  )}
                </div>
              </div>
              {usernameMsg && (
                <p
                  className={`mt-1 text-[11px] font-bold ${
                    usernameStatus === "available"
                      ? "text-emerald-500"
                      : usernameStatus === "checking"
                        ? "text-muted-foreground"
                        : "text-rose-500"
                  }`}
                >
                  {usernameMsg}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                Email Address
              </label>
              <Input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-background text-foreground border-border rounded-xl"
              />
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                Password (min 6 chars)
              </label>
              <Input
                id="register-password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="bg-background text-foreground border-border rounded-xl"
              />
            </div>

            <Button
              type="submit"
              disabled={
                loading ||
                usernameStatus === "checking" ||
                usernameStatus === "taken" ||
                usernameStatus === "invalid"
              }
              className="w-full rounded-xl font-bold bg-sky-500 hover:bg-sky-400 text-white cursor-pointer shadow-sm shadow-sky-500/20"
            >
              {loading ? "Creating Account..." : "Register"}
            </Button>
          </form>

          <p className="text-center text-xs font-semibold text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-bold text-sky-500 hover:underline"
            >
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
