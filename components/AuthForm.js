"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { values } from "./useLoad";

export default function AuthForm({ signup }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending || !session) return;
    const next = !signup ? new URLSearchParams(location.search).get("next") : null;
    const target = next ? new URL(next, location.origin) : null;
    router.replace(target?.origin === location.origin ? `${target.pathname}${target.search}${target.hash}` : "/dashboard");
  }, [router, session, isPending, signup]);

  async function submit(e) {
    e.preventDefault();
    const v = values(e);
    setError("");

    if (signup && !/(?=.*[a-z])(?=.*[A-Z]).{6,}/.test(v.password)) {
      const message = "Use at least 6 characters, including uppercase and lowercase letters.";
      setError(message);
      toast.error(message);
      return;
    }

    setBusy(true);
    try {
      const result = await (signup ? authClient.signUp.email(v) : authClient.signIn.email(v));
      if (result.error) {
        setError(result.error.message);
        toast.error(result.error.message);
        return;
      }

      const next = new URLSearchParams(location.search).get("next");
      const target = next ? new URL(next, location.origin) : null;
      toast.success(signup ? "Your FixMate account is ready." : "You’re signed in.");
      router.replace(!signup && target?.origin === location.origin ? `${target.pathname}${target.search}${target.hash}` : "/dashboard");
    } catch (err) {
      const message = err.message || "We couldn't complete your request. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="container auth-page">
      <div className="auth-art">
        <a className="brand" href="/"><span className="brand-mark" aria-hidden="true">F</span><span>FixMate</span></a>
        <h2>{signup ? "A better way to keep life working." : "Welcome back to a better repair."}</h2>
        <p>{signup ? "Join a community that makes finding trusted repair professionals simple." : "Pick up where you left off and keep your repairs moving."}</p>
      </div>
      <div className="auth-panel">
        <span className="eyebrow">{signup ? "Start with FixMate" : "Your repairs, all in one place"}</span>
        <h1>{signup ? "Create your account" : "Welcome back"}</h1>
        <p>{signup ? "A few details and you're ready to find your fix." : "Sign in to manage your repair requests."}</p>
        <form className="auth-form" onSubmit={submit}>
          {signup && (
            <>
              <div className="field"><label htmlFor="signup-name">Full name</label><input autoComplete="name" id="signup-name" name="name" placeholder="Your name" minLength={2} maxLength={100} required /></div>
              <div className="field"><span className="field-label">I want to…</span>
                <div className="role-options">
                  <label className="role-option"><input defaultChecked name="role" type="radio" value="customer" />Find a repair</label>
                  <label className="role-option"><input name="role" type="radio" value="technician" />Offer my skills</label>
                </div>
              </div>
            </>
          )}
          <div className="field"><label htmlFor="auth-email">Email address</label><input autoComplete="email" id="auth-email" name="email" placeholder="you@example.com" type="email" required /></div>
          <div className="field"><label htmlFor="auth-password">Password</label><input autoComplete={signup ? "new-password" : "current-password"} id="auth-password" name="password" placeholder={signup ? "At least 6 characters" : "Your password"} type="password" minLength={6} required />{signup && <small style={{ color: "var(--muted)", fontSize: 11 }}>Use uppercase and lowercase letters.</small>}</div>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="button" disabled={busy} type="submit">{busy ? "Please wait…" : signup ? "Create account" : "Sign in"} {!busy && <span aria-hidden="true">→</span>}</button>
        </form>
        <p className="auth-footer">{signup ? "Already have an account?" : "New to FixMate?"} <a href={signup ? "/sign-in" : "/sign-up"}>{signup ? "Sign in" : "Create an account"}</a></p>
      </div>
    </section>
  );
}
