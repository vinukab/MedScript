import { Link } from "react-router-dom";
import { FilePlus, History, User, Settings } from "lucide-react";

const actions = [
  {
    icon: FilePlus,
    label: "New Prescription",
    description: "Create a new prescription",
    path: "/dashboard/new",
    color: "bg-primary/10 text-primary",
  },
  {
    icon: History,
    label: "View History",
    description: "Browse past prescriptions",
    path: "/dashboard/history",
    color: "bg-accent/10 text-accent-foreground",
  },
  {
    icon: User,
    label: "Edit Profile",
    description: "Update your details",
    path: "/dashboard/profile",
    color: "bg-success/10 text-success",
  },
  {
    icon: Settings,
    label: "Settings",
    description: "Manage preferences",
    path: "/dashboard/settings",
    color: "bg-secondary text-secondary-foreground",
  },
];

const QuickActions = () => {
  return (
    <div className="bg-card rounded-xl border border-border p-6">
      <h3 className="font-semibold text-foreground mb-4">Quick Actions</h3>
      <div className="grid grid-cols-1 gap-3">
        {actions.map((action) => (
          <Link
            key={action.path}
            to={action.path}
            className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-secondary/50 transition-all group"
          >
            <div
              className={`w-10 h-10 rounded-lg ${action.color} flex items-center justify-center`}
            >
              <action.icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-foreground text-sm truncate">
                {action.label}
              </div>
              <div className="text-xs text-muted-foreground truncate">
                {action.description}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;
