import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FileText, ChevronRight } from "lucide-react";
import { prescriptionsApi } from "@/lib/apiClient";

interface RecentPrescriptionsProps {
  searchQuery?: string;
}

const statusStyles: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  issued: "bg-success/15 text-success",
  cancelled: "bg-destructive/15 text-destructive",
};

const RecentPrescriptions = ({ searchQuery = "" }: RecentPrescriptionsProps) => {
  const { data, isLoading } = useQuery({
    queryKey: ["prescriptions", "recent"],
    queryFn: () => prescriptionsApi.list({ limit: 20 }),
  });

  const items = useMemo(() => {
    const list = data?.items ?? [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (p) =>
        p.patientName.toLowerCase().includes(q) ||
        (p.diagnosis ?? "").toLowerCase().includes(q),
    );
  }, [data, searchQuery]);

  return (
    <div className="bg-card rounded-xl border border-border">
      <div className="flex items-center justify-between p-6 border-b border-border">
        <h3 className="font-semibold text-foreground">Recent Prescriptions</h3>
      </div>

      <div className="divide-y divide-border">
        {isLoading ? (
          <p className="p-6 text-sm text-muted-foreground">Loading…</p>
        ) : items.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">
            {searchQuery ? `No prescriptions match "${searchQuery}"` : "No prescriptions yet."}
          </p>
        ) : (
          items.map((p) => (
            <Link
              key={p.prescriptionId}
              to={`/dashboard/prescriptions/${p.prescriptionId}`}
              className="flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors gap-3"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{p.patientName}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {p.diagnosis || `${p.itemCount} item${p.itemCount === 1 ? "" : "s"}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className={`text-xs px-2 py-0.5 rounded-full ${statusStyles[p.status]}`}>
                  {p.status}
                </span>
                <span className="text-xs text-muted-foreground hidden md:block">
                  {(p.issuedAt ?? p.createdAt).split("T")[0]}
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default RecentPrescriptions;
