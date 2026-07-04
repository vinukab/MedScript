import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FilePlus,
  User,
  Users,
  LogOut,
  Stethoscope,
  ChevronLeft,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

interface DashboardSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  isMobileMenuOpen: boolean;
  onMobileMenuToggle: () => void;
}

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: Users, label: "Patients", path: "/dashboard/patients" },
  { icon: FilePlus, label: "New Prescription", path: "/dashboard/new" },
  { icon: User, label: "Profile", path: "/dashboard/profile" },
];

const DashboardSidebar = ({
  isCollapsed,
  onToggle,
  isMobileMenuOpen,
  onMobileMenuToggle,
}: DashboardSidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/auth?mode=login");
    } catch (error) {
      console.error("Logout failed:", error);
      // Navigate to login anyway
      navigate("/auth?mode=login");
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onMobileMenuToggle}
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-0 h-screen bg-sidebar-background flex flex-col transition-all duration-300 z-50",
          "md:translate-x-0",
          isMobileMenuOpen
            ? "translate-x-0"
            : "-translate-x-full md:translate-x-0",
          isCollapsed ? "w-64 md:w-16" : "w-64"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-sidebar-border min-h-18.25">
          {isCollapsed && !isMobileMenuOpen ? (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggle}
              className="text-sidebar-foreground w-full hidden md:flex"
            >
              <Menu className="w-5 h-5" />
            </Button>
          ) : (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-2 overflow-hidden"
                onClick={() => isMobileMenuOpen && onMobileMenuToggle()}
              >
                <div className="w-10 h-10 rounded-xl bg-sidebar-primary flex items-center justify-center shrink-0">
                  <Stethoscope className="w-5 h-5 text-sidebar-primary-foreground" />
                </div>
                <span className="text-lg font-bold text-sidebar-foreground whitespace-nowrap transition-opacity duration-300">
                  MedScript
                </span>
              </Link>

              <Button
                variant="ghost"
                size="icon"
                onClick={isMobileMenuOpen ? onMobileMenuToggle : onToggle}
                className="text-sidebar-foreground shrink-0"
              >
                {isMobileMenuOpen ? (
                  <X className="w-5 h-5 md:hidden" />
                ) : (
                  <ChevronLeft className="w-5 h-5 transition-transform hidden md:block" />
                )}
              </Button>
            </>
          )}
        </div>

        <nav className="flex-1 p-3 space-y-3 overflow-hidden">
          {menuItems.map((item) => {
            const isActive =
              item.path === "/dashboard"
                ? location.pathname === "/dashboard"
                : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => isMobileMenuOpen && onMobileMenuToggle()}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-300 overflow-hidden ",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground "
                    : "text-sidebar-foreground hover:bg-sidebar-accent"
                )}
              >
                <item.icon className="w-5 h-5 shrink-0" />
                <span
                  className={cn(
                    "font-medium whitespace-nowrap transition-all duration-300",
                    isCollapsed && !isMobileMenuOpen
                      ? "opacity-0 w-0 md:opacity-0 md:w-0"
                      : "opacity-100 w-auto"
                  )}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-sidebar-border overflow-hidden">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-white hover:bg-destructive/75 transition-all duration-300 overflow-hidden w-full bg-transparent border-none cursor-pointer"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span
              className={cn(
                "font-medium whitespace-nowrap transition-all duration-300",
                isCollapsed && !isMobileMenuOpen
                  ? "opacity-0 w-0 md:opacity-0 md:w-0"
                  : "opacity-100 w-auto"
              )}
            >
              Sign Out
            </span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default DashboardSidebar;
