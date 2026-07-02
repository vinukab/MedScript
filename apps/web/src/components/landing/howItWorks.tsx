import { UserPlus, FileEdit, Printer } from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    step: "01",
    title: "Register Your Profile",
    description:
      "Set up your doctor profile with your qualifications, registration number, and clinic details.",
  },
  {
    icon: FileEdit,
    step: "02",
    title: "Create Prescriptions",
    description:
      "Enter patient details, select medicines from the database, and set dosages with quick-select options.",
  },
  {
    icon: Printer,
    step: "03",
    title: "Print & Save",
    description:
      "Generate professional prescriptions ready for printing, and maintain a digital record for future reference.",
  },
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-16 md:py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Get Started in
            <br />
            <span className="text-primary">Three Simple Steps</span>
          </h2>
          <p className="text-muted-foreground text-base md:text-lg">
            Start creating professional prescriptions within minutes of signing
            up.
          </p>
        </div>

        {/* Steps */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12 max-w-6xl mx-auto">
          {steps.map((item, index) => (
            <div key={index} className="relative group">
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-3/4 w-3/5 h-0.5 bg-linear-to-r from-primary/30 to-transparent" />
              )}

              <div className="relative flex flex-col items-center text-center">
                <div className="relative mb-5 md:mb-7">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full bg-linear-to-br from-primary/10 to-primary/5 flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-lg group-hover:shadow-2xl group-hover:shadow-primary/20">
                    <item.icon className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-primary" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full bg-linear-to-br from-primary to-primary/80 flex items-center justify-center text-primary-foreground text-xs sm:text-sm md:text-base font-bold shadow-lg group-hover:scale-110 transition-transform duration-300">
                    {item.step}
                  </div>
                </div>

                <h3 className="text-lg sm:text-xl md:text-2xl font-semibold text-foreground mb-3 md:mb-4 group-hover:text-primary transition-colors duration-300">
                  {item.title}
                </h3>
                <p className="text-muted-foreground text-xs sm:text-sm md:text-base leading-relaxed max-w-xs px-4">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
