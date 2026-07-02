import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePayment } from '@/hooks/use-payment';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Stethoscope, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';

const PaymentSuccess = () => {
    const navigate = useNavigate();
    const { token } = useAuth();
    const { checkActivationStatus } = usePayment();
    const [isChecking, setIsChecking] = useState(true);
    const [isActivated, setIsActivated] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [attempts, setAttempts] = useState(0);
    const MAX_ATTEMPTS = 20; // Poll for up to 40 seconds (20 * 2s)

    useEffect(() => {
        if (!token) {
            navigate('/auth?mode=login');
            return;
        }

        const checkStatus = async () => {
            try {
                const status = await checkActivationStatus();

                if (status?.account_status === 'active') {
                    setIsActivated(true);
                    setIsChecking(false);

                    // Redirect to dashboard after 2 seconds
                    setTimeout(() => {
                        navigate('/dashboard');
                    }, 2000);
                } else if (attempts >= MAX_ATTEMPTS) {
                    setError('Payment verification is taking longer than expected. Please check your account status in a few minutes.');
                    setIsChecking(false);
                } else {
                    // Continue polling
                    setAttempts(prev => prev + 1);
                }
            } catch (err) {
                if (attempts >= MAX_ATTEMPTS) {
                    setError('Unable to verify payment status. Please contact support if your account is not activated.');
                    setIsChecking(false);
                } else {
                    setAttempts(prev => prev + 1);
                }
            }
        };

        // Initial check
        checkStatus();

        // Poll every 2 seconds
        const interval = setInterval(checkStatus, 2000);

        return () => clearInterval(interval);
    }, [token, attempts]);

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
                        {isChecking && !error && (
                            <>
                                <Loader2 className="w-16 h-16 text-primary mx-auto mb-4 animate-spin" />
                                <h1 className="text-2xl font-bold text-foreground mb-2">
                                    Verifying Payment
                                </h1>
                                <p className="text-muted-foreground">
                                    Please wait while we confirm your payment...
                                </p>
                            </>
                        )}

                        {isActivated && !error && (
                            <>
                                <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle2 className="w-10 h-10 text-green-500" />
                                </div>
                                <h1 className="text-2xl font-bold text-foreground mb-2">
                                    Payment Successful!
                                </h1>
                                <p className="text-muted-foreground mb-6">
                                    Your account has been activated. Redirecting to dashboard...
                                </p>
                            </>
                        )}

                        {error && (
                            <>
                                <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                                    <AlertCircle className="w-10 h-10 text-destructive" />
                                </div>
                                <h1 className="text-2xl font-bold text-foreground mb-2">
                                    Verification Delayed
                                </h1>
                                <p className="text-muted-foreground mb-6">
                                    {error}
                                </p>
                                <Button
                                    onClick={() => navigate('/dashboard')}
                                    variant="hero"
                                    className="w-full"
                                >
                                    Go to Dashboard
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentSuccess;
