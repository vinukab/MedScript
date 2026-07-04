import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Stethoscope, Clock, CheckCircle2, ArrowLeft, CreditCard, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { subscriptionApi, paymentApi } from "@/lib/apiClient";
import { usePayment } from "@/hooks/use-payment";

/** Trial/subscription state + PayHere activation (ADR-20). */
const AccountActivation = () => {
  const { data: sub } = useQuery({ queryKey: ["subscription", "status"], queryFn: subscriptionApi.status });
  const { data: fee } = useQuery({ queryKey: ["activation-fee"], queryFn: paymentApi.fee });
  const { startPayment, isLoading, error } = usePayment();

  const active = sub?.active;
  const trialing = sub?.accountStatus === "trialing";

  return (
    <div className="min-h-screen flex items-center justify-center gradient-hero px-4">
      <div className="w-full max-w-md bg-background rounded-2xl shadow-lg p-8 border text-center">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold">MedScript</span>
        </div>

        {active ? (
          <>
            <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-success" />
            <h1 className="text-xl font-bold mb-2">
              {trialing ? "You're on the free trial" : "Your account is active"}
            </h1>
            <p className="text-muted-foreground mb-6">
              {trialing && sub?.daysLeft != null
                ? `${sub.daysLeft} day${sub.daysLeft === 1 ? "" : "s"} remaining. You can activate any time to continue after the trial.`
                : "You have full access to all features."}
            </p>
            {trialing && (
              <Button variant="hero" size="lg" className="w-full mb-3" onClick={startPayment} disabled={isLoading}>
                <CreditCard className="w-4 h-4" />
                {isLoading ? "Redirecting…" : `Activate now${fee ? ` — ${fee.formatted}` : ""}`}
              </Button>
            )}
          </>
        ) : (
          <>
            <Clock className="w-12 h-12 mx-auto mb-4 text-amber-500" />
            <h1 className="text-xl font-bold mb-2">Your trial has ended</h1>
            <p className="text-muted-foreground mb-2">
              Your existing records remain accessible (read-only). Activate your account to resume prescribing.
            </p>
            {fee && <p className="text-sm font-medium mb-4">One-time activation fee: {fee.formatted}</p>}
            <Button variant="hero" size="lg" className="w-full mb-3" onClick={startPayment} disabled={isLoading}>
              <CreditCard className="w-4 h-4" />
              {isLoading ? "Redirecting…" : "Pay & activate"}
            </Button>
          </>
        )}

        {error && (
          <p className="flex items-start gap-2 text-sm text-destructive text-left mb-4">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {error}
          </p>
        )}

        <Link to="/dashboard">
          <Button variant="outline" size="lg" className="w-full">
            <ArrowLeft className="w-4 h-4" /> Back to dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default AccountActivation;
