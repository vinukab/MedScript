import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "../pages/landing";
import Auth from "../pages/auth";
import ForgotPassword from "../pages/forgotPassword";
import ResetPassword from "../pages/resetPassword";
import Dashboard from "../pages/dashboard";
import NewPrescription from "../pages/newPrescription";
import Profile from "@/pages/profile";
import Medicines from "@/pages/medicines";
import AccountActivation from "@/pages/accountActivation";
import PaymentSuccess from "@/pages/paymentSuccess";
import PaymentCancelled from "@/pages/paymentCancelled";
import RefundPolicy from "@/pages/refundPolicy";
import PrivacyPolicy from "@/pages/privacyPolicy";
import TermsAndConditions from "@/pages/termsAndConditions";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { ProtectedRoutes } from "@/utils/ProtectedRoutes";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/account-activation" element={<AccountActivation />} />
        <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/payment-cancelled" element={<PaymentCancelled />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
        <Route element={<ProtectedRoutes />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="new" element={<NewPrescription />} />
            <Route path="profile" element={<Profile />} />
            <Route path="medicines" element={<Medicines />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
