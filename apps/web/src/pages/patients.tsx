import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, User, Phone, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { patientsApi } from "@/lib/apiClient";
import { PatientForm } from "@/components/patients/PatientForm";

const Patients = () => {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { data, fetchNextPage, hasNextPage, isFetching, isLoading } = useInfiniteQuery({
    queryKey: ["patients", search],
    queryFn: ({ pageParam }) =>
      patientsApi.list({ search: search || undefined, cursor: pageParam, limit: 20 }),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const patients = data?.pages.flatMap((p) => p.items) ?? [];

  const create = useMutation({
    mutationFn: patientsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["patients"] });
      setCreateOpen(false);
      toast({ title: "Patient added" });
    },
    onError: (e: any) =>
      toast({ title: "Could not add patient", description: e?.response?.data?.message }),
  });

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold">Patients</h1>
          <p className="text-sm text-muted-foreground">Your patient records.</p>
        </div>
        <Button variant="hero" size="lg" onClick={() => setCreateOpen(true)}>
          <Plus className="w-5 h-5" /> New patient
        </Button>
      </div>

      <div className="relative mb-4 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search by name or phone"
          className="pl-9"
        />
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading…</p>
      ) : patients.length === 0 ? (
        <p className="text-muted-foreground">No patients yet.</p>
      ) : (
        <div className="space-y-2">
          {patients.map((p) => (
            <Link key={p.patientId} to={`/dashboard/patients/${p.patientId}`}>
              <Card className="flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      {p.phone ? (
                        <>
                          <Phone className="w-3 h-3" /> {p.phone}
                        </>
                      ) : (
                        "No phone"
                      )}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </Card>
            </Link>
          ))}

          {hasNextPage && (
            <div className="pt-2 text-center">
              <Button variant="outline" onClick={() => fetchNextPage()} disabled={isFetching}>
                {isFetching ? "Loading…" : "Load more"}
              </Button>
            </div>
          )}
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New patient</DialogTitle>
          </DialogHeader>
          <PatientForm
            submitLabel="Add patient"
            submitting={create.isPending}
            onSubmit={(v) => create.mutate(v)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Patients;
