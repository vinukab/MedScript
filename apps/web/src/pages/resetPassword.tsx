import { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Lock,
  ArrowLeft,
  Stethoscope,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import { usePasswordStrength } from "@/hooks/use-password-strength";

const ResetPassword = () => {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(true);
  const [isValidToken, setIsValidToken] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const strength = usePasswordStrength(newPassword);
  const passwordsMatch = newPassword === confirmPassword;
  const canSubmit = strength.score >= 4 && passwordsMatch && newPassword.length > 0;

  useEffect(() => {
    verifyToken();
  }, [token]);

  const verifyToken = async () => {
    if (!token) {
      setIsVerifying(false);
      setIsValidToken(false);
      toast({
        title: "Invalid Link",
        description: "No reset token found in URL.",
        variant: "destructive",
      });
      return;
    }

    try {
      await api.get(`/auth/verify-reset-token/${token}`);
      setIsValidToken(true);
    } catch (error: any) {
      setIsValidToken(false);
      toast({
        title: "Invalid or Expired Token",
        description:
          error?.response?.data?.error || "This reset link is no longer valid.",
        variant: "destructive",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast({
        title: "Passwords don't match",
        description: "Please make sure both passwords are the same.",
        variant: "destructive",
      });
      return;
    }

    if (strength.score < 4) {
      toast({
        title: "Password too weak",
        description: "Please meet all the password requirements before submitting.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      await api.post("/auth/reset-password", {
        token,
        newPassword,
      });

      setIsSuccess(true);
      toast({
        title: "Password reset successful!",
        description: "You can now login with your new password.",
      });

      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate("/auth?mode=login");
      }, 3000);
    } catch (error: any) {
      toast({
        title: "Error",
        description:
          error?.response?.data?.error ||
          "Failed to reset password. Please try again.",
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
              {isSuccess ? "Password Reset Complete" : "Reset Your Password"}
            </h1>
            <p className="text-sm md:text-base text-muted-foreground">
              {isSuccess
                ? "Your password has been successfully reset. Redirecting to login..."
                : "Enter your new password below."}
            </p>
          </div>

          {/* Loading State */}
          {isVerifying && (
            <div className="flex flex-col items-center justify-center space-y-4 py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              <p className="text-muted-foreground">Verifying reset link...</p>
            </div>
          )}

          {/* Invalid Token State */}
          {!isVerifying && !isValidToken && (
            <div className="space-y-4">
              <div className="flex items-center justify-center p-4 bg-destructive/10 rounded-lg">
                <AlertCircle className="w-12 h-12 text-destructive" />
              </div>

              <div className="text-center space-y-2">
                <p className="text-muted-foreground">
                  This password reset link is invalid or has expired.
                </p>
                <p className="text-sm text-muted-foreground">
                  Please request a new password reset link.
                </p>
              </div>

              <Link to="/forgot-password">
                <Button
                  variant="hero"
                  size="lg"
                  className="w-full text-sm sm:text-base h-10 sm:h-11"
                >
                  Request New Link
                </Button>
              </Link>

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

          {/* Success State */}
          {!isVerifying && isSuccess && (
            <div className="space-y-4">
              <div className="flex items-center justify-center p-4 bg-primary/10 rounded-lg">
                <CheckCircle className="w-12 h-12 text-primary" />
              </div>

              <div className="text-center space-y-2">
                <p className="text-muted-foreground">
                  Your password has been successfully reset.
                </p>
                <p className="text-sm text-muted-foreground">
                  You will be redirected to the login page shortly.
                </p>
              </div>

              <Link to="/auth?mode=login">
                <Button
                  variant="hero"
                  size="lg"
                  className="w-full text-sm sm:text-base h-10 sm:h-11"
                >
                  Go to Login
                </Button>
              </Link>
            </div>
          )}

          {/* Reset Password Form */}
          {!isVerifying && isValidToken && !isSuccess && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="newPassword" className="text-sm md:text-base">
                  New Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-muted-foreground" />
                  <Input
                    id="newPassword"
                    name="newPassword"
                    type={showNewPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="pl-9 md:pl-10 pr-10 h-10 md:h-12 text-sm md:text-base"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Strength meter */}
                {newPassword.length > 0 && (
                  <div className="space-y-2 pt-1">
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
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-sm md:text-base">
                  Confirm Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`pl-9 md:pl-10 pr-10 h-10 md:h-12 text-sm md:text-base ${confirmPassword.length > 0 && !passwordsMatch ? "border-destructive" : ""
                      }`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmPassword.length > 0 && !passwordsMatch && (
                  <p className="text-xs text-destructive">Passwords do not match</p>
                )}
              </div>

              <div className="mt-1">
                <Button
                  type="submit"
                  variant="hero"
                  size="lg"
                  className="w-full text-sm sm:text-base md:text-lg h-10 sm:h-11 md:h-12"
                  disabled={isLoading || !canSubmit}
                >
                  {isLoading ? "Resetting..." : "Reset Password"}
                </Button>
              </div>
            </form>
          )}

          {/* Additional Help */}
          {!isVerifying && isValidToken && !isSuccess && (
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

export default ResetPassword;
