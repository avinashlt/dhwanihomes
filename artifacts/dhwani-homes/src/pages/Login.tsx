import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useAuth } from "@workspace/replit-auth-web";
import logoUrl from "@assets/Image_(2)_1779002949729.jpeg";

export default function LoginPage() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const [, setLocation] = useLocation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      setLocation("/studio");
    }
  }, [isAuthenticated, isLoading, setLocation]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError("Please enter both username and password.");
      return;
    }
    setSubmitting(true);
    try {
      await login(username.trim(), password);
      setLocation("/studio");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="-mt-24 min-h-screen flex items-center justify-center px-6 py-24 relative overflow-hidden"
      data-testid="page-login"
    >
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-background" />
        <div className="absolute inset-0 opacity-40 [background:radial-gradient(circle_at_center,hsl(var(--primary)/0.12),transparent_60%)]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md text-center"
      >
        <img
          src={logoUrl}
          alt="Dhwani Homes"
          className="h-20 w-20 object-cover object-center border border-border mx-auto mb-10"
        />
        <p className="text-xs uppercase tracking-[0.4em] text-primary mb-6">
          Welcome
        </p>
        <h1 className="font-serif text-5xl md:text-6xl text-foreground mb-6 leading-tight">
          Step into the <em className="text-primary not-italic">studio.</em>
        </h1>
        <p className="font-serif italic text-lg text-muted-foreground mb-10 max-w-md mx-auto leading-relaxed">
          Sign in to save the rooms you've imagined and return to them whenever inspiration strikes.
        </p>

        <form onSubmit={handleSubmit} className="text-left space-y-5">
          <div>
            <label
              htmlFor="username"
              className="block text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2"
            >
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-transparent border border-border focus:border-primary outline-none px-4 py-3 text-foreground tracking-wide"
              data-testid="input-username"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent border border-border focus:border-primary outline-none px-4 py-3 text-foreground tracking-wide"
              data-testid="input-password"
            />
          </div>

          {error ? (
            <p
              className="text-sm text-red-400 tracking-wide"
              data-testid="text-login-error"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-3 border border-primary bg-primary text-primary-foreground px-8 py-5 text-xs uppercase tracking-[0.3em] hover:bg-transparent hover:text-primary transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            data-testid="button-sign-in"
          >
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground mt-10">
          A private space for our clients
        </p>
      </motion.div>
    </div>
  );
}
