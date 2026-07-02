import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "@/components/landing/navbar";
import Hero from "@/components/landing/hero";
import Features from "@/components/landing/features";
import HowItWorks from "@/components/landing/howItWorks";
import Footer from "@/components/landing/footer";

const Landing = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      // Small delay to allow the page to fully render before scrolling
      const timer = setTimeout(() => {
        const element = document.querySelector(location.hash);
        if (element) {
          const navbarHeight = 64;
          const offsetPosition =
            element.getBoundingClientRect().top + window.scrollY - navbarHeight;
          window.scrollTo({ top: offsetPosition, behavior: "smooth" });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-primary/5 to-background">
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <Footer />
    </div>
  );
};

export default Landing;
