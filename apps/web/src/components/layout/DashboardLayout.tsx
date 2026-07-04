import { useState } from "react";
import { Outlet } from "react-router-dom";
import { cn } from "@/lib/utils";
import DashboardSidebar from "@/components/dashboard/dashboardSidebar";
import DashboardHeader from "@/components/dashboard/dashBoardHeader";
import { TrialBanner } from "@/components/dashboard/trialBanner";

const DashboardLayout = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem("sidebarCollapsed");
    return saved === "true";
  });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSidebarToggle = () => {
    setIsSidebarCollapsed((prev) => {
      const newState = !prev;
      localStorage.setItem("sidebarCollapsed", String(newState));
      return newState;
    });
  };

  const handleMobileMenuToggle = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar
        isCollapsed={isSidebarCollapsed}
        onToggle={handleSidebarToggle}
        isMobileMenuOpen={isMobileMenuOpen}
        onMobileMenuToggle={handleMobileMenuToggle}
      />

      <div
        className={cn(
          "transition-all duration-300",
          "md:ml-16 lg:ml-16",
          !isSidebarCollapsed && "lg:ml-64"
        )}
      >
        <DashboardHeader
          onMobileMenuToggle={handleMobileMenuToggle}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <TrialBanner />
        <main className="p-4 md:p-6">
          <Outlet context={{ searchQuery, setSearchQuery }} />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
