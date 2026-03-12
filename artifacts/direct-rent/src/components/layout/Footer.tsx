import { Home } from "lucide-react";
import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-secondary/30 mt-auto">
      <div className="container mx-auto px-4 py-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex flex-col gap-2">
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-primary text-primary-foreground p-1 rounded-md">
              <Home className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-lg text-foreground">
              DirectRent
            </span>
          </Link>
          <p className="text-sm text-muted-foreground max-w-xs">
            The safe, direct way to rent. Connect with verified landlords and find your perfect home without the middleman.
          </p>
        </div>
        
        <div className="flex gap-8 text-sm font-medium text-muted-foreground">
          <div className="flex flex-col gap-3">
            <h4 className="text-foreground font-semibold font-display">Platform</h4>
            <Link href="/properties" className="hover:text-primary transition-colors">Find a Home</Link>
            <Link href="/landlords" className="hover:text-primary transition-colors">Our Landlords</Link>
            <Link href="/register" className="hover:text-primary transition-colors">List a Property</Link>
          </div>
          <div className="flex flex-col gap-3">
            <h4 className="text-foreground font-semibold font-display">Support</h4>
            <Link href="#" className="hover:text-primary transition-colors">Help Center</Link>
            <Link href="#" className="hover:text-primary transition-colors">Safety Guidelines</Link>
            <Link href="#" className="hover:text-primary transition-colors">Contact Us</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-border/50 py-6 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} DirectRent. All rights reserved.</p>
      </div>
    </footer>
  );
}
