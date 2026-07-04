import { useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useReactToPrint } from "react-to-print";
import { ArrowLeft, User, Ban, Copy, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { authApi, patientsApi, prescriptionsApi } from "@/lib/apiClient";
import { PrescriptionPreview } from "@/components/prescription/PrescriptionPreview";

const statusStyles: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  issued: "bg-success/15 text-success",
  cancelled: "bg-destructive/15 text-destructive",
};

const PrescriptionDetail = () => {
  const { id } = useParams();
  const rxId = Number(id);
  const { toast } = useToast();
  const qc = useQueryClient();
  const navigate = useNavigate();

  const { data: rx, isLoading } = useQuery({
    queryKey: ["prescription", rxId],
    queryFn: () => prescriptionsApi.get(rxId),
    enabled: Number.isFinite(rxId),
  });
  const { data: patient } = useQuery({
    queryKey: ["patient", rx?.patientId],
    queryFn: () => patientsApi.get(rx!.patientId),
    enabled: !!rx,
  });
  const { data: doctor } = useQuery({ queryKey: ["profile"], queryFn: authApi.profile });

  const printRef = useRef<HTMLDivElement>(null);
  const print = useReactToPrint({ contentRef: printRef });

  const cancel = useMutation({
    mutationFn: () => prescriptionsApi.cancel(rxId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["prescription", rxId] });
      toast({ title: "Prescription cancelled" });
    },
    onError: (e: any) => toast({ title: "Could not cancel", description: e?.response?.data?.message }),
  });

  // Repeat: clone this prescription's diagnosis + items into a fresh draft, then
  // open it in the editor so safety re-runs against the patient's current record.
  const repeat = useMutation({
    mutationFn: async () => {
      const draft = await prescriptionsApi.create({
        patientId: rx!.patientId,
        diagnosis: rx!.diagnosis ?? undefined,
      });
      for (const it of rx!.items) {
        await prescriptionsApi.addItem(draft.prescriptionId, {
          formularyDrugId: it.formularyDrugId ?? undefined,
          freeTextDrug: it.freeTextDrug ?? "",
          dose: it.dose ?? undefined,
          doseUnit: it.doseUnit ?? undefined,
          frequency: it.frequency ?? undefined,
          route: it.route ?? undefined,
          duration: it.duration ?? undefined,
          instructions: it.instructions ?? undefined,
        });
      }
      return draft;
    },
    onSuccess: (draft) => navigate(`/dashboard/new?draftId=${draft.prescriptionId}`),
    onError: (e: any) => toast({ title: "Could not repeat", description: e?.response?.data?.message }),
  });

  if (isLoading) return <p className="text-muted-foreground">Loading…</p>;
  if (!rx) return <p className="text-muted-foreground">Prescription not found.</p>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/dashboard" className="text-sm text-muted-foreground flex items-center gap-1 hover:text-foreground">
          <ArrowLeft className="w-4 h-4" /> Dashboard
        </Link>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => print()} disabled={!doctor}>
            <Printer className="w-4 h-4" /> Print
          </Button>
          <Button variant="outline" size="sm" onClick={() => repeat.mutate()} disabled={repeat.isPending}>
            <Copy className="w-4 h-4" /> {repeat.isPending ? "Copying…" : "Repeat"}
          </Button>
          {rx.status !== "cancelled" && (
            <Button variant="outline" size="sm" onClick={() => cancel.mutate()} disabled={cancel.isPending}>
              <Ban className="w-4 h-4" /> Cancel
            </Button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <User className="w-5 h-5" /> {patient?.name ?? `Patient #${rx.patientId}`}
          </h1>
          <p className="text-sm text-muted-foreground">
            {rx.diagnosis || "No diagnosis"}
            {rx.issuedAt && ` · issued ${rx.issuedAt.split("T")[0]}`}
          </p>
        </div>
        <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusStyles[rx.status]}`}>
          {rx.status}
        </span>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Medicines</CardTitle>
        </CardHeader>
        <CardContent>
          {rx.items.length === 0 ? (
            <p className="text-sm text-muted-foreground">No medicines.</p>
          ) : (
            <ul className="divide-y">
              {rx.items.map((it) => (
                <li key={it.id} className="py-2 text-sm">
                  <span className="font-medium">{it.freeTextDrug}</span>{" "}
                  <span className="text-muted-foreground">
                    {[it.dose && `${it.dose}${it.doseUnit ?? ""}`, it.frequency, it.route, it.duration]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                  {it.instructions && <p className="text-muted-foreground text-xs">{it.instructions}</p>}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Off-screen printable copy (react-to-print targets this via printRef). */}
      {doctor && (
        <div className="hidden">
          <PrescriptionPreview
            ref={printRef}
            doctor={doctor}
            patient={{
              name: patient?.name ?? `Patient #${rx.patientId}`,
              phone: patient?.phone ?? null,
              dob: patient?.dob ?? null,
              sex: patient?.sex ?? null,
            }}
            diagnosis={rx.diagnosis}
            items={rx.items}
            issuedOn={rx.issuedAt}
          />
        </div>
      )}
    </div>
  );
};

export default PrescriptionDetail;
