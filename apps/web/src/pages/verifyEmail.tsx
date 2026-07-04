import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle, Loader2, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";

type State = "verifying" | "success" | "error";

/** Lands from the verification email (FRONTEND_URL/verify-email?token=…). */
const VerifyEmail = () => {
  const [params] = useSearchParams();
  const token = params.get("token");
  const [state, setState] = useState<State>("verifying");
  const [message, setMessage] = useState("");
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;

    if (!token) {
      setState("error");
      setMessage("This verification link is missing its token.");
      return;
    }
    api
      .post("/auth/verify-email", { token })
      .then(() => setState("success"))
      .catch((err) => {
        setState("error");
        setMessage(err?.response?.data?.message || "This link is invalid or has expired.");
      });
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center gradient-hero px-4">
      <div className="w-full max-w-md text-center bg-background rounded-2xl shadow-lg p-8 border">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold">MedScript</span>
        </div>

        {state === "verifying" && (
          <>
            <Loader2 className="w-10 h-10 mx-auto mb-4 animate-spin text-primary" />
            <p className="text-muted-foreground">Verifying your email…</p>
          </>
        )}

        {state === "success" && (
          <>
            <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-success" />
            <h1 className="text-xl font-bold mb-2">Email verified</h1>
            <p className="text-muted-foreground mb-6">
              Your email address is confirmed. You're all set.
            </p>
            <Link to="/dashboard">
              <Button variant="hero" size="lg" className="w-full">
                Go to dashboard
              </Button>
            </Link>
          </>
        )}

        {state === "error" && (
          <>
            <XCircle className="w-12 h-12 mx-auto mb-4 text-destructive" />
            <h1 className="text-xl font-bold mb-2">Verification failed</h1>
            <p className="text-muted-foreground mb-6">{message}</p>
            <Link to="/dashboard">
              <Button variant="outline" size="lg" className="w-full">
                Continue to dashboard
              </Button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
