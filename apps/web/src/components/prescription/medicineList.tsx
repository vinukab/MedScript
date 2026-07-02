import { Pill, Trash2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface Medicine {
  id: number;
  medicine_id: number | null;
  name: string;
  dosage: number | undefined;
  unit: string;
  frequency: string;
  duration: string;
  instructions: string;
}

interface MedicineListProps {
  medicines: Medicine[];
  onRemove: (id: number) => void;
  onEdit: (id: number) => void;
}

const MedicineList = ({ medicines, onRemove, onEdit }: MedicineListProps) => {
  if (medicines.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Pill className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm md:text-base">No medicines added yet</p>
        <p className="text-xs md:text-sm">
          Click "Add Medicine" to get started
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {medicines.map((medicine, index) => (
        <div
          key={medicine.id}
          className="flex items-start gap-3 md:gap-4 p-3 md:p-4 bg-secondary/50 rounded-lg border border-border group hover:border-primary/30 transition-colors"
        >
          <div className="w-6 h-6 md:w-8 md:h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 text-primary font-semibold text-xs md:text-sm">
            {index + 1}
          </div>

          <div className="flex-1 min-w-0">
            <div className="text-sm md:text-base font-medium text-foreground">
              {medicine.name}
            </div>
            <div className="text-xs md:text-sm text-muted-foreground mt-1">
              {medicine.frequency && (
                <span className="inline-flex items-center gap-1 bg-primary/10 text-primary px-2 py-0.5 rounded mr-2">
                  {medicine.frequency}
                </span>
              )}
              <span>{medicine.duration}</span>
            </div>
            {medicine.instructions && (
              <div className="text-xs md:text-sm text-muted-foreground mt-1 italic">
                {medicine.instructions}
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(medicine.id)}
              className="opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary/10 text-primary"
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onRemove(medicine.id)}
              className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MedicineList;
