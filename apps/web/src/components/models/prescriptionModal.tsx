import { useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { Button } from "@/components/ui/button";
import PrescriptionPreview from "@/components/prescription/prescriptionPreview";
import { Printer } from "lucide-react";
import type { Medicine } from "@/components/prescription/medicineList";

interface PrescriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  doctor: DoctorProfileDetails;
  patient: {
    name: string;
    phone?: string;
    age?: string | number;
    gender?: string;
    diagnosis: string;
  };
  medicines: Medicine[];
  issuedOn?: string;
}

const PrescriptionModal = ({
  isOpen,
  onClose,
  doctor,
  patient,
  medicines,
  issuedOn,
}: PrescriptionModalProps) => {
  const printRef = useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({ contentRef: printRef });

  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 bg-foreground/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="max-w-2xl w-full max-h-[90vh] flex flex-col bg-background rounded-lg shadow-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-1 overflow-auto p-4">
          <div ref={printRef}>
            <PrescriptionPreview
              doctor={doctor}
              patient={patient}
              medicines={medicines}
              issuedOn={issuedOn}
            />
          </div>
        </div>
        <div className="flex justify-center gap-3 p-4 border-t border-border bg-background">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={handlePrint}>
            <Printer className="w-4 h-4" />
            Print
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PrescriptionModal;