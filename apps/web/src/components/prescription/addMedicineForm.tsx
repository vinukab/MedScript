import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Autocomplete } from "@/components/ui/autocomplete";
import type { AutocompleteOption } from "@/components/ui/autocomplete";
import { Pill, Plus, X, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Medicine } from "./medicineList";
import api from "@/lib/api";

interface AddMedicineFormProps {
  onAdd: (medicine: Medicine) => void;
  onCancel: () => void;
  editData?: Medicine;
}

const dummyFrequencies = [
  { id: 1, frequency: "Once Daily", description: "Take once per day" },
  { id: 2, frequency: "Bi (12 hrs)", description: "Take twice daily, 12 hours apart" },
  { id: 3, frequency: "TDS (8 hrs)", description: "Take three times daily, 8 hours apart" },
  { id: 4, frequency: "QDS (6 hrs)", description: "Take four times daily, 6 hours apart" },
  { id: 5, frequency: "Five times Daily", description: "Take five times per day" },
  { id: 6, frequency: "SOS", description: "As needed" },
];

const frequencyOptions = dummyFrequencies.map((freq) => ({
  id: freq.id,
  value: freq.id.toString(),
  label: freq.frequency,
  subtitle: freq.description,
}));

const instructionPresets = [
  "After meal",
  "Before meal",
  "With meal",
  "Empty stomach",
];

const dosageUnits = ["mg", "g", "μg", "ml", "capsules", "tablets"];
const dosageValues = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 850, 900, 950, 1000];


const medicineNameMapper = (med: MedicineDetails) => {
  const strengthInfo = [med.strength, med.strength_unit].filter(Boolean).join('');
  const details = [strengthInfo, med.form].filter(Boolean).join(' ');
  
  return {
    id: med.medicine_id,
    value: med.medicine_name,
    label: details ? `${med.medicine_name} - ${details}` : med.medicine_name,
    ...(med.manufacturer && { subtitle: `Manufacturer: ${med.manufacturer}` }),
  };
};

// Let's make options for each value for each unit
const dosageOptions = dosageValues.flatMap((value, index) =>
  dosageUnits.map((unit, unitIndex) => ({
    id: index * dosageUnits.length + unitIndex,
    value: `${value}${unit}`,
    label: `${value} ${unit}`,
  }))
);

const AddMedicineForm = ({
  onAdd,
  onCancel,
  editData,
}: AddMedicineFormProps) => {
  const [dosageInputValue, setDosageInputValue] = useState("");
  const [isEditingDosage, setIsEditingDosage] = useState(false);
  // Cache of the most recent search results for looking up details on selection
  const searchResultsCache = useRef<MedicineDetails[]>([]);
  const [formData, setFormData] = useState({
    id: Date.now(),
    medicine_id: null as number | null,
    name: "",
    dosage: undefined as number | undefined,
    unit: "",
    frequency_id: undefined as number | undefined,
    frequency: "",
    duration: "",
    instructions: "",
  });

  useEffect(() => {
    if (dosageInputValue) {
      // If dosage input value matches the pattern of (number unit) or (number only), try to parse it and update formData accordingly
      const match = dosageInputValue.match(/^([0-9.]+)\s*([a-zA-Z]*)$/);
      if (match) {
        const [, dosageNum, unit] = match;
        setFormData((prev) => ({
          ...prev,
          dosage: parseFloat(dosageNum),
          unit: unit,
        }));
      }else{
        // we set the text as unit
        setFormData((prev) => ({
          ...prev,
          dosage: undefined,
          unit: dosageInputValue,
        }));
      }
    }
  }, [dosageInputValue]);

  useEffect(() => {
    if (editData) {
      setFormData({
        id: editData.id,
        medicine_id: editData.medicine_id,
        name: editData.name,
        dosage: editData.dosage,
        unit: editData.unit,
        frequency_id: (editData as any).frequency_id,
        frequency: editData.frequency,
        duration: editData.duration,
        instructions: editData.instructions,
      });
    }
  }, [editData]);

  // Server-side medicine search for autocomplete
  const handleMedicineSearch = useCallback(
    async (query: string): Promise<AutocompleteOption[]> => {
      try {
        const response = await api.get("/medicines/search", {
          params: { q: query, limit: 20 },
        });
        const meds: MedicineDetails[] = response.data;
        searchResultsCache.current = meds;
        return meds.map(medicineNameMapper);
      } catch (error) {
        console.error("Error searching medicines:", error);
        return [];
      }
    },
    []
  );

  const getDosageOptions = (inputValue: string) => {
    const numericValue = inputValue.replace(/[^0-9.]/g, "");
    const presetOptions = dosageOptions;

    if (numericValue && parseFloat(numericValue)) {
      const customOptions = dosageUnits.map((unit, index) => ({
        id: 10000 + index,
        value: `${numericValue}${unit}`,
        label: `${numericValue} ${unit}`,
      }));

      const uniqueCustomOptions = customOptions.filter(
        (custom) => !presetOptions.some((preset) => preset.label === custom.label)
      );

      // Only add custom options if they don't exist in presets
      if (uniqueCustomOptions.length > 0) {
        return [...uniqueCustomOptions, ...presetOptions];
      }
    }

    return presetOptions;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Submitting form data:", formData);
    if (formData.medicine_id || formData.name) {
      onAdd(formData as Medicine);
    }
  };

  const isEditMode = !!editData;

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-primary/5 rounded-xl border border-primary/20 p-4 md:p-6"
    >
      <div className="flex items-center justify-between mb-4 md:mb-6">
        <h4 className="text-base md:text-lg font-semibold text-foreground flex items-center gap-2">
          <Pill className="w-4 h-4 md:w-5 md:h-5 text-primary" />
          {isEditMode ? "Edit Medicine" : "Add Medicine"}
        </h4>
        <Button type="button" variant="ghost" size="icon" onClick={onCancel}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Drug Name */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="drugName" className="text-sm md:text-base">
            Drug Name <span className="text-destructive">*</span>
          </Label>
          <Autocomplete
            onSearch={handleMedicineSearch}
            minSearchLength={1}
            value={
              formData.medicine_id !== null
                ? formData.name
                : formData.name
            }
            onChange={(id) => {
              // Find the selected medicine from cached search results
              const selectedMedicine = searchResultsCache.current.find(
                (med) => med.medicine_id === id
              );
              if (selectedMedicine) {
                setFormData((prev) => ({
                  ...prev,
                  name: medicineNameMapper(selectedMedicine).label,
                  medicine_id: id,
                }));
              }
            }}
            onInputChange={(value) => {
              // Clear id while user is typing to prevent malformed data
              setFormData((prev) => ({
                ...prev,
                name: value,
                medicine_id: null,
              }));
            }}
            placeholder="e.g., Paracetamol, Amoxicillin"
            className="w-full"
          />
        </div>

        {/* Dosage */}
        <div className="space-y-2">
          <Label className="text-sm md:text-base">Dosage</Label>
          <Autocomplete
            options={getDosageOptions(dosageInputValue)}
            value={
              !isEditingDosage && formData.dosage !== undefined && formData.unit
                ? `${formData.dosage} ${formData.unit}`
                : dosageInputValue
            }
            onChange={(id) => {
              // Find the selected dosage option by id
              const options = getDosageOptions(dosageInputValue);
              const selectedOption = options.find((opt) => opt.id === id);
              if (selectedOption) {
                const match = selectedOption.value.match(/^([0-9.]+)(.+)$/);
                if (match) {
                  const [, dosageNum, unit] = match;
                  setFormData((prev) => ({
                    ...prev,
                    dosage: parseFloat(dosageNum),
                    unit: unit,
                  }));
                  setDosageInputValue("");
                  setIsEditingDosage(false);
                }
              }
            }}
            onInputChange={(value) => {
              setDosageInputValue(value);
              setIsEditingDosage(true);
              setFormData((prev) => ({
                ...prev,
                dosage: undefined,
                unit: "",
              }));
            }}
            onFocusChange={(focused) => {
              if (focused && formData.dosage !== undefined && formData.unit && !isEditingDosage) {
                // When focused and has a value, show only the number for editing
                setDosageInputValue(formData.dosage.toString());
                setIsEditingDosage(true);
                // Clear dosage and unit to prevent submission with incomplete edits
                setFormData((prev) => ({
                  ...prev,
                  dosage: undefined,
                  unit: "",
                }));
              } else if (!focused) {
                // When blur, if there's no input value, exit editing mode
                if (!dosageInputValue || !dosageInputValue.trim()) {
                  setIsEditingDosage(false);
                  setDosageInputValue("");
                }
              }
            }}
            placeholder="e.g., 500mg"
            className="w-full"
          />
        </div>

        {/* Frequency */}
        <div className="space-y-2 md:col-span-2">
          <Label className="text-sm md:text-base">
            Frequency
          </Label>
          <Autocomplete
            options={frequencyOptions}
            value={
              formData.frequency_id !== undefined
                ? frequencyOptions.find((opt) => opt.id === formData.frequency_id)?.label || formData.frequency
                : formData.frequency
            }
            onChange={(id) => {
              // Find the selected frequency by id
              const selectedFrequency = dummyFrequencies.find(
                (freq) => freq.id === id
              );
              if (selectedFrequency) {
                setFormData((prev) => ({
                  ...prev,
                  frequency: selectedFrequency.frequency,
                  frequency_id: selectedFrequency.id,
                }));
              }
            }}
            onInputChange={(value) => {
              setFormData((prev) => ({
                ...prev,
                frequency: value,
                frequency_id: undefined,
              }));
            }}
            placeholder="e.g., Once Daily, TDS"
            className="w-full"
          />
        </div>

        {/* Duration */}
        <div className="space-y-2">
          <Label htmlFor="duration" className="text-sm md:text-base">
            Duration
          </Label>
          <div className="flex gap-2">
            <Input
              id="duration"
              type="number"
              placeholder="30"
              min="1"
              className="w-24"
              value={formData.duration.replace(/\D/g, "")}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  duration: e.target.value ? `${e.target.value} days` : "",
                }))
              }
            />
            <span className="flex items-center text-muted-foreground">
              days
            </span>
          </div>
        </div>

        {/* Instructions */}
        <div className="space-y-2 md:col-span-2">
          <Label className="text-sm md:text-base">Instructions</Label>
          <div className="flex flex-wrap gap-2">
            {instructionPresets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() =>
                  setFormData((prev) => ({ ...prev, instructions: preset }))
                }
                className={cn(
                  "px-3 py-1.5 text-sm rounded-lg border transition-colors",
                  formData.instructions === preset
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background border-border hover:border-primary/50"
                )}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6 pt-4 border-t border-border">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="w-full sm:w-auto"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={
            !formData.name
          }
          className="w-full sm:w-auto"
        >
          {isEditMode ? (
            <>
              <Save className="w-4 h-4" />
              Update Medicine
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              Add Medicine
            </>
          )}
        </Button>
      </div>
    </form>
  );
};

export default AddMedicineForm;
