import { Search, User, Moon, Sun, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "react-router-dom";

interface DashboardHeaderProps {
  onMobileMenuToggle: () => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

const DashboardHeader = ({
  onMobileMenuToggle,
  searchQuery = "",
  onSearchChange,
}: DashboardHeaderProps) => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const location = useLocation();

  const showSearch = location.pathname === "/dashboard";

  return (
    <header className="h-16 md:h-18 bg-card sticky top-0 shadow-md px-4 md:px-6 flex items-center justify-between z-40">
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onMobileMenuToggle}
        className="text-muted-foreground hover:text-foreground md:hidden"
      >
        <Menu className="w-5 h-5" />
      </Button>

      {showSearch ? (
        <div className="relative max-w-md flex-1 hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search prescriptions, patients..."
            className="pl-10 bg-background border-border"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
          />
        </div>
      ) : (
        <div className="flex-1 hidden md:block" />
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 md:gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="text-muted-foreground hover:text-foreground"
        >
          {theme === "light" ? (
            <Moon className="w-5 h-5" />
          ) : (
            <Sun className="w-5 h-5" />
          )}
        </Button>

        <div className="flex items-center gap-2 md:gap-3 pl-2 md:pl-3 border-l border-border">
          <div className="text-right hidden lg:block">
            <div className="text-sm font-medium text-foreground">
              {user ? user.name : "Dr. Perera"}
            </div>
            <div className="text-xs text-muted-foreground">
              SLMC #{user ? user.medical_reg_no : "12345"}
            </div>
          </div>
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="w-4 h-4 md:w-5 md:h-5 text-primary" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
