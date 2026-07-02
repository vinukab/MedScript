import { useAuth } from "@/hooks/use-auth";
import { Outlet, Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "@/lib/api";

export function ProtectedRoutes() {
    const { token, isLoading } = useAuth();
    const location = useLocation();
    const [accountStatus, setAccountStatus] = useState<string | null>(null);
    const [isCheckingStatus, setIsCheckingStatus] = useState(true);

    useEffect(() => {
        const checkActivationStatus = async () => {
            if (!token || token === "initializing") {
                setIsCheckingStatus(false);
                return;
            }

            try {
                const response = await api.get('/payment/activation-status');
                setAccountStatus(response.data.account_status);
            } catch (error) {
                console.error('Failed to check activation status:', error);
                // If check fails, allow access (fail open)
                setAccountStatus('active');
            } finally {
                setIsCheckingStatus(false);
            }
        };

        checkActivationStatus();
    }, [token]);

    if (isLoading || isCheckingStatus) {
        // Show loading spinner while checking auth and activation status
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!token) {
        return <Navigate to="/auth?mode=login" />;
    }

    // Redirect to account activation if payment is pending
    if (accountStatus === 'pending_payment' && location.pathname !== '/account-activation') {
        return <Navigate to="/account-activation" />;
    }

    return <Outlet />;
}