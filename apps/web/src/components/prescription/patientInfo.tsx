import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Autocomplete } from "@/components/ui/autocomplete";
import { User, Phone, Stethoscope, BabyIcon } from "lucide-react";

const GENDER_OPTIONS = [
  { id: 1, value: "Male", label: "Male" },
  { id: 2, value: "Female", label: "Female" },
  { id: 3, value: "Other", label: "Other" },
  { id: 4, value: "Prefer not to say", label: "Prefer not to say" },
];

interface PatientInfoProps {
  data: {
    name: string;
    phone?: string;
    age?: number | string;
    gender?: string;
    diagnosis: string;
  };
  onChange: (data: PatientInfoProps["data"]) => void;
}

const PatientInfo = ({ data, onChange }: PatientInfoProps) => {
  const handleChange = (field: keyof typeof data, value: string) => {
    const optional = field === "phone" || field === "age" || field === "gender";
    onChange({ ...data, [field]: optional && value === "" ? undefined : value });
  };

  return (
    <div className="bg-card rounded-xl border border-border p-4 md:p-6">
      <h3 className="text-base md:text-lg font-semibold text-foreground mb-4 md:mb-6 flex items-center gap-2">
        <User className="w-4 h-4 md:w-5 md:h-5 text-primary" />
        Patient Information
      </h3>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="patientName" className="text-sm md:text-base">
            Patient Name <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="patientName"
              placeholder="Enter patient name"
              value={data.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className="pl-10"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone" className="text-sm md:text-base">
            Phone Number
          </Label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="phone"
              placeholder="07X XXX XXXX"
              value={data.phone ?? ""}
              onChange={(e) => handleChange("phone", e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="age" className="text-sm md:text-base">
            Age
          </Label>
          <div className="relative">
            <BabyIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="age"
              placeholder="Patient age"
              value={data.age ?? ""}
              onChange={(e) => handleChange("age", e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="gender" className="text-sm md:text-base">
            Gender
          </Label>
          <div className="relative">
            {/* <Users2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none z-10" /> */}
            <div className="">
              <Autocomplete
                options={GENDER_OPTIONS}
                value={data.gender ?? ""}
                onChange={(id) => {
                  const opt = GENDER_OPTIONS.find((o) => o.id === id);
                  if (opt) handleChange("gender", opt.value);
                }}
                onInputChange={(val) => handleChange("gender", val)}
                placeholder="Select or type gender"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="diagnosis" className="text-sm md:text-base">
            Diagnosis{" "}
          </Label>
          <div className="relative">
            <Stethoscope className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Textarea
              id="diagnosis"
              placeholder="Enter diagnosis"
              value={data.diagnosis}
              onChange={(e) => handleChange("diagnosis", e.target.value)}
              className="pl-10 min-h-20 resize-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientInfo;
