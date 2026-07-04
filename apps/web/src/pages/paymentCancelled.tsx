import { Link } from "react-router-dom";
import { Stethoscope, XCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

/** PayHere return URL when the user cancels the payment. */
const PaymentCancelled = () => (
  <div className="min-h-screen flex items-center justify-center gradient-hero px-4">
    <div className="w-full max-w-md bg-background rounded-2xl shadow-lg p-8 border text-center">
      <div className="flex items-center justify-center gap-2 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
          <Stethoscope className="w-5 h-5 text-primary-foreground" />
        </div>
        <span className="text-xl font-bold">MedScript</span>
      </div>
      <XCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
      <h1 className="text-xl font-bold mb-2">Payment cancelled</h1>
      <p className="text-muted-foreground mb-6">
        No charge was made. You can activate any time from your account.
      </p>
      <div className="space-y-2">
        <Link to="/account-activation">
          <Button variant="hero" size="lg" className="w-full">
            Try again
          </Button>
        </Link>
        <Link to="/dashboard">
          <Button variant="outline" size="lg" className="w-full">
            <ArrowLeft className="w-4 h-4" /> Back to dashboard
          </Button>
        </Link>
      </div>
    </div>
  </div>
);

export default PaymentCancelled;
