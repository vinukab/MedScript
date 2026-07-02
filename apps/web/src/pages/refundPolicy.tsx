import PolicyPageLayout from "@/components/layout/PolicyPageLayout";

const RefundPolicy = () => {
    return (
        <PolicyPageLayout title="Refund Policy" lastUpdated="March 13, 2026">
            <p className="text-muted-foreground leading-relaxed mb-8">
                Thank you for choosing MedScript. We value your trust and are committed
                to providing healthcare professionals with the best prescription
                management experience. Please read this policy carefully before
                completing your purchase.
            </p>

            <Section title="One-Time Payment">
                <p>
                    MedScript operates on a <strong>one-time payment model</strong>. Upon
                    registration, a single payment of <strong>LKR 75,000</strong> is
                    required to gain full, lifetime access to the MedScript platform. There
                    are no recurring subscription fees or hidden charges.
                </p>
            </Section>

            <Section title="No Refund Policy">
                <p>
                    All payments made to MedScript are <strong>strictly non-refundable</strong>.
                    By completing your payment, you acknowledge and agree that:
                </p>
                <ul>
                    <li>
                        The one-time fee of <strong>LKR 75,000</strong> is final and cannot
                        be reversed, cancelled, or refunded under any circumstances.
                    </li>
                    <li>
                        No refunds will be issued regardless of usage, change of mind, or
                        discontinuation of use of the platform.
                    </li>
                    <li>
                        Refunds will not be provided due to dissatisfaction with the platform,
                        provided the platform functions as described.
                    </li>
                    <li>
                        Fees incurred due to violation of our Terms & Conditions are
                        non-refundable.
                    </li>
                </ul>
                <p>
                    We strongly encourage all prospective users to review the platform
                    features and ensure MedScript meets their needs before making a payment.
                </p>
            </Section>

            <Section title="Exceptions">
                <p>
                    Refunds may be considered only in the following exceptional circumstances:
                </p>
                <ul>
                    <li>
                        <strong>Accidental duplicate charges:</strong> If you have been
                        charged more than once due to a verified technical error on our end,
                        the duplicate charge will be fully refunded.
                    </li>
                    <li>
                        <strong>Unauthorized transaction:</strong> If a payment was processed
                        without your authorization and you notify us promptly with supporting
                        evidence, we will investigate and take appropriate action.
                    </li>
                </ul>
                <p>
                    Any approved refund under these exceptions will be credited to your
                    original payment method within 7–14 business days.
                </p>
            </Section>

            <Section title="Contact Us">
                <p>
                    If you believe you qualify for an exception or have concerns regarding
                    a payment, please reach out to our support team with your registered
                    email address, transaction date, and a description of the issue. Our
                    team will review and respond within 3 business days.
                </p>
            </Section>

            <p className="text-xs text-muted-foreground mt-8 pt-6 border-t border-border">
                Note: This Refund Policy applies to MedScript and is subject to change.
                Please review it periodically for any updates.
            </p>
        </PolicyPageLayout>
    );
};

interface SectionProps {
    title: string;
    children: React.ReactNode;
}

const Section = ({ title, children }: SectionProps) => (
    <div className="mb-8">
        <h2 className="text-xl font-semibold text-foreground mb-3 pb-2 border-b border-border">
            {title}
        </h2>
        <div className="text-muted-foreground leading-relaxed space-y-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_strong]:text-foreground">
            {children}
        </div>
    </div>
);

export default RefundPolicy;
