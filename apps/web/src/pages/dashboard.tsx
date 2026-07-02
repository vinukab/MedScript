import { Plus } from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import RecentPrescriptions from "@/components/dashboard/recentPrescriptions";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

interface DashboardContext {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const Dashboard = () => {
  const { user } = useAuth();
  const { searchQuery } = useOutletContext<DashboardContext>();

  return (
    <>
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 md:mb-8">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground">
            Good Morning, {user ? user.name : "Dr."}
          </h1>
          <p className="text-sm md:text-base text-muted-foreground">
            Here's what's happening with your practice today.
          </p>
        </div>
        <Link to="/dashboard/new">
          <Button variant="hero" size="lg" className="w-full sm:w-auto">
            <Plus className="w-5 h-5 " />
            <span>New Prescription</span>
            {/* <span className="sm:hidden">New</span> */}
          </Button>
        </Link>
      </div>

      <div className="lg:col-span-2">
        <RecentPrescriptions searchQuery={searchQuery} />
      </div>
    </>
  );
};

export default Dashboard;
