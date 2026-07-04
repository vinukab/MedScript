import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export interface PatientFormValues {
  name: string;
  phone?: string;
  dob?: string;
  sex?: "male" | "female" | "other";
  notes?: string;
  noKnownAllergies?: boolean;
}

// SL practice records age, not date of birth. We capture age but store an
// approximate DOB (today − age years) so the record stays accurate as the
// patient ages, and display age back everywhere.
export function ageFromDob(dob?: string | null): string {
  if (!dob) return "";
  const b = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age--;
  return age >= 0 ? String(age) : "";
}
function dobFromAge(age: string): string | undefined {
  const n = parseInt(age, 10);
  if (!Number.isFinite(n) || n < 0 || n > 150) return undefined;
  const d = new Date();
  d.setFullYear(d.getFullYear() - n);
  return d.toISOString().split("T")[0];
}

export function PatientForm({
  initial,
  submitLabel,
  submitting,
  onSubmit,
}: {
  initial?: Partial<PatientFormValues>;
  submitLabel: string;
  submitting?: boolean;
  onSubmit: (values: PatientFormValues) => void;
}) {
  const [v, setV] = useState({
    name: initial?.name ?? "",
    phone: initial?.phone ?? "",
    age: ageFromDob(initial?.dob),
    sex: initial?.sex,
    notes: initial?.notes ?? "",
    noKnownAllergies: initial?.noKnownAllergies ?? false,
  });
  const set = <K extends keyof typeof v>(k: K, val: (typeof v)[K]) =>
    setV((p) => ({ ...p, [k]: val }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          name: v.name.trim(),
          phone: v.phone?.trim() || undefined,
          dob: dobFromAge(v.age),
          sex: v.sex,
          notes: v.notes?.trim() || undefined,
          noKnownAllergies: v.noKnownAllergies,
        });
      }}
      className="space-y-4"
    >
      <div className="space-y-1.5">
        <Label htmlFor="name">Full name</Label>
        <Input id="name" value={v.name} onChange={(e) => set("name", e.target.value)} required />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" value={v.phone} onChange={(e) => set("phone", e.target.value)} placeholder="07XXXXXXXX" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="age">Age</Label>
          <Input
            id="age"
            type="number"
            min={0}
            max={150}
            value={v.age}
            onChange={(e) => set("age", e.target.value)}
            placeholder="years"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="sex">Sex</Label>
        <select
          id="sex"
          value={v.sex ?? ""}
          onChange={(e) => set("sex", (e.target.value || undefined) as (typeof v)["sex"])}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">Not specified</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" value={v.notes} onChange={(e) => set("notes", e.target.value)} rows={2} />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={!!v.noKnownAllergies}
          onChange={(e) => set("noKnownAllergies", e.target.checked)}
        />
        No known drug allergies (reviewed)
      </label>

      <Button type="submit" variant="hero" className="w-full" disabled={submitting || !v.name.trim()}>
        {submitting ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}
