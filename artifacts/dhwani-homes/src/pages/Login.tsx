import { useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useAuth } from "@workspace/replit-auth-web";
import logoUrl from "@assets/Image_(2)_1779002949729.jpeg";

export default function LoginPage() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      setLocation("/studio");
    }
  }, [isAuthenticated, isLoading, setLocation]);

  return (
    <div className="-mt-24 min-h-screen flex items-center justify-center px-6 py-24 relative overflow-hidden" data-testid="page-login">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-background" />
        <div className="absolute inset-0 opacity-40 [background:radial-gradient(circle_at_center,hsl(var(--primary)/0.12),transparent_60%)]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-lg text-center"
      >
        <img
          src={logoUrl}
          alt="Dhwani Homes"
          className="h-20 w-20 object-cover object-center border border-border mx-auto mb-10"
        />
        <p className="text-xs uppercase tracking-[0.4em] text-primary mb-6">Welcome</p>
        <h1 className="font-serif text-5xl md:text-6xl text-foreground mb-6 leading-tight">
          Step into the <em className="text-primary not-italic">studio.</em>
        </h1>
        <p className="font-serif italic text-lg text-muted-foreground mb-12 max-w-md mx-auto leading-relaxed">
          Sign in to save the rooms you've imagined and return to them whenever inspiration strikes.
        </p>

        <button
          onClick={login}
          className="w-full inline-flex items-center justify-center gap-3 border border-primary bg-primary text-primary-foreground px-8 py-5 text-xs uppercase tracking-[0.3em] hover:bg-transparent hover:text-primary transition-colors"
          data-testid="button-sign-in"
        >
          Sign in to your account
        </button>

        <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground mt-10">
          A private space for our clients
        </p>
      </motion.div>
    </div>
  );
}
