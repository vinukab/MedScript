import { forwardRef } from "react";
import type { Medicine } from "./medicineList";

interface PrescriptionPreviewProps {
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

const PrescriptionPreview = forwardRef<
  HTMLDivElement,
  PrescriptionPreviewProps
>(({ doctor, patient, medicines, issuedOn }, ref) => {
  const today = issuedOn || new Date().toLocaleDateString("en-GB");
  console.log("Rendering PrescriptionPreview with medicines:", medicines);
  console.log("Doctor Info:", doctor);

  return (
    <div
      ref={ref}
      className="prescription-container bg-white mx-auto flex flex-col print:shadow-none"
      style={{
        width: "80mm",
        minHeight: "150mm",
        padding: "8px",
        fontFamily: "'Inter', sans-serif",
        fontSize: "12px",
        lineHeight: "1.4",
        color: "#000",
      }}
    >
      <div className="prescription-content grow">
        {/* Header */}
        <div className="text-center" style={{
          borderBottom: "2px solid #2d8a79",
          paddingBottom: "10px",
          marginBottom: "10px"
        }}>
          <h2 style={{
            fontSize: "16px",
            fontWeight: "700",
            margin: "0 0 4px 0",
            lineHeight: "1.3"
          }}>
            {`${doctor.name}${doctor.qualification ? `, ${doctor.qualification}` : ""
              }`}
          </h2>
          <p style={{
            fontSize: "12px",
            margin: "2px 0",
            color: "#555"
          }}>
            SLMC Reg. No: {doctor.medical_reg_no}
          </p>
          <p style={{
            fontSize: "12px",
            margin: "2px 0",
            color: "#555"
          }}>
            {doctor.hospital_or_clinic_name}
          </p>
          <p style={{
            fontSize: "12px",
            margin: "2px 0",
            color: "#555"
          }}>
            {doctor.hospital_or_clinic_address}
          </p>
          <p style={{
            fontSize: "12px",
            margin: "4px 0 0 0",
            color: "#555"
          }}>
            Date: {today}
          </p>
        </div>

        {/* Patient Info */}
        <div style={{
          marginBottom: "10px",
          paddingBottom: "8px",
          borderBottom: "1px dashed #ccc"
        }}>
          <p style={{ fontSize: "10px", margin: "0 0 4px 0", color: "#888", letterSpacing: "0.5px" }}>
            Name: <strong style={{ color: "#000", fontSize: "12px" }}>{patient.name || "—"}</strong>
          </p>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }} className="grid grid-cols-3">
            <p style={{ fontSize: "11px", margin: "0", color: "#444" }}>
              {[patient.age ? `Age: ${patient.age}` : null, patient.gender].filter(Boolean).join("  |  ") || ""}
            </p>
            {patient.phone && (
              <p style={{ fontSize: "11px", margin: "0", color: "#666" }}>
                Tel: {patient.phone}
              </p>
            )}
          </div>
        </div>

        {/* Diagnosis */}
        <div style={{ marginBottom: "10px" }}>
          <p style={{
            fontSize: "11px",
            margin: "0 0 2px 0",
            color: "#666"
          }}>
            Diagnosis:
          </p>
          <p style={{
            fontSize: "13px",
            fontWeight: "500",
            margin: "0",
            lineHeight: "1.4"
          }}>
            {patient.diagnosis || "—"}
          </p>
        </div>

        {/* Prescription */}
        <div style={{ marginBottom: "12px" }}>
          <p style={{
            fontSize: "18px",
            fontWeight: "700",
            color: "#2d8a79",
            margin: "0 0 8px 0"
          }}>
            Rx:
          </p>
          {medicines.length > 0 ? (
            <table style={{
              width: "100%",
              borderCollapse: "collapse"
            }}>
              <tbody>
                {medicines.map((medicine, index) => (
                  <tr key={medicine.id} style={{
                    borderBottom: "1px solid #e5e5e5"
                  }}>
                    <td style={{
                      padding: "6px 4px 6px 0",
                      fontSize: "11px",
                      color: "#666",
                      width: "20px",
                      verticalAlign: "top"
                    }}>
                      {index + 1}.
                    </td>
                    <td style={{
                      padding: "6px 0",
                      verticalAlign: "top"
                    }}>
                      <div style={{
                        fontSize: "13px",
                        fontWeight: "500",
                        marginBottom: "2px",
                        lineHeight: "1.3"
                      }}>
                        {medicine.name}
                      </div>
                      {/* Dosage Line */}
                      {(medicine.dosage || medicine.unit) && (
                        <div style={{
                          fontSize: "11px",
                          color: "#666"
                        }}>
                          Dosage : {medicine.dosage || ""} {medicine.unit || ""}
                        </div>
                      )}
                      <div style={{
                        fontSize: "11px",
                        color: "#666",
                        lineHeight: "1.4"
                      }}>
                        {medicine.frequency} {(medicine.frequency && medicine.duration) && "×"} {medicine.duration}
                        {medicine.instructions && ` • ${medicine.instructions}`}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{
              fontSize: "12px",
              color: "#999",
              fontStyle: "italic",
              margin: "0"
            }}>
              No medicines prescribed
            </p>
          )}
        </div>
      </div>

      {/* Signature */}
      <div style={{
        textAlign: "right",
        paddingTop: "16px",
        marginTop: "auto"
      }}>
        <div style={{ display: "inline-block", textAlign: "center" }}>
          {/* Stamp Area */}
          <div style={{
            width: "140px",
            height: "150px",
            marginBottom: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#999",
            fontSize: "10px"
          }}>
          </div>
          {/* Signature Line */}
          <div style={{
            width: "155px",
            borderBottom: "1px solid #000",
            marginBottom: "4px"
          }}></div>
          <p style={{
            fontSize: "12px",
            fontWeight: "500",
            margin: "0"
          }}>
            Doctor's Signature & Stamp
          </p>
        </div>
      </div>
    </div>
  );
});

PrescriptionPreview.displayName = "PrescriptionPreview";

export default PrescriptionPreview;
