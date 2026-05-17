import { Link } from "wouter";
import logoUrl from "@assets/Image_(2)_1779002949729.jpeg";

export function Footer() {
  return (
    <footer className="bg-background border-t border-white/5 pt-24 pb-12">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-24">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-4 group mb-8 inline-flex">
              <img 
                src={logoUrl} 
                alt="Dhwani Homes" 
                className="h-12 w-12 object-cover object-center border border-white/10"
              />
              <span className="font-serif text-2xl tracking-[0.2em] uppercase text-foreground">
                Dhwani
              </span>
            </Link>
            <p className="font-serif text-xl text-muted-foreground leading-relaxed max-w-md">
              Homes that speak for themselves. Heirloom-quality residential interiors for the sophisticated eye.
            </p>
          </div>
          
          <div>
            <h4 className="text-sm uppercase tracking-[0.2em] text-foreground mb-6">Explore</h4>
            <ul className="space-y-4">
              <li>
                <Link href="/projects" className="text-muted-foreground hover:text-primary transition-colors">
                  Portfolio
                </Link>
              </li>
              <li>
                <Link href="/studio" className="text-muted-foreground hover:text-primary transition-colors">
                  AI Design Studio
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm uppercase tracking-[0.2em] text-foreground mb-6">Connect</h4>
            <ul className="space-y-4">
              <li>
                <a href="mailto:contact@dhwanihomes.com" className="text-muted-foreground hover:text-primary transition-colors">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  Instagram
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-white/5 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Dhwani Homes. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}