import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Stethoscope, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

/** PayHere return URL after a successful payment. Activation itself is confirmed
 *  server-side by the notify webhook; here we just refresh and reassure. */
const PaymentSuccess = () => {
  const { refreshUser } = useAuth();
  const qc = useQueryClient();

  useEffect(() => {
    refreshUser();
    qc.invalidateQueries({ queryKey: ["subscription"] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center gradient-hero px-4">
      <div className="w-full max-w-md bg-background rounded-2xl shadow-lg p-8 border text-center">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold">MedScript</span>
        </div>
        <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-success" />
        <h1 className="text-xl font-bold mb-2">Payment received</h1>
        <p className="text-muted-foreground mb-6">
          Thank you. Your account is being activated — this usually takes a moment. If
          it isn't active yet, refresh your dashboard shortly.
        </p>
        <Link to="/dashboard">
          <Button variant="hero" size="lg" className="w-full">
            Go to dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default PaymentSuccess;
