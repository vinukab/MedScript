import { useInfiniteQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { patientsApi } from "@/lib/apiClient";

/** Longitudinal prescription timeline (§6.2) — newest first, cursor-paginated. */
export function PatientHistory({ patientId }: { patientId: number }) {
  const { data, fetchNextPage, hasNextPage, isFetching, isLoading } = useInfiniteQuery({
    queryKey: ["patient", patientId, "history"],
    queryFn: ({ pageParam }) =>
      patientsApi.history(patientId, { cursor: pageParam, limit: 10 }),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const entries = data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">History</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">No issued prescriptions yet.</p>
        ) : (
          entries.map((e) => (
            <div key={e.prescriptionId} className="border-l-2 border-primary/30 pl-3">
              <div className="flex items-center justify-between gap-2">
                <Link
                  to={`/dashboard/prescriptions/${e.prescriptionId}`}
                  className="text-sm font-medium hover:underline"
                >
                  {e.diagnosis || "Prescription"}
                </Link>
                <span className="text-xs text-muted-foreground shrink-0">
                  {e.issuedAt?.split("T")[0]}
                  {e.status === "cancelled" && " · cancelled"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {e.medicines
                  .map((m) => m.name + (m.dose ? ` ${m.dose}${m.doseUnit ?? ""}` : ""))
                  .join(", ")}
              </p>
            </div>
          ))
        )}
        {hasNextPage && (
          <Button variant="outline" size="sm" onClick={() => fetchNextPage()} disabled={isFetching}>
            {isFetching ? "Loading…" : "Load more"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
