import Navbar from "@/components/landing/navbar";
import Footer from "@/components/landing/footer";

interface PolicyPageLayoutProps {
    title: string;
    lastUpdated: string;
    children: React.ReactNode;
}

const PolicyPageLayout = ({
    title,
    lastUpdated,
    children,
}: PolicyPageLayoutProps) => {

    return (
        <div className="min-h-screen bg-gradient-to-b from-background via-primary/5 to-background flex flex-col">
            <Navbar />

            {/* Hero Header */}
            <section className="pt-28 pb-12 px-4">
                <div className="container mx-auto max-w-4xl text-center">
                    <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
                        {title}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Last updated: {lastUpdated}
                    </p>
                    <div className="mt-6 h-1 w-20 bg-primary rounded-full mx-auto" />
                </div>
            </section>

            {/* Content */}
            <main className="flex-1 px-4 pb-16">
                <div className="container mx-auto max-w-4xl">
                    <div className="bg-card rounded-2xl border border-border shadow-sm p-8 md:p-12">
                        <div className="policy-content">{children}</div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default PolicyPageLayout;
