import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Stethoscope, XCircle, ArrowLeft } from 'lucide-react';

const PaymentCancelled = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="flex items-center justify-center gap-2 mb-8">
                    <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center shadow-md">
                        <Stethoscope className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <span className="text-2xl font-bold text-foreground">MedScript</span>
                </div>

                {/* Card */}
                <div className="bg-card rounded-2xl shadow-xl p-8 border border-border">
                    <div className="text-center">
                        <div className="w-16 h-16 rounded-full bg-orange-500/10 flex items-center justify-center mx-auto mb-4">
                            <XCircle className="w-10 h-10 text-orange-500" />
                        </div>
                        <h1 className="text-2xl font-bold text-foreground mb-2">
                            Payment Cancelled
                        </h1>
                        <p className="text-muted-foreground mb-6">
                            Your payment was cancelled. You need to complete the payment to activate your account and access MedScript.
                        </p>

                        <div className="space-y-3">
                            <Button
                                onClick={() => navigate('/account-activation')}
                                variant="hero"
                                className="w-full"
                            >
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Try Again
                            </Button>

                            <Button
                                onClick={() => navigate('/auth?mode=login')}
                                variant="outline"
                                className="w-full"
                            >
                                Back to Login
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentCancelled;
