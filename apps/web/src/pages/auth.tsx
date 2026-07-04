import { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Stethoscope,
  Mail,
  Lock,
  User,
  ArrowLeft,
  Eye,
  EyeOff,
  Phone,
  Building,
  MapPin,
  GraduationCap,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { usePasswordStrength } from "@/hooks/use-password-strength";

const Auth = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLogin, setIsLogin] = useState(searchParams.get("mode") !== "signup");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
    medical_reg_no: "",
    qualification: "",
    phone_number: "",
    clinic_name: "",
    clinic_address: "",
  });

  const strength = usePasswordStrength(formData.password);
  const passwordOk = isLogin || strength.score >= 4;

  useEffect(() => {
    setIsLogin(searchParams.get("mode") !== "signup");
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (isLogin) {
      try {
        await auth.login(formData.email, formData.password);
        toast({
          title: "Welcome back!",
          description: "You have successfully logged in.",
        });
        navigate("/dashboard");
      } catch (error: any) {
        const errorMessage = error?.response?.data?.message || "Invalid email or password. Please try again.";
        toast({
          title: "Login failed",
          description: errorMessage,
        });
      }
    } else {
      try {
        await auth.signup(formData);
        toast({
          title: "Welcome to MedScript!",
          description:
            "Your 7-day free trial has started. Check your email to verify your address.",
        });
        navigate("/dashboard");
      } catch (error: any) {
        const errorMessage = error?.response?.data?.message || "There was an issue creating your account. Please try again.";
        toast({
          title: "Error creating account",
          description: errorMessage,
        });
      }
    }

    setIsLoading(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <div className="min-h-screen gradient-hero flex relative transition-all duration-500">
      {/* Form Section - Adapts layout based on Login vs Signup */}
      <div
        className={`flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-8 md:py-12 relative ${!isLogin ? "w-full" : ""
          }`}
      >
        {/* Blurred edge effect (Only show in Login or on edges of wide form) */}
        {isLogin && (
          <div className="hidden lg:block absolute top-0 right-0 bottom-0 w-16 bg-gradient-to-r from-transparent to-background/50 backdrop-blur-sm pointer-events-none z-10" />
        )}

        <div
          className={`mx-auto w-full transition-all duration-500 ease-in-out ${isLogin ? "max-w-md" : "max-w-5xl"
            }`}
        >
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

            <Link to="/">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Back to home</span>
              </Button>
            </Link>
          </div>

          {/* Header Text */}
          <div className="mb-6 md:mb-8 text-center md:text-left">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
              {isLogin ? "Welcome back" : "Create your account"}
            </h1>
            <p className="text-sm md:text-base text-muted-foreground">
              {isLogin
                ? "Sign in to access your prescription dashboard"
                : "Register to start creating digital prescriptions"}
            </p>
          </div>

          {/* Form Area */}
          <form
            onSubmit={handleSubmit}
            className={
              !isLogin
                ? "grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4"
                : "space-y-3"
            }
          >
            {!isLogin && (
              <>
                <div className="space-y-1">
                  <Label
                    htmlFor="name_and_qualification"
                    className="text-sm md:text-base"
                  >
                    Full Name
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-muted-foreground" />
                    <Input
                      id="name"
                      name="name"
                      placeholder="Dr. A. Perera"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="pl-9 md:pl-10 h-10 md:h-12 text-sm md:text-base"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm md:text-base">
                    Phone Number
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-muted-foreground" />
                    <Input
                      id="phone_number"
                      name="phone_number"
                      placeholder="+94 71 234 5678"
                      value={formData.phone_number}
                      onChange={handleInputChange}
                      className="pl-9 md:pl-10 h-10 md:h-12 text-sm md:text-base"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="medical_reg_no"
                    className="text-xs sm:text-sm md:text-base"
                  >
                    SLMC Reg No.
                  </Label>
                  <div className="relative">
                    <Stethoscope className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-muted-foreground" />
                    <Input
                      id="medical_reg_no"
                      name="medical_reg_no"
                      placeholder="12345"
                      value={formData.medical_reg_no}
                      onChange={handleInputChange}
                      className="pl-9 md:pl-10 h-10 md:h-12 text-sm md:text-base"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="qualification"
                    className="text-xs sm:text-sm md:text-base"
                  >
                    Qualification
                  </Label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-muted-foreground" />
                    <Input
                      id="qualification"
                      name="qualification"
                      placeholder="MBBS, MD"
                      value={formData.qualification}
                      onChange={handleInputChange}
                      className="pl-9 md:pl-10 h-10 md:h-12 text-sm md:text-base"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clinic" className="text-sm md:text-base">
                    Clinic Name
                  </Label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-muted-foreground" />
                    <Input
                      id="clinic_name"
                      name="clinic_name"
                      placeholder="City Hospital"
                      value={formData.clinic_name}
                      onChange={handleInputChange}
                      className="pl-9 md:pl-10 h-10 md:h-12 text-sm md:text-base"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="clinic_address"
                    className="text-sm md:text-base"
                  >
                    Clinic Address
                  </Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-muted-foreground" />
                    <Input
                      id="clinic_address"
                      name="clinic_address"
                      placeholder="123 Main Street, Colombo"
                      value={formData.clinic_address}
                      onChange={handleInputChange}
                      className="pl-9 md:pl-10 h-10 md:h-12 text-sm md:text-base"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {/* Email and Password - Shared fields */}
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
                  value={formData.email}
                  onChange={handleInputChange}
                  className="pl-9 md:pl-10 h-10 md:h-12 text-sm md:text-base"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm md:text-base">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-muted-foreground" />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="pl-9 md:pl-10 pr-10 h-10 md:h-12 text-sm md:text-base"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 md:w-5 md:h-5" />
                  ) : (
                    <Eye className="w-4 h-4 md:w-5 md:h-5" />
                  )}
                </button>
              </div>
              {/* Password strength meter — signup only */}
              {!isLogin && formData.password.length > 0 && (
                <div className="space-y-2 pt-1">
                  {/* Segmented bar */}
                  <div className="flex gap-1">
                    {[0, 1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i < strength.score ? strength.color : "bg-muted"
                          }`}
                      />
                    ))}
                  </div>
                  <p className={`text-xs font-medium ${strength.score <= 1 ? "text-destructive" :
                    strength.score === 2 ? "text-yellow-500" :
                      strength.score === 3 ? "text-blue-500" : "text-success"
                    }`}>
                    {strength.label}
                  </p>
                  {/* Rule checklist */}
                  <ul className="grid grid-cols-1 gap-0.5">
                    {strength.rules.map((rule) => (
                      <li key={rule.label} className="flex items-center gap-1.5 text-xs">
                        {rule.met
                          ? <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />
                          : <XCircle className="w-3.5 h-3.5 text-muted-foreground shrink-0" />}
                        <span className={rule.met ? "text-foreground" : "text-muted-foreground"}>
                          {rule.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {isLogin && (
                <div className="flex justify-end">
                  <Link to="/forgot-password" className="text-xs sm:text-sm text-primary hover:underline">
                    Forgot password?
                  </Link>
                </div>
              )}
            </div>

            {/* Submit Button - Spans full width on signup */}
            <div className={!isLogin ? "md:col-span-2 pt-3" : "mt-1"}>
              <Button
                type="submit"
                variant="hero"
                size="lg"
                className="w-full text-sm sm:text-base md:text-lg h-10 sm:h-11 md:h-12"
                disabled={isLoading || !passwordOk}
              >
                {isLoading
                  ? "Please wait..."
                  : isLogin
                    ? "Sign In"
                    : "Create Account"}
              </Button>
            </div>
          </form>

          <p className="text-center text-muted-foreground mt-4 text-sm">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-primary font-medium hover:underline"
            >
              {isLogin ? "Sign up" : "Sign in"}
            </button>
          </p>
        </div>
      </div>

      {/* Right Side Image - Only visible when isLogin is TRUE */}
      {isLogin && (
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
      )}
    </div>
  );
};

export default Auth;
