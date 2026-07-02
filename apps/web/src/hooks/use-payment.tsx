import api from "@/lib/api";
import { useState } from "react";

interface ActivationFee {
    amount: string;
    currency: string;
    formatted: string;
}

interface PayHereCheckoutData {
    merchant_id: string;
    return_url: string;
    cancel_url: string;
    notify_url: string;
    order_id: string;
    items: string;
    currency: string;
    amount: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    country: string;
    hash: string;
}

interface PaymentInitiationResponse {
    checkout_url: string;
    checkout_data: PayHereCheckoutData;
}

interface ActivationStatus {
    account_status: 'pending_payment' | 'active' | 'suspended';
    payment_completed_at: string | null;
    transaction: {
        order_id: string;
        amount: string;
        currency: string;
        status: string;
        payment_method?: string;
        created_at: string;
        updated_at: string;
    } | null;
}

export function usePayment() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const getActivationFee = async (): Promise<ActivationFee | null> => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await api.get('/payment/activation-fee');
            return response.data;
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to fetch activation fee');
            return null;
        } finally {
            setIsLoading(false);
        }
    };

    const initiatePayment = async (): Promise<PaymentInitiationResponse | null> => {
        try {
            setIsLoading(true);
            setError(null);
            console.log('Calling POST /payment/activate-account');
            const response = await api.post('/payment/activate-account');
            console.log('Payment initiation successful:', response.data);
            return response.data;
        } catch (err: any) {
            console.error('Payment initiation error:', err);
            console.error('Error response:', err.response);
            setError(err.response?.data?.error || 'Failed to initiate payment');
            return null;
        } finally {
            setIsLoading(false);
        }
    };

    const checkActivationStatus = async (): Promise<ActivationStatus | null> => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await api.get('/payment/activation-status');
            return response.data;
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to check activation status');
            return null;
        } finally {
            setIsLoading(false);
        }
    };

    return {
        getActivationFee,
        initiatePayment,
        checkActivationStatus,
        isLoading,
        error
    };
}
