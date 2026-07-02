import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, ArrowLeft, Stethoscope, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";

const ForgotPassword = () => {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await api.post("/auth/forgot-password", { email });

      setIsSubmitted(true);
      toast({
        title: "Reset link sent!",
        description: "Check your email for password reset instructions.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description:
          error?.response?.data?.error ||
          "Failed to send reset link. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-hero flex relative transition-all duration-500">
      {/* Form Section */}
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-8 md:py-12 relative">
        {/* Blurred edge effect */}
        <div className="hidden lg:block absolute top-0 right-0 bottom-0 w-16 bg-gradient-to-r from-transparent to-background/50 backdrop-blur-sm pointer-events-none z-10" />

        <div className="mx-auto w-full max-w-md transition-all duration-500 ease-in-out">
          {/* Top Bar with Logo and Back Button */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-primary flex items-center justify-center shadow-md">
                <Stethoscope className="w-5 h-5 md:w-6 md:h-6 text-primary-foreground" />
              </div>
              <span className="text-xl md:text-2xl font-bold text-foreground">
                MedScript
              </span>
            </div>

            <Link to="/auth?mode=login">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Back to login</span>
              </Button>
            </Link>
          </div>

          {/* Header Text */}
          <div className="mb-6 md:mb-8 text-center md:text-left">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
              {isSubmitted ? "Check Your Email" : "Forgot Password?"}
            </h1>
            <p className="text-sm md:text-base text-muted-foreground">
              {isSubmitted
                ? "We've sent a password reset link to your email address. Please check your inbox and spam folder."
                : "Enter your email address and we'll send you a link to reset your password."}
            </p>
          </div>

          {/* Form Area */}
          {!isSubmitted ? (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm md:text-base">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-muted-foreground" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="doctor@clinic.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9 md:pl-10 h-10 md:h-12 text-sm md:text-base"
                    required
                  />
                </div>
              </div>

              <div className="mt-1">
                <Button
                  type="submit"
                  variant="hero"
                  size="lg"
                  className="w-full text-sm sm:text-base md:text-lg h-10 sm:h-11 md:h-12"
                  disabled={isLoading}
                >
                  {isLoading ? "Sending..." : "Send Reset Link"}
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-center p-4 bg-primary/10 rounded-lg">
                <CheckCircle className="w-12 h-12 text-primary" />
              </div>

              <div className="space-y-2 text-center text-sm text-muted-foreground">
                <p>
                  Didn't receive the email?{" "}
                  <button
                    onClick={() => {
                      setIsSubmitted(false);
                      setEmail("");
                    }}
                    className="text-primary font-medium hover:underline"
                  >
                    Try again
                  </button>
                </p>
              </div>

              <Link to="/auth?mode=login">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full text-sm sm:text-base h-10 sm:h-11"
                >
                  Return to Login
                </Button>
              </Link>
            </div>
          )}

          {/* Additional Help */}
          {!isSubmitted && (
            <p className="text-center text-muted-foreground mt-4 text-sm">
              Remember your password?{" "}
              <Link
                to="/auth?mode=login"
                className="text-primary font-medium hover:underline"
              >
                Sign in
              </Link>
            </p>
          )}
        </div>
      </div>

      {/* Right Side Image */}
      <div
        className="hidden lg:block flex-1 relative overflow-hidden transition-all duration-500"
        style={{
          backgroundImage: "url(/female.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute top-0 left-0 bottom-0 w-20 bg-gradient-to-r from-background/60 to-transparent backdrop-blur-md z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/20 via-transparent to-primary/10" />
      </div>
    </div>
  );
};

export default ForgotPassword;
