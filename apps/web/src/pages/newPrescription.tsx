import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import PatientInfo from "@/components/prescription/patientInfo";
import MedicineList, {
  type Medicine,
} from "@/components/prescription/medicineList";
import AddMedicineForm from "@/components/prescription/addMedicineForm";
import PrescriptionPreview from "@/components/prescription/prescriptionPreview";
import PrescriptionModal from "@/components/models/prescriptionModal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Plus,
  Eye,
  Printer,
  Save,
  ChevronLeft,
  ChevronRight,
  FileText,
  Pill,
  ClipboardList,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import api from "@/lib/api";
import { useReactToPrint } from "react-to-print";

const steps = [
  { id: 1, label: "Patient Info", icon: FileText },
  { id: 2, label: "Medicines", icon: Pill },
  { id: 3, label: "Review", icon: ClipboardList },
];

const NewPrescription = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const printRef = useRef<HTMLDivElement>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [showAddMedicine, setShowAddMedicine] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const handlePrint = useReactToPrint({ contentRef: printRef });
  const [isSaving, setIsSaving] = useState(false);

  const [patientData, setPatientData] = useState<{
    name: string;
    phone?: string;
    age?: string | number;
    gender?: string;
    diagnosis: string;
  }>({
    name: "",
    phone: undefined,
    age: undefined,
    gender: undefined,
    diagnosis: "",
  });

  const [medicines, setMedicines] = useState<Medicine[]>([]);
  // const [advice, setAdvice] = useState("");
  // const [followUp, setFollowUp] = useState("");
  const [prescription_id, setPrescriptionId] = useState<number | null>(null);

  const handleAddMedicine = (medicine: Medicine) => {
    if (editingMedicine) {
      // Update existing medicine
      setMedicines((prev) =>
        prev.map((m) =>
          m.id === editingMedicine.id ? { ...medicine, id: m.id } : m
        )
      );
      setEditingMedicine(null);
    } else {
      // Add new medicine if no matching id
      if (!medicines.some((m) => m.id === medicine.id)) {
        const newMedicine: Medicine = {
          ...medicine
        };
        setMedicines((prev) => [...prev, newMedicine]);
      }
      else {
        // If id exists, update that medicine
        setMedicines((prev) =>
          prev.map((m) =>
            m.id === medicine.id ? { ...medicine } : m
          )
        );
        // notify user
        toast({
          title: "Medicine Updated",
          description: `The medicine "${medicine.name}" has been updated.`,
        });
      }
    }
    setShowAddMedicine(false);
  };

  const handleEditMedicine = (id: number) => {
    const medicine = medicines.find((m) => m.id === id);
    if (medicine) {
      setEditingMedicine(medicine);
      setShowAddMedicine(true);
    }
  };

  const handleRemoveMedicine = (id: number) => {
    setMedicines((prev) => prev.filter((m) => m.id !== id));
  };

  const handleCancelForm = () => {
    setShowAddMedicine(false);
    setEditingMedicine(null);
  };

  const handleSave = async () => {
    setIsSaving(true);
    // Prescription create or update
    try {
      const new_pres_id = await saveState(prescription_id, setPrescriptionId, patientData);
      // attach medicines
      for (const medicine of medicines) {
        const itemData = {
          medicine_id: medicine.medicine_id,
          temporary_medicine: medicine.name,
          dosage: medicine.dosage,
          unit: medicine.unit,
          frequency: medicine.frequency,
          duration: medicine.duration,
          instructions: medicine.instructions,
        };
        await api.post(`/prescriptions/${new_pres_id}/items`, { ...itemData });
      }
      toast({
        title: "Prescription Saved",
        description: `Prescription for ${patientData.name} has been saved successfully.`,
      });
      navigate("/dashboard");
    } catch (error) {
      console.error("Error saving prescription:", error);
      toast({
        title: "Error",
        description:
          "There was an error saving the prescription. Please try again.",
        variant: "destructive",
      });
    }
    finally {
      setIsSaving(false);
    }
  };

  const canProceed = (step: number) => {
    if (step === 1) {
      return patientData.name;
    }
    if (step === 2) {
      return medicines.length > 0;
    }
    return true;
  };

  const canAccessStep = (stepId: number) => {
    // Step 1 is always accessible
    if (stepId === 1) return true;

    // For any other step, all previous steps must be able to proceed
    for (let i = 1; i < stepId; i++) {
      if (!canProceed(i)) return false;
    }
    return true;
  };

  return (
    <>
      <main>
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 md:mb-8">
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-foreground">
                New Prescription
              </h1>
              <p className="text-sm md:text-base text-muted-foreground">
                Create a new prescription for your patient
              </p>
            </div>
            <div className="flex gap-2 md:gap-3">
              <Button
                variant="outline"
                onClick={() => setShowPreview(true)}
                className="text-sm md:text-base"
              >
                <Eye className="w-4 h-4" />
                <span className="hidden sm:inline">Preview</span>
              </Button>
            </div>
          </div>

          {/* Steps Indicator */}
          <div className="flex items-center justify-center mb-6 md:mb-8 overflow-x-auto">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <button
                  onClick={() => canAccessStep(step.id) && setCurrentStep(step.id)}
                  disabled={!canAccessStep(step.id)}
                  className={cn(
                    "flex items-center gap-2 px-3 md:px-4 py-2 rounded-lg transition-colors whitespace-nowrap",
                    currentStep === step.id
                      ? "bg-primary text-primary-foreground"
                      : currentStep > step.id
                        ? "bg-success/10 text-success"
                        : canAccessStep(step.id)
                          ? "bg-secondary text-muted-foreground hover:bg-secondary/80 cursor-pointer"
                          : "bg-secondary/50 text-muted-foreground/50 cursor-not-allowed"
                  )}
                >
                  <step.icon className="w-4 h-4" />
                  <span className="hidden sm:inline font-medium text-sm md:text-base">
                    {step.label}
                  </span>
                </button>
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      "w-8 md:w-12 h-0.5 mx-1 md:mx-2",
                      currentStep > step.id ? "bg-success" : "bg-border"
                    )}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Step Content */}
          {currentStep === 1 && (
            <PatientInfo data={patientData} onChange={setPatientData} />
          )}

          {currentStep === 2 && (
            <div className="bg-card rounded-xl border border-border p-4 md:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                  <Pill className="w-5 h-5 text-primary" />
                  Medicines ({medicines.length})
                </h3>
                {!showAddMedicine && (
                  <Button
                    onClick={() => setShowAddMedicine(true)}
                    className="w-full sm:w-auto"
                  >
                    <Plus className="w-4 h-4" />
                    Add Medicine
                  </Button>
                )}
              </div>

              {showAddMedicine ? (
                <AddMedicineForm
                  onAdd={handleAddMedicine}
                  onCancel={handleCancelForm}
                  editData={editingMedicine || undefined}
                />
              ) : (
                <MedicineList
                  medicines={medicines}
                  onRemove={handleRemoveMedicine}
                  onEdit={handleEditMedicine}
                />
              )}
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <PrescriptionPreview
                ref={printRef}
                doctor={
                  user || {
                    name: "Dr.",
                    medical_reg_no: "",
                    hospital_or_clinic_name: "",
                  }
                }
                patient={patientData}
                medicines={medicines}
              />
            </div>
          )}

          {/* Navigation */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-between mt-6 md:mt-8">
            <Button
              variant="outline"
              onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
              disabled={currentStep === 1}
              className="w-full sm:w-auto"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>

            {currentStep < 3 ? (
              <Button
                onClick={() => setCurrentStep((prev) => Math.min(3, prev + 1))}
                disabled={!canProceed(currentStep)}
                className="w-full sm:w-auto"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <Button
                  variant="outline"
                  onClick={handlePrint}
                  className="w-full sm:w-auto"
                >
                  <Printer className="w-4 h-4" />
                  Print
                </Button>
                <Button
                  variant="hero"
                  onClick={handleSave}
                  className="w-full sm:w-auto"
                  disabled={isSaving}
                >
                  <Save className="w-4 h-4" />
                  {isSaving ? "Saving..." : "Save Prescription"}
                </Button>
              </div>
            )}
          </div>
        </div>
      </main >

      <PrescriptionModal
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        doctor={
          user || {
            name: "Dr. ",
            medical_reg_no: "",
            hospital_or_clinic_name: "",
          }
        }
        patient={patientData}
        medicines={medicines}
      />
    </>
  );
};

export default NewPrescription;
async function saveState(
  prescription_id: number | null,
  setPrescriptionId: React.Dispatch<React.SetStateAction<number | null>>,
  patientData: {
    name: string;
    phone?: string;
    age?: string | number;
    gender?: string;
    diagnosis: string;
  }
): Promise<number | null> {
  let id: number | null = prescription_id;
  if (!id) {
    // Create new prescription
    const response = await api.post("/prescriptions", {});
    setPrescriptionId(response.data.prescription_id);
    id = response.data.prescription_id;
  }
  // upsert patient
  const patientResponse = await api.put(`/patients`, {
    patient_name: patientData.name,
    patient_phone: patientData.phone,
    patient_age: patientData.age,
    patient_gender: patientData.gender,
  });
  const patient_id = patientResponse.data.patient_id;
  if (!patient_id) {
    throw new Error("Failed to create or update patient.");
  }
  // update prescription
  await api.put(`/prescriptions/${id}`, {
    patient_id,
    diagnosis: patientData.diagnosis,
  });
  // issue the prescription
  await api.post(`/prescriptions/${id}/issue`);
  return id;
}
