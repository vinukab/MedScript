import { useState } from "react";
import { paymentApi } from "@/lib/apiClient";

/** Build a hidden form and POST the browser to PayHere's checkout (full redirect). */
function submitToPayHere(checkoutUrl: string, fields: Record<string, string>) {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = checkoutUrl;
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
}

export function usePayment() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Create an order server-side, then redirect to the PayHere gateway. */
  const startPayment = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { checkout_url, checkout_data } = await paymentApi.activateAccount();
      submitToPayHere(checkout_url, checkout_data);
      // The browser now navigates away to PayHere.
    } catch (err: any) {
      setError(
        err?.response?.status === 503
          ? "Online payment isn't set up yet. Please contact hello@medscript.lk to activate."
          : err?.response?.data?.message || "Could not start the payment.",
      );
      setIsLoading(false);
    }
  };

  return { startPayment, isLoading, error };
}
