import { FileText, Pill, Printer, Clock, Shield, Users } from "lucide-react";
import { useIntersection } from "@/hooks/use-intersection";

const features = [
  {
    icon: FileText,
    title: "Digital Prescriptions",
    description:
      "Create professional prescriptions with all required medical details in a clean, standardized format.",
  },
  {
    icon: Pill,
    title: "Medicine Database",
    description:
      "Access a comprehensive database of medicines with dosages, frequencies, and common instructions.",
  },
  {
    icon: Printer,
    title: "Print Ready",
    description:
      "Generate print-ready prescriptions that meet Sri Lanka Medical Council standards.",
  },
  {
    icon: Clock,
    title: "Quick Entry",
    description:
      "Use preset frequencies and durations for faster prescription creation.",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    description:
      "All patient data is encrypted and stored securely following healthcare data protection standards.",
  },
  {
    icon: Users,
    title: "Patient History",
    description:
      "Track patient prescription history for better continuity of care and quick repeat prescriptions.",
  },
];

const Features = () => {
  const { ref, isVisible } = useIntersection({ threshold: 0.1 });

  return (
    <section id="features" className="py-16 md:py-20 bg-card">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Everything You Need to
            <br />
            <span className="text-primary">Manage Prescriptions</span>
          </h2>
          <p className="text-muted-foreground text-base md:text-lg">
            Designed specifically for healthcare professionals in Sri Lanka,
            with all the tools you need for efficient prescription management.
          </p>
        </div>

        {/* Features Grid */}
        <div ref={ref} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-3 md:px-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className={`group p-6 bg-background rounded-2xl border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-500 ${
                isVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-8"
              }`}
              style={{
                transitionDelay: isVisible ? `${index * 100}ms` : "0ms",
              }}
            >
              <div className="flex items-center gap-3 mb-3 md:mb-4">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="w-5 h-5 md:w-6 md:h-6 text-primary" />
                </div>
                <h3 className="text-base sm:text-lg md:text-xl font-semibold text-foreground group-hover:text-primary transition-colors duration-300">
                  {feature.title}
                </h3>
              </div>
              <p className="text-muted-foreground text-xs sm:text-sm md:text-base leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
