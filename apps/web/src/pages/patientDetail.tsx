import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  ArrowLeft,
  Plus,
  X,
  Pencil,
  FilePlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { patientsApi } from "@/lib/apiClient";
import { PatientForm, ageFromDob } from "@/components/patients/PatientForm";
import { PatientHistory } from "@/components/patients/PatientHistory";

const PatientDetail = () => {
  const { id } = useParams();
  const patientId = Number(id);
  const { toast } = useToast();
  const qc = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const [substance, setSubstance] = useState("");
  const [reaction, setReaction] = useState("");
  const [severity, setSeverity] = useState<"" | "mild" | "moderate" | "severe">("");
  const [condition, setCondition] = useState("");

  const { data: patient, isLoading } = useQuery({
    queryKey: ["patient", patientId],
    queryFn: () => patientsApi.get(patientId),
    enabled: Number.isFinite(patientId),
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["patient", patientId] });
  const onErr = (e: any) =>
    toast({ title: "Something went wrong", description: e?.response?.data?.message });

  const edit = useMutation({
    mutationFn: (v: Parameters<typeof patientsApi.update>[1]) => patientsApi.update(patientId, v),
    onSuccess: () => {
      invalidate();
      setEditOpen(false);
      toast({ title: "Patient updated" });
    },
    onError: onErr,
  });
  const addAllergy = useMutation({
    mutationFn: () =>
      patientsApi.addAllergy(patientId, {
        substance: substance.trim(),
        reaction: reaction.trim() || undefined,
        severity: severity || undefined,
      }),
    onSuccess: () => {
      invalidate();
      setSubstance("");
      setReaction("");
      setSeverity("");
    },
    onError: onErr,
  });
  const removeAllergy = useMutation({
    mutationFn: (allergyId: string) => patientsApi.removeAllergy(patientId, allergyId),
    onSuccess: invalidate,
    onError: onErr,
  });
  const addCondition = useMutation({
    mutationFn: () => patientsApi.addCondition(patientId, { condition: condition.trim(), status: "active" }),
    onSuccess: () => {
      invalidate();
      setCondition("");
    },
    onError: onErr,
  });
  const setNkda = useMutation({
    mutationFn: (value: boolean) => patientsApi.update(patientId, { noKnownAllergies: value }),
    onSuccess: invalidate,
    onError: onErr,
  });

  if (isLoading) return <p className="text-muted-foreground">Loading…</p>;
  if (!patient) return <p className="text-muted-foreground">Patient not found.</p>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/dashboard/patients" className="text-sm text-muted-foreground flex items-center gap-1 hover:text-foreground">
          <ArrowLeft className="w-4 h-4" /> Patients
        </Link>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
            <Pencil className="w-4 h-4" /> Edit
          </Button>
          <Link to={`/dashboard/new?patientId=${patientId}`}>
            <Button variant="hero" size="sm">
              <FilePlus className="w-4 h-4" /> New prescription
            </Button>
          </Link>
        </div>
      </div>

      <div>
        <h1 className="text-2xl font-bold">{patient.name}</h1>
        <p className="text-muted-foreground text-sm">
          {[patient.phone, patient.sex, ageFromDob(patient.dob) && `Age ${ageFromDob(patient.dob)}`]
            .filter(Boolean)
            .join(" · ") || "No details"}
        </p>
      </div>

      {/* Safety banner */}
      {patient.allergies.length > 0 ? (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-4 h-4" /> Allergies
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {patient.allergies.map((a) => (
              <div key={a.id} className="flex items-center justify-between text-sm">
                <span>
                  <span className="font-medium">{a.substance}</span>
                  {a.severity && <span className="text-destructive"> · {a.severity}</span>}
                  {a.reaction && <span className="text-muted-foreground"> · {a.reaction}</span>}
                </span>
                <button onClick={() => removeAllergy.mutate(a.id)} className="text-muted-foreground hover:text-destructive">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : patient.noKnownAllergies ? (
        <div className="flex items-center gap-2 text-sm text-success bg-success/10 border border-success/30 rounded-md px-4 py-2">
          <ShieldCheck className="w-4 h-4" /> No known drug allergies (reviewed).
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 text-sm text-amber-600 bg-amber-500/10 border border-amber-500/30 rounded-md px-4 py-2">
          <span className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" /> No allergy information recorded.
          </span>
          <Button variant="ghost" size="sm" onClick={() => setNkda.mutate(true)}>
            Mark "none known"
          </Button>
        </div>
      )}

      {/* Add allergy */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Add allergy</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-2">
            <Input placeholder="Substance (e.g. Penicillin)" value={substance} onChange={(e) => setSubstance(e.target.value)} />
            <Input placeholder="Reaction (optional)" value={reaction} onChange={(e) => setReaction(e.target.value)} />
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as typeof severity)}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">Severity</option>
              <option value="mild">Mild</option>
              <option value="moderate">Moderate</option>
              <option value="severe">Severe</option>
            </select>
            <Button onClick={() => addAllergy.mutate()} disabled={!substance.trim() || addAllergy.isPending}>
              <Plus className="w-4 h-4" /> Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Conditions */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Conditions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {patient.conditions.length === 0 ? (
            <p className="text-sm text-muted-foreground">None recorded.</p>
          ) : (
            <ul className="space-y-1">
              {patient.conditions.map((c) => (
                <li key={c.id} className="text-sm">
                  {c.condition} <span className="text-muted-foreground">· {c.status}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="flex gap-2">
            <Input placeholder="Add a condition (e.g. Hypertension)" value={condition} onChange={(e) => setCondition(e.target.value)} />
            <Button onClick={() => addCondition.mutate()} disabled={!condition.trim() || addCondition.isPending}>
              <Plus className="w-4 h-4" /> Add
            </Button>
          </div>
        </CardContent>
      </Card>

      <PatientHistory patientId={patientId} />

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit patient</DialogTitle>
          </DialogHeader>
          <PatientForm
            submitLabel="Save changes"
            submitting={edit.isPending}
            initial={{
              name: patient.name,
              phone: patient.phone ?? undefined,
              dob: patient.dob ?? undefined,
              sex: patient.sex ?? undefined,
              notes: patient.notes ?? undefined,
              noKnownAllergies: patient.noKnownAllergies,
            }}
            onSubmit={(v) => edit.mutate(v)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PatientDetail;
