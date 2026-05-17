import React from "react";
import { Link } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { Menu, X } from "lucide-react";
import logoUrl from "@assets/Image_(2)_1779002949729.jpeg";

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [isOpen, setIsOpen] = React.useState(false);

  const navLinks = [
    { href: "/projects", label: "Portfolio" },
    { href: "/studio", label: "AI Studio" },
    { href: "/my-designs", label: "My Designs", auth: true },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md border-b border-white/5">
      <div className="container mx-auto px-6 h-24 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-4 group">
          <img 
            src={logoUrl} 
            alt="Dhwani Homes" 
            className="h-12 w-12 object-cover object-center border border-white/10"
          />
          <span className="font-serif text-xl tracking-[0.2em] uppercase text-foreground group-hover:text-primary transition-colors">
            Dhwani
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-10">
          {navLinks.map((link) => {
            if (link.auth && !isAuthenticated) return null;
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className="text-sm uppercase tracking-[0.15em] text-muted-foreground hover:text-primary transition-colors"
              >
                {link.label}
              </Link>
            );
          })}
          
          <div className="h-4 w-px bg-white/10" />

          {isAuthenticated ? (
            <div className="flex items-center gap-6">
              <span className="text-sm text-muted-foreground font-serif italic">
                {user?.firstName || user?.email}
              </span>
              <button 
                onClick={() => { void logout(); }}
                className="text-sm uppercase tracking-[0.15em] text-foreground hover:text-primary transition-colors"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <Link 
              href="/login"
              className="text-sm uppercase tracking-[0.15em] text-foreground hover:text-primary transition-colors"
            >
              Sign In
            </Link>
          )}
        </nav>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden text-foreground p-2"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-background border-b border-white/5 p-6 flex flex-col gap-6">
          {navLinks.map((link) => {
            if (link.auth && !isAuthenticated) return null;
            return (
              <Link 
                key={link.href} 
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="text-lg uppercase tracking-[0.15em] text-muted-foreground hover:text-primary transition-colors"
              >
                {link.label}
              </Link>
            );
          })}
          
          <div className="h-px w-full bg-white/10 my-2" />

          {isAuthenticated ? (
            <button 
              onClick={() => {
                void logout();
                setIsOpen(false);
              }}
              className="text-lg text-left uppercase tracking-[0.15em] text-foreground hover:text-primary transition-colors"
            >
              Sign Out
            </button>
          ) : (
            <Link 
              href="/login"
              onClick={() => setIsOpen(false)}
              className="text-lg uppercase tracking-[0.15em] text-foreground hover:text-primary transition-colors"
            >
              Sign In
            </Link>
          )}
        </div>
      )}
    </header>
  );
}