import PolicyPageLayout from "@/components/layout/PolicyPageLayout";

const PrivacyPolicy = () => {
    return (
        <PolicyPageLayout title="Privacy Policy" lastUpdated="March 13, 2026">
            <p className="text-muted-foreground leading-relaxed mb-8">
                At MedScript, we are committed to protecting the privacy and security
                of our users' personal information. This Privacy Policy explains how we
                collect, use, and safeguard your data when you visit our website or use
                our prescription management platform. By using MedScript, you consent
                to the practices described in this policy.
            </p>

            <Section title="Information We Collect">
                <p>When you use MedScript, we may collect the following information:</p>
                <ul>
                    <li>
                        <strong>Personal identification information</strong> — such as your
                        full name, email address, phone number, and professional credentials
                        (e.g., medical registration number), provided during registration.
                    </li>
                    <li>
                        <strong>Payment and billing information</strong> — including details
                        related to the one-time payment of <strong>LKR 75,000</strong>.
                        Payment transactions are securely processed by our trusted third-party
                        payment processor, PayHere. We do not store your full credit/debit
                        card details on our servers.
                    </li>
                    <li>
                        <strong>Usage data</strong> — such as prescription records you
                        create and manage within the platform, which are stored securely
                        and accessible only to you.
                    </li>
                    <li>
                        <strong>Technical data</strong> — such as your IP address, browser
                        type, device information, and browsing patterns, collected
                        automatically via cookies and similar technologies.
                    </li>
                </ul>
            </Section>

            <Section title="How We Use Your Information">
                <p>We use the information we collect to:</p>
                <ul>
                    <li>Create and manage your MedScript account.</li>
                    <li>
                        Process the one-time platform payment and send payment receipts
                        and notifications.
                    </li>
                    <li>
                        Provide and improve our prescription management services.
                    </li>
                    <li>
                        Respond to your support inquiries and communicate important
                        service-related updates.
                    </li>
                    <li>
                        Detect, prevent, and address technical issues, fraud, or unauthorized
                        access.
                    </li>
                    <li>
                        Comply with applicable laws and legal obligations.
                    </li>
                </ul>
            </Section>

            <Section title="Information Sharing">
                <p>
                    We respect your privacy. We do not sell, trade, or transfer your
                    personal information to third parties, except in the following
                    circumstances:
                </p>
                <ul>
                    <li>
                        <strong>Payment processing:</strong> Your payment information is
                        shared with PayHere, our payment gateway partner, solely to
                        process subscription transactions. PayHere is bound by strict data
                        security obligations.
                    </li>
                    <li>
                        <strong>Trusted service providers:</strong> We may share limited
                        data with third-party providers who help us operate our platform
                        (e.g., cloud hosting, email delivery). These providers are
                        contractually required to handle data securely and confidentially.
                    </li>
                    <li>
                        <strong>Legal requirements:</strong> We may disclose your
                        information if required to do so by law or in response to valid
                        legal orders or government requests.
                    </li>
                </ul>
            </Section>

            <Section title="Data Security">
                <p>
                    We implement industry-standard security measures — including
                    encryption, secure access controls, and regular security reviews —
                    to protect your personal information from unauthorized access,
                    alteration, disclosure, or destruction.
                </p>
                <p>
                    However, no method of internet transmission or electronic storage is
                    100% secure. While we strive to use commercially acceptable means to
                    protect your data, we cannot guarantee absolute security.
                </p>
            </Section>

            <Section title="Cookies and Tracking Technologies">
                <p>
                    MedScript uses cookies and similar technologies to maintain your
                    login session, analyze site traffic, and improve your user experience.
                    You may disable cookies through your browser settings; however, doing
                    so may limit certain features of the platform.
                </p>
            </Section>

            <Section title="Data Retention">
                <p>
                    We retain your personal data for as long as your account is active or
                    as needed to provide services. Upon account deletion, we will remove
                    your data from our systems within 30 days, unless we are required to
                    retain it by law.
                </p>
            </Section>

            <Section title="Changes to This Policy">
                <p>
                    We reserve the right to update this Privacy Policy at any time.
                    Changes will be posted on this page with a revised "Last Updated"
                    date. We encourage you to review this policy periodically to stay
                    informed about how we protect your information.
                </p>
            </Section>

            <Section title="Contact Us">
                <p>
                    If you have any questions, concerns, or requests regarding this
                    Privacy Policy or how we handle your personal data, please contact
                    us through the contact information provided on our website.
                </p>
            </Section>

            <p className="text-xs text-muted-foreground mt-8 pt-6 border-t border-border">
                Note: This Privacy Policy applies to the MedScript platform and website
                and is subject to change. Please review it periodically for updates.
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

export default PrivacyPolicy;
