import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { AlertTriangle, Clock } from "lucide-react";
import { subscriptionApi } from "@/lib/apiClient";

/** Trial/subscription state (ADR-20): countdown while trialing, read-only warning once lapsed. */
export function TrialBanner() {
  const { data } = useQuery({
    queryKey: ["subscription", "status"],
    queryFn: subscriptionApi.status,
  });

  if (!data || data.accountStatus === "active") return null;

  if (data.accountStatus === "suspended") {
    return (
      <Banner tone="error" icon={<AlertTriangle className="w-4 h-4" />}>
        Your account is suspended. Please contact support.
      </Banner>
    );
  }

  if (data.needsPayment) {
    return (
      <Banner tone="error" icon={<AlertTriangle className="w-4 h-4" />}>
        Your free trial has ended — existing records are read-only.{" "}
        <Link to="/account-activation" className="font-semibold underline">
          Activate your account
        </Link>{" "}
        to resume prescribing.
      </Banner>
    );
  }

  // Trialing and still active — count down.
  const days = data.daysLeft ?? 0;
  return (
    <Banner tone="info" icon={<Clock className="w-4 h-4" />}>
      {days > 0
        ? `${days} day${days === 1 ? "" : "s"} left in your free trial.`
        : "Your free trial ends today."}{" "}
      <Link to="/account-activation" className="font-semibold underline">
        Activate now
      </Link>
    </Banner>
  );
}

function Banner({
  tone,
  icon,
  children,
}: {
  tone: "info" | "error";
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  const classes =
    tone === "error"
      ? "bg-destructive/10 text-destructive border-destructive/30"
      : "bg-primary/10 text-primary border-primary/30";
  return (
    <div
      className={`flex items-center gap-2 px-4 py-2 text-sm border-b ${classes}`}
      role="status"
    >
      {icon}
      <span>{children}</span>
    </div>
  );
}
