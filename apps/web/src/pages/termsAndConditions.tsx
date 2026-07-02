import PolicyPageLayout from "@/components/layout/PolicyPageLayout";

const TermsAndConditions = () => {
    return (
        <PolicyPageLayout
            title="Terms & Conditions"
            lastUpdated="March 13, 2026"
        >
            <p className="text-muted-foreground leading-relaxed mb-8">
                Welcome to MedScript. These Terms and Conditions govern your access to
                and use of our prescription management platform and website. By
                accessing or using MedScript, you agree to be bound by these terms.
                Please read them carefully before proceeding.
            </p>

            <Section title="1. Use of the Platform">
                <ul>
                    <li>
                        You must be a licensed healthcare professional or an authorized
                        representative of a healthcare institution to use MedScript for
                        creating prescriptions.
                    </li>
                    <li>
                        You must be at least 18 years of age to register for an account.
                    </li>
                    <li>
                        You are responsible for maintaining the confidentiality of your
                        account credentials (username and password) and for all activities
                        that occur under your account.
                    </li>
                    <li>
                        You agree to provide accurate, current, and complete information
                        during registration and to keep your profile up to date.
                    </li>
                    <li>
                        You may not use MedScript for any unlawful, unauthorized, or
                        fraudulent purposes, including misrepresenting your professional
                        credentials.
                    </li>
                </ul>
            </Section>

            <Section title="2. Payment">
                <ul>
                    <li>
                        MedScript requires a <strong>one-time payment of LKR 75,000</strong> to
                        gain full, lifetime access to the platform. There are no recurring
                        subscription fees or additional charges.
                    </li>
                    <li>
                        By completing the payment, you agree that the fee is{" "}
                        <strong>strictly non-refundable</strong>, except in cases of
                        accidental duplicate charges or unauthorized transactions as outlined
                        in our{" "}
                        <a href="/refund-policy" className="text-primary hover:underline">
                            Refund Policy
                        </a>.
                    </li>
                    <li>
                        Payments are securely processed through PayHere, our third-party
                        payment partner. We do not store or have direct access to your
                        full payment details.
                    </li>
                    <li>
                        We reserve the right to suspend or terminate access to your account
                        in the event of fraudulent activity or violation of these Terms.
                    </li>
                </ul>
            </Section>

            <Section title="3. Prescription Data and Accuracy">
                <ul>
                    <li>
                        MedScript is a tool to assist healthcare professionals in managing
                        and printing prescriptions. It does not replace professional medical
                        judgment.
                    </li>
                    <li>
                        You are solely responsible for the accuracy and appropriateness of
                        all prescription data you enter and generate through the platform.
                    </li>
                    <li>
                        MedScript does not verify, validate, or take responsibility for
                        the medical accuracy of prescriptions created using the platform.
                    </li>
                </ul>
            </Section>

            <Section title="4. Intellectual Property">
                <ul>
                    <li>
                        All content, design, software, logos, and materials on MedScript
                        are the intellectual property of MedScript or its licensors and are
                        protected by applicable intellectual property laws.
                    </li>
                    <li>
                        You may not copy, reproduce, distribute, modify, or create
                        derivative works from any part of the platform without our prior
                        written consent.
                    </li>
                </ul>
            </Section>

            <Section title="5. Limitation of Liability">
                <ul>
                    <li>
                        MedScript and its directors, employees, and affiliates shall not be
                        liable for any direct, indirect, incidental, special, or
                        consequential damages arising out of your use of the platform or
                        inability to use it.
                    </li>
                    <li>
                        We provide the platform on an "as is" and "as available" basis and
                        make no warranties regarding uptime, accuracy, or fitness for a
                        particular purpose.
                    </li>
                    <li>
                        MedScript is not liable for any clinical outcomes, patient harm, or
                        professional consequences arising from prescriptions created using
                        the platform.
                    </li>
                </ul>
            </Section>

            <Section title="6. Privacy">
                <p>
                    Your use of MedScript is also governed by our{" "}
                    <a href="/privacy-policy" className="text-primary hover:underline">
                        Privacy Policy
                    </a>
                    , which is incorporated into these Terms by reference.
                </p>
            </Section>

            <Section title="7. Termination">
                <ul>
                    <li>
                        You may close your account at any time through your account
                        settings. Please note that as MedScript operates on a one-time
                        payment model, no refunds will be issued upon account closure.
                    </li>
                    <li>
                        We reserve the right to suspend or permanently terminate your
                        account if you violate these Terms, without prior notice or
                        liability.
                    </li>
                </ul>
            </Section>

            <Section title="8. Amendments">
                <p>
                    We reserve the right to modify these Terms and Conditions at any time.
                    Updated terms will be posted on this page with a revised "Last
                    Updated" date. Continued use of MedScript after changes are posted
                    constitutes your acceptance of the revised terms. It is your
                    responsibility to review these terms periodically.
                </p>
            </Section>

            <Section title="9. Governing Law">
                <p>
                    These Terms and Conditions are governed by the laws of Sri Lanka. Any
                    disputes arising from these terms shall be subject to the exclusive
                    jurisdiction of the courts of Sri Lanka.
                </p>
            </Section>

            <Section title="Contact Us">
                <p>
                    If you have any questions about these Terms and Conditions, please
                    contact us through the information provided on our website.
                </p>
            </Section>

            <p className="text-xs text-muted-foreground mt-8 pt-6 border-t border-border">
                Note: These Terms and Conditions apply to the MedScript platform and
                are subject to change. Please review them periodically for updates.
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

export default TermsAndConditions;
