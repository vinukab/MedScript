import { FileText, Eye, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useMemo, useRef } from "react";
import { useReactToPrint } from "react-to-print";
import api from "@/lib/api";
import type { Medicine } from "../prescription/medicineList";
import PrescriptionModal from "@/components/models/prescriptionModal";
import PrescriptionPreview from "@/components/prescription/prescriptionPreview";

interface RecentPrescriptionsProps {
  searchQuery?: string;
}

const buildMedicineDisplayName = (item: PrescriptionItem) => {
  const baseName = (item.medicine_name || "").trim();
  const strengthInfo = [item.strength, item.strength_unit].filter(Boolean).join("");
  const details = [strengthInfo, item.form].filter(Boolean).join(" ").trim();

  if (!details) return baseName;
  // Avoid duplicate formatting if backend already returns a decorated name.
  if (baseName.includes(" - ")) return baseName;
  return `${baseName} - ${details}`;
};

const mapPrescriptionItemToMedicine = (item: PrescriptionItem, index: number): Medicine => ({
  id: index,
  medicine_id: null,
  name: buildMedicineDisplayName(item),
  dosage: item.dosage,
  unit: item.dosage_unit,
  frequency: item.frequency,
  duration: item.duration,
  instructions: item.instructions,
});


let prescriptionsCache: PrescriptionSummary[] | null = null;

const RecentPrescriptions = ({
  searchQuery = "",
}: RecentPrescriptionsProps) => {
  const [prescriptions, setPrescriptions] = useState<PrescriptionSummary[]>(
    prescriptionsCache ?? []
  );
  const [showPreview, setShowPreview] = useState(false);
  const [doctorData, setDoctorData] = useState<DoctorProfileDetails | null>(
    null
  );
  const [patientData, setPatientData] = useState({
    name: "",
    phone: "",
    age: "" as string | number,
    gender: "",
    diagnosis: "",
  });
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [issuedOn, setIssuedOn] = useState<string | undefined>(undefined);

  const printRef = useRef<HTMLDivElement>(null);
  const [printData, setPrintData] = useState<{
    doctor: DoctorProfileDetails;
    patient: typeof patientData;
    medicines: Medicine[];
    issuedOn?: string;
  } | null>(null);

  const handlePrint = useReactToPrint({ contentRef: printRef });

  const filteredPrescriptions = useMemo(() => {
    if (!searchQuery.trim()) return prescriptions;

    const query = searchQuery.toLowerCase();
    return prescriptions.filter((prescription) => {
      const patientName = prescription.patient_name?.toLowerCase() || "";
      const diagnosis = prescription.diagnosis?.toLowerCase() || "";
      const patientAge = prescription.patient_age?.toString() || "";

      return (
        patientName.includes(query) ||
        diagnosis.includes(query) ||
        patientAge.includes(query)
      );
    });
  }, [prescriptions, searchQuery]);

  useEffect(() => {
    async function fetchPrescription() {
      try {
        const res = await api.get<PrescriptionSummary[]>("/prescriptions", {
          params: { limit: 20 },
        });
        prescriptionsCache = res.data;
        setPrescriptions(res.data);
      } catch (error) {
        console.error("Failed to fetch prescriptions", error);
      }
    }
    fetchPrescription();
  }, []);

  const handleEyeClick = async (prescriptionId: number) => {
    try {
      const response = await api.get<Prescription>(
        `/prescriptions/${prescriptionId}`
      );
      const p = response.data;
      setDoctorData({
        name: p.doctor_name || "Dr. ",
        qualification: p.primary_qualification || "",
        medical_reg_no: p.medical_reg_no || "",
        hospital_or_clinic_name: p.hospital_or_clinic_name || "",
        hospital_or_clinic_address: p.hospital_or_clinic_address || "",
        phone_number: p.hospital_or_clinic_phone || "",
      });
      setPatientData({
        name: p.patient_name || "",
        phone: p.patient_phone || "",
        age: p.patient_age || "",
        gender: p.patient_gender || "",
        diagnosis: p.diagnosis || "",
      });
      setMedicines(
        p.item_list?.map(mapPrescriptionItemToMedicine) || []
      );
      setShowPreview(true);
      setIssuedOn(p.issued_at?.split("T")[0]);
    } catch (err) {
      console.error("Failed to fetch prescription details", err);
    }
  };

  const handlePrinterClick = async (prescriptionId: number) => {
    try {
      const response = await api.get<Prescription>(
        `/prescriptions/${prescriptionId}`
      );
      const p = response.data;

      const doctor = {
        name: p.doctor_name || "Dr. ",
        qualification: p.primary_qualification || "",
        medical_reg_no: p.medical_reg_no || "",
        hospital_or_clinic_name: p.hospital_or_clinic_name || "",
        hospital_or_clinic_address: p.hospital_or_clinic_address || "",
        phone_number: p.hospital_or_clinic_phone || "",
      };

      const patient = {
        name: p.patient_name || "",
        phone: p.patient_phone || "",
        age: p.patient_age || "",
        gender: p.patient_gender || "",
        diagnosis: p.diagnosis || "",
      };

      const meds = p.item_list?.map(mapPrescriptionItemToMedicine) || [];

      const issuedOn = p.issued_at?.split("T")[0]; // Extract date part

      // Set the print data and trigger print after a brief delay to ensure rendering
      setPrintData({ doctor, patient, medicines: meds, issuedOn });
      setTimeout(() => {
        handlePrint();
      }, 100);
    } catch (err) {
      console.error("Failed to fetch prescription details", err);
    }
  };

  return (
    <div className="bg-card rounded-xl border border-border">
      <div className="flex items-center justify-between p-6 border-b border-border">
        <h3 className="font-semibold text-foreground">Recent Prescriptions</h3>
      </div>

      <div className="divide-y divide-border">
        {filteredPrescriptions.length === 0 && searchQuery ? (
          <div className="p-8 text-center text-muted-foreground">
            <p className="text-sm">
              No prescriptions found for "{searchQuery}"
            </p>
          </div>
        ) : (
          filteredPrescriptions.map((prescription) => (
            <div
              key={prescription.prescription_id}
              className="flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors gap-3 md:gap-4"
            >
              <div className="flex items-center gap-3 md:gap-4 min-w-0 flex-1">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-foreground text-sm md:text-base truncate">
                    {prescription.patient_name}
                    {prescription.patient_age && (
                      <span className="text-xs md:text-sm text-muted-foreground ml-2">
                        • Age: {prescription.patient_age}
                      </span>
                    )}
                  </div>
                  <div className="text-xs md:text-sm text-muted-foreground truncate">
                    {prescription.diagnosis}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 md:gap-4 shrink-0">
                <div className="text-xs md:text-sm text-muted-foreground hidden md:block">
                  {prescription.issued_at?.split("T")[0]}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleEyeClick(prescription.prescription_id)}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() =>
                      handlePrinterClick(prescription.prescription_id)
                    }
                  >
                    <Printer className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Hidden component for direct printing */}
      <div className="hidden">
        {printData && (
          <div ref={printRef}>
            <PrescriptionPreview
              doctor={printData.doctor}
              patient={printData.patient}
              medicines={printData.medicines}
              issuedOn={printData.issuedOn}
            />
          </div>
        )}
      </div>

      <PrescriptionModal
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        doctor={
          doctorData || {
            name: "Dr. ",
            medical_reg_no: "",
            hospital_or_clinic_name: "",
          }
        }
        patient={patientData}
        medicines={medicines}
        issuedOn={issuedOn}
      />
    </div>
  );
};

export default RecentPrescriptions;
