import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, Stethoscope } from "lucide-react";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border/50 shadow-sm"
      ref={menuRef}
    >
      <div className="container mx-auto px-2 sm:px-6 ">
        <div className="flex items-center justify-between h-14 sm:h-16 md:h-18">
          <Link
            to="/"
            onClick={handleLogoClick}
            className="flex items-center gap-2 group"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-xl bg-gradient-primary flex items-center justify-center shadow-md group-hover:shadow-lg group-hover:scale-105 transition-all duration-300">
              <Stethoscope className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-primary-foreground" />
            </div>
            <span className="text-lg sm:text-xl md:text-2xl font-bold from-foreground to-foreground/70 bg-clip-text text-transparent">
              MedScript
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-2 md:gap-3">
            <Link to="/auth">
              <Button
                variant="ghost"
                className="hover:bg-primary/10 transition-all duration-300 text-sm md:text-base"
              >
                Sign In
              </Button>
            </Link>
            <Link to="/auth?mode=signup">
              <Button
                variant="default"
                className="shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 text-sm md:text-base"
              >
                Get Started
              </Button>
            </Link>
          </div>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 text-foreground hover:bg-primary/10 rounded-lg transition-all duration-300"
          >
            {isOpen ? (
              <X className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-800 rotate-0 hover:rotate-90" />
            ) : (
              <Menu className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-800" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="py-4 border-t border-border/50 backdrop-blur-xl">
            <div className="flex flex-col gap-4">
              <a
                href="#features"
                className="text-muted-foreground hover:text-foreground transition-all duration-300 px-2 py-2 rounded-lg hover:bg-primary/5 hover:translate-x-1 active:scale-95 text-sm sm:text-base"
                onClick={() => setIsOpen(false)}
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className="text-muted-foreground hover:text-foreground transition-all duration-300 px-2 py-2 rounded-lg hover:bg-primary/5 hover:translate-x-1 active:scale-95 text-sm sm:text-base"
                onClick={() => setIsOpen(false)}
              >
                How It Works
              </a>
              <div className="flex flex-col gap-2 pt-4 border-t border-border">
                <Link to="/auth" onClick={() => setIsOpen(false)}>
                  <Button
                    variant="outline"
                    className="w-full transition-all duration-300 hover:scale-[1.02] active:scale-95 text-sm sm:text-base"
                  >
                    Sign In
                  </Button>
                </Link>
                <Link to="/auth?mode=signup" onClick={() => setIsOpen(false)}>
                  <Button className="w-full transition-all duration-300 hover:scale-[1.02] active:scale-95 text-sm sm:text-base">
                    Get Started
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
