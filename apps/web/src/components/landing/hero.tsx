const Hero = () => {
  return (
    <section className="relative min-h-screen pt-20 sm:pt-24 md:pt-28 pb-12 sm:pb-16 md:pb-20 overflow-hidden">
      {/* Background Image with Blur */}
      <div className="absolute inset-0 z-0">
        <div
          className="absolute inset-0 animate-fade-up"
          style={{
            backgroundImage: "url(/report.jpg)",
            backgroundSize: "100% 100%",
            backgroundPosition: "center 40%",
            filter: "blur(2px)",
          }}
        />
        <div
          className="hidden md:block absolute inset-0 bg-center animate-fade-up"
          style={{
            backgroundImage: "url(/spilled-yellow.jpg)",
            backgroundSize: "100% 100%",
            filter: "blur(0px)",
          }}
        />
        <div className="absolute inset-0 bg-linear-to-r from-background/40 via-background/30 to-background/20" />
      </div>
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-20 left-10 w-48 h-48 sm:w-72 sm:h-72 md:w-96 md:h-96 bg-primary/5 rounded-full blur-3xl animate-pulse-soft" />
        <div
          className="absolute bottom-20 right-10 w-56 h-56 sm:w-80 sm:h-80 md:w-md md:h-112 bg-primary/10 rounded-full blur-3xl animate-pulse-soft"
          style={{ animationDelay: "1.5s" }}
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 sm:w-160 sm:h-160 md:w-200 md:h-200 bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col justify-center text-left min-h-[calc(100vh-12rem)] py-12 sm:py-16">
          <div className="max-w-5xl">
            <h1
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-foreground leading-tight mb-4 sm:mb-6 md:mb-8 animate-fade-up drop-shadow-2xl"
              style={{ animationDelay: "0.1s" }}
            >
              Modern{" "}
              <span className="bg-linear-to-r from-primary via-primary/90 to-primary/70 bg-clip-text text-transparent">
                Prescription
              </span>
              <br />
              <span className="bg-linear-to-r from-primary via-primary/90 to-primary/70 bg-clip-text text-transparent">
                Management
              </span>{" "}
              for
              <br />
              Healthcare Professionals
            </h1>

            <p
              className="text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl text-foreground/80 max-w-3xl mb-8 sm:mb-10 md:mb-12 animate-fade-up drop-shadow-lg leading-relaxed"
              style={{ animationDelay: "0.2s" }}
            >
              Create, manage, and print professional prescriptions in seconds.
              Streamline your practice with our intuitive digital prescription
              platform.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
