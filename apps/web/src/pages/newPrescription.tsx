import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, X, Trash2, User, Search, FileCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { formularyApi, patientsApi, prescriptionsApi } from "@/lib/apiClient";
import { Autocomplete, type AutocompleteOption } from "@/components/ui/autocomplete";
import { SafetyReport } from "@/components/prescription/SafetyReport";
import { PatientForm } from "@/components/patients/PatientForm";

// Preset dropdowns (prototype UX) — selectable, but still free-text-editable.
const FREQUENCIES = [
  "Once daily (OD)",
  "Twice daily (BD)",
  "Three times daily (TDS)",
  "Four times daily (QDS)",
  "At night (nocte)",
  "As needed (SOS)",
];
const UNITS = ["mg", "g", "mcg", "ml", "tablet", "capsule", "drops", "units"];
const ROUTES = ["Oral", "Sublingual", "IV", "IM", "SC", "Topical", "Inhaled", "Rectal", "Nasal", "Ophthalmic"];
const toOptions = (values: string[]): AutocompleteOption[] =>
  values.map((v, i) => ({ id: i + 1, value: v, label: v }));
const frequencyOptions = toOptions(FREQUENCIES);
const unitOptions = toOptions(UNITS);
const routeOptions = toOptions(ROUTES);
const byId = (values: string[]) => new Map(values.map((v, i) => [i + 1, v]));
const freqById = byId(FREQUENCIES);
const unitById = byId(UNITS);
const routeById = byId(ROUTES);

const emptyItem = {
  drugName: "",
  drugId: null as number | null,
  dose: "",
  doseUnit: "",
  frequency: "",
  route: "",
  duration: "",
  instructions: "",
};

const NewPrescription = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [params] = useSearchParams();

  const [patient, setPatient] = useState<{ id: number; name: string } | null>(null);
  const [draftId, setDraftId] = useState<number | null>(Number(params.get("draftId")) || null);
  const [diagnosis, setDiagnosis] = useState("");
  const [item, setItem] = useState(emptyItem);
  const [overrideOpen, setOverrideOpen] = useState(false);

  // Cache id→name from the latest formulary search so a selection can resolve
  // the drug name (the Autocomplete's onChange only hands back the option id).
  const drugCache = useRef<Map<number, string>>(new Map());
  const searchDrugs = useCallback(async (q: string): Promise<AutocompleteOption[]> => {
    const res = await formularyApi.search(q, 8);
    res.items.forEach((d) => drugCache.current.set(d.id, d.name));
    return res.items.map((d) => ({
      id: d.id,
      value: d.name,
      label: d.name,
      subtitle: d.strengths.join(", "),
    }));
  }, []);

  const onErr = (e: any) =>
    toast({ title: "Something went wrong", description: e?.response?.data?.message });

  const createDraft = useMutation({
    mutationFn: (patientId: number) => prescriptionsApi.create({ patientId }),
    onSuccess: (rx) => setDraftId(rx.prescriptionId),
    onError: onErr,
  });

  // Support ?patientId= (e.g. "New prescription" from a patient page).
  useEffect(() => {
    const pid = Number(params.get("patientId"));
    if (pid && !patient) {
      patientsApi.get(pid).then((p) => {
        setPatient({ id: p.patientId, name: p.name });
        createDraft.mutate(p.patientId);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const detailKey = ["prescription", draftId];
  const safetyKey = ["prescription", draftId, "safety"];
  const { data: rx } = useQuery({
    queryKey: detailKey,
    queryFn: () => prescriptionsApi.get(draftId!),
    enabled: !!draftId,
  });
  const { data: safety } = useQuery({
    queryKey: safetyKey,
    queryFn: () => prescriptionsApi.safety(draftId!),
    enabled: !!draftId,
  });

  useEffect(() => {
    if (rx) setDiagnosis(rx.diagnosis ?? "");
    // Resuming a draft (e.g. a repeat): derive the patient header from the draft.
    if (rx && !patient) {
      patientsApi.get(rx.patientId).then((p) => setPatient({ id: p.patientId, name: p.name }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rx?.prescriptionId]);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: detailKey });
    qc.invalidateQueries({ queryKey: safetyKey });
  };

  const saveDiagnosis = useMutation({
    mutationFn: (value: string) => prescriptionsApi.update(draftId!, { diagnosis: value || null }),
    onSuccess: refresh,
    onError: onErr,
  });
  const addItem = useMutation({
    mutationFn: () =>
      prescriptionsApi.addItem(draftId!, {
        formularyDrugId: item.drugId ?? undefined,
        freeTextDrug: item.drugName.trim(),
        dose: item.dose || undefined,
        doseUnit: item.doseUnit || undefined,
        frequency: item.frequency || undefined,
        route: item.route || undefined,
        duration: item.duration || undefined,
        instructions: item.instructions || undefined,
      }),
    onSuccess: () => {
      setItem(emptyItem);
      refresh();
    },
    onError: onErr,
  });
  const removeItem = useMutation({
    mutationFn: (itemId: string) => prescriptionsApi.removeItem(draftId!, itemId),
    onSuccess: refresh,
    onError: onErr,
  });
  const issue = useMutation({
    mutationFn: (override: boolean) =>
      prescriptionsApi.issue(draftId!, override ? { override: true } : {}),
    onSuccess: (rxOut) => {
      setOverrideOpen(false);
      toast({ title: "Prescription issued" });
      navigate(`/dashboard/prescriptions/${rxOut.prescriptionId}`);
    },
    onError: (e: any) => {
      if (e?.response?.data?.code === "safety_warnings") setOverrideOpen(true);
      else onErr(e);
    },
  });

  const handleIssue = () => {
    if (safety?.requiresOverride) setOverrideOpen(true);
    else issue.mutate(false);
  };

  if (!draftId && !patient) {
    return <PatientPicker onPick={(p) => { setPatient(p); createDraft.mutate(p.id); }} />;
  }
  if (!draftId || !patient) return <p className="text-muted-foreground">Starting prescription…</p>;

  const items = rx?.items ?? [];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">New prescription</h1>
        <p className="text-muted-foreground text-sm flex items-center gap-1">
          <User className="w-4 h-4" /> {patient.name}
        </p>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Diagnosis</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            onBlur={() => rx && diagnosis !== (rx.diagnosis ?? "") && saveDiagnosis.mutate(diagnosis)}
            placeholder="e.g. Hypertension"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Medicines</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {items.length > 0 && (
            <ul className="divide-y">
              {items.map((it) => (
                <li key={it.id} className="flex items-center justify-between py-2 text-sm">
                  <span>
                    <span className="font-medium">{it.freeTextDrug}</span>{" "}
                    <span className="text-muted-foreground">
                      {[it.dose && `${it.dose}${it.doseUnit ?? ""}`, it.frequency, it.route, it.duration]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                  <button
                    onClick={() => removeItem.mutate(it.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="space-y-2 rounded-md border p-3">
            <Label>Add medicine</Label>
            <Autocomplete
              onSearch={searchDrugs}
              minSearchLength={2}
              value={item.drugName}
              placeholder="Search drug (e.g. Amoxicillin) — or type a free-text name"
              onInputChange={(v) => setItem((p) => ({ ...p, drugName: v, drugId: null }))}
              onChange={(id) =>
                setItem((p) => ({ ...p, drugId: id, drugName: drugCache.current.get(id) ?? p.drugName }))
              }
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <Input placeholder="Dose (5)" value={item.dose} onChange={(e) => setItem((p) => ({ ...p, dose: e.target.value }))} />
              <Autocomplete
                options={unitOptions}
                value={item.doseUnit}
                placeholder="Unit (mg)"
                onInputChange={(v) => setItem((p) => ({ ...p, doseUnit: v }))}
                onChange={(id) => setItem((p) => ({ ...p, doseUnit: unitById.get(id) ?? p.doseUnit }))}
              />
              <Autocomplete
                options={frequencyOptions}
                value={item.frequency}
                placeholder="Frequency"
                onInputChange={(v) => setItem((p) => ({ ...p, frequency: v }))}
                onChange={(id) => setItem((p) => ({ ...p, frequency: freqById.get(id) ?? p.frequency }))}
              />
              <Autocomplete
                options={routeOptions}
                value={item.route}
                placeholder="Route (oral)"
                onInputChange={(v) => setItem((p) => ({ ...p, route: v }))}
                onChange={(id) => setItem((p) => ({ ...p, route: routeById.get(id) ?? p.route }))}
              />
              <div className="flex gap-2 items-center">
                <Input
                  type="number"
                  min={1}
                  placeholder="Duration"
                  value={item.duration.replace(/\D/g, "")}
                  onChange={(e) =>
                    setItem((p) => ({ ...p, duration: e.target.value ? `${e.target.value} days` : "" }))
                  }
                />
                <span className="text-sm text-muted-foreground">days</span>
              </div>
            </div>
            <Textarea
              placeholder="Instructions (optional)"
              rows={1}
              value={item.instructions}
              onChange={(e) => setItem((p) => ({ ...p, instructions: e.target.value }))}
            />
            <Button onClick={() => addItem.mutate()} disabled={!item.drugName.trim() || addItem.isPending}>
              <Plus className="w-4 h-4" /> Add medicine
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Safety check</CardTitle>
        </CardHeader>
        <CardContent>
          <SafetyReport report={safety} />
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button variant="hero" size="lg" onClick={handleIssue} disabled={items.length === 0 || issue.isPending}>
          <FileCheck className="w-5 h-5" /> Issue prescription
        </Button>
      </div>

      <Dialog open={overrideOpen} onOpenChange={setOverrideOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Safety warnings</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This prescription has warnings that should be reviewed. Issue anyway?
          </p>
          <SafetyReport report={safety} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOverrideOpen(false)}>
              <X className="w-4 h-4" /> Cancel
            </Button>
            <Button variant="destructive" onClick={() => issue.mutate(true)} disabled={issue.isPending}>
              Issue anyway
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

/**
 * Patient step: search a returning patient (so their history carries over) or add
 * a new one inline — the doctor never has to leave the prescription flow.
 */
function PatientPicker({ onPick }: { onPick: (p: { id: number; name: string }) => void }) {
  const { toast } = useToast();
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [newOpen, setNewOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setSearch(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  const { data } = useQuery({
    queryKey: ["patients", search],
    queryFn: () => patientsApi.list({ search: search || undefined, limit: 10 }),
  });
  const patients = data?.items ?? [];

  const create = useMutation({
    mutationFn: patientsApi.create,
    onSuccess: (p) => {
      setNewOpen(false);
      onPick({ id: p.patientId, name: p.name });
    },
    onError: (e: any) =>
      toast({ title: "Could not add patient", description: e?.response?.data?.message }),
  });

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div>
        <h1 className="text-2xl font-bold">New prescription</h1>
        <p className="text-muted-foreground text-sm">
          Find a returning patient, or add a new one.
        </p>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or phone" className="pl-9" />
        </div>
        <Button variant="hero" onClick={() => setNewOpen(true)}>
          <Plus className="w-4 h-4" /> New patient
        </Button>
      </div>

      <div className="space-y-2">
        {patients.map((p) => (
          <Card
            key={p.patientId}
            className="flex items-center gap-3 p-3 cursor-pointer hover:bg-secondary/50"
            onClick={() => onPick({ id: p.patientId, name: p.name })}
          >
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="font-medium text-sm">{p.name}</p>
              <p className="text-xs text-muted-foreground">{p.phone ?? "No phone"}</p>
            </div>
          </Card>
        ))}
        {search && patients.length === 0 && (
          <button
            onClick={() => setNewOpen(true)}
            className="w-full text-left text-sm text-primary hover:underline px-1"
          >
            No match — add “{q.trim()}” as a new patient
          </button>
        )}
      </div>

      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New patient</DialogTitle>
          </DialogHeader>
          <PatientForm
            submitLabel="Add & continue"
            submitting={create.isPending}
            initial={{ name: q.trim() }}
            onSubmit={(v) => create.mutate(v)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default NewPrescription;
