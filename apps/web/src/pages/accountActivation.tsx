import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePayment } from '@/hooks/use-payment';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Stethoscope, CreditCard, Loader2, AlertCircle } from 'lucide-react';

const AccountActivation = () => {
    const navigate = useNavigate();
    const { token } = useAuth();
    const { getActivationFee, initiatePayment, isLoading, error } = usePayment();
    const [fee, setFee] = useState<{ amount: string; currency: string; formatted: string } | null>(null);
    const [paymentData, setPaymentData] = useState<any>(null);
    const formRef = useRef<HTMLFormElement>(null);
    const [hasSubmitted, setHasSubmitted] = useState(false);

    useEffect(() => {
        console.log('AccountActivation - Current token:', token ? 'Token exists' : 'No token');

        if (!token || token === 'initializing') {
            console.log('No valid token, redirecting to login');
            navigate('/auth?mode=login');
            return;
        }

        const fetchFee = async () => {
            const feeData = await getActivationFee();
            if (feeData) {
                setFee(feeData);
            }
        };

        fetchFee();
    }, [token]);

    const handleInitiatePayment = async () => {
        console.log('Initiating payment, token:', token ? 'exists' : 'missing');
        const data = await initiatePayment();
        if (data) {
            setPaymentData(data);
        } else {
            console.error('Payment initiation failed:', error);
        }
    };

    // Auto-submit form when payment data is available
    useEffect(() => {
        if (paymentData && formRef.current && !hasSubmitted) {
            setHasSubmitted(true);
            formRef.current.submit();
        }
    }, [paymentData, hasSubmitted]);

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
                    <div className="text-center mb-6">
                        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                            <CreditCard className="w-8 h-8 text-primary" />
                        </div>
                        <h1 className="text-2xl font-bold text-foreground mb-2">
                            Account Activation
                        </h1>
                        <p className="text-muted-foreground">
                            Complete your payment to activate your account and start using MedScript
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                            <div>
                                <p className="text-sm font-medium text-destructive">Payment Error</p>
                                <p className="text-sm text-destructive/80 mt-1">{error}</p>
                            </div>
                        </div>
                    )}

                    {fee && (
                        <div className="mb-6 p-6 bg-primary/5 rounded-xl border border-primary/20">
                            <div className="text-center">
                                <p className="text-sm text-muted-foreground mb-1">Activation Fee</p>
                                <p className="text-4xl font-bold text-primary">{fee.formatted}</p>
                                <p className="text-xs text-muted-foreground mt-2">One-time payment</p>
                            </div>
                        </div>
                    )}

                    <div className="space-y-4">
                        {!paymentData ? (
                            <Button
                                onClick={handleInitiatePayment}
                                disabled={isLoading || !fee}
                                className="w-full h-12 text-base"
                                variant="hero"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <CreditCard className="w-5 h-5 mr-2" />
                                        Proceed to Payment
                                    </>
                                )}
                            </Button>
                        ) : (
                            <div className="text-center py-4">
                                <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
                                <p className="text-sm text-muted-foreground">
                                    Redirecting to PayHere...
                                </p>
                            </div>
                        )}

                        <div className="text-center">
                            <p className="text-xs text-muted-foreground">
                                Secure payment powered by PayHere
                            </p>
                        </div>
                    </div>
                </div>

                {/* Hidden PayHere Form */}
                {paymentData && (
                    <form
                        ref={formRef}
                        method="post"
                        action={paymentData.checkout_url}
                        style={{ display: 'none' }}
                    >
                        <input type="hidden" name="merchant_id" value={paymentData.checkout_data.merchant_id} />
                        <input type="hidden" name="return_url" value={paymentData.checkout_data.return_url} />
                        <input type="hidden" name="cancel_url" value={paymentData.checkout_data.cancel_url} />
                        <input type="hidden" name="notify_url" value={paymentData.checkout_data.notify_url} />
                        <input type="hidden" name="order_id" value={paymentData.checkout_data.order_id} />
                        <input type="hidden" name="items" value={paymentData.checkout_data.items} />
                        <input type="hidden" name="currency" value={paymentData.checkout_data.currency} />
                        <input type="hidden" name="amount" value={paymentData.checkout_data.amount} />
                        <input type="hidden" name="first_name" value={paymentData.checkout_data.first_name} />
                        <input type="hidden" name="last_name" value={paymentData.checkout_data.last_name} />
                        <input type="hidden" name="email" value={paymentData.checkout_data.email} />
                        <input type="hidden" name="phone" value={paymentData.checkout_data.phone} />
                        <input type="hidden" name="address" value={paymentData.checkout_data.address} />
                        <input type="hidden" name="city" value={paymentData.checkout_data.city} />
                        <input type="hidden" name="country" value={paymentData.checkout_data.country} />
                        <input type="hidden" name="hash" value={paymentData.checkout_data.hash} />
                    </form>
                )}
            </div>
        </div>
    );
};

export default AccountActivation;
