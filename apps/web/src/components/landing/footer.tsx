import { Link, useLocation, useNavigate } from "react-router-dom";
import { Stethoscope } from "lucide-react";

const Footer = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId: string
  ) => {
    e.preventDefault();
    if (location.pathname === "/") {
      // Already on landing page — smooth scroll
      const element = document.querySelector(targetId);
      if (element) {
        const navbarHeight = 64;
        const offsetPosition =
          element.getBoundingClientRect().top + window.scrollY - navbarHeight;
        window.scrollTo({ top: offsetPosition, behavior: "smooth" });
      }
    } else {
      // On another page — navigate to landing with hash so it can scroll on mount
      navigate(`/${targetId}`);
    }
  };

  return (
    <footer className="bg-foreground py-10">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-primary flex items-center justify-center">
                <Stethoscope className="w-4 h-4 md:w-5 md:h-5 text-primary-foreground" />
              </div>
              <span className="text-lg md:text-xl font-bold text-background">
                MedScript
              </span>
            </Link>
            <p className="text-muted-foreground/90 max-w-sm text-xs md:text-sm text-justify">
              The modern prescription management platform for healthcare
              professionals in Sri Lanka. Create, manage, and print professional
              prescriptions with ease.
            </p>
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-2 gap-4 md:contents">
            <div>
              <h4 className="text-sm md:text-base font-semibold text-background mb-3 md:mb-4">
                Quick Links
              </h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#features"
                    onClick={(e) => handleSectionLink(e, "#features")}
                    className="text-muted-foreground/90 hover:text-primary transition-colors text-sm"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#how-it-works"
                    onClick={(e) => handleSectionLink(e, "#how-it-works")}
                    className="text-muted-foreground/90 hover:text-primary transition-colors text-sm"
                  >
                    How It Works
                  </a>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="text-sm md:text-base font-semibold text-background mb-3 md:mb-4">
                Legal
              </h4>
              <ul className="space-y-2">
                <li>
                  <Link
                    to="/privacy-policy"
                    onClick={() => window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })}
                    className="text-muted-foreground/90 hover:text-primary transition-colors text-xs md:text-sm"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    to="/refund-policy"
                    onClick={() => window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })}
                    className="text-muted-foreground/90 hover:text-primary transition-colors text-xs md:text-sm"
                  >
                    Refund Policy
                  </Link>
                </li>
                <li>
                  <Link
                    to="/terms-and-conditions"
                    onClick={() => window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })}
                    className="text-muted-foreground/90 hover:text-primary transition-colors text-xs md:text-sm"
                  >
                    Terms & Conditions
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-muted-foreground/20">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-muted-foreground/60 text-sm">
              © {new Date().getFullYear()} MedScript. All rights reserved.
            </p>
            <p className="text-muted-foreground/60 text-sm">
              Made with ❤️ for Healthcare Professionals
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
