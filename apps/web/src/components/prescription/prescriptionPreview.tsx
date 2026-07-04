import { forwardRef } from "react";
import type { DoctorProfileResponse, PrescriptionItemResponse } from "@medscript/contracts";

interface PrescriptionPreviewProps {
  doctor: DoctorProfileResponse;
  patient: { name: string; phone: string | null; dob: string | null; sex: string | null };
  diagnosis: string | null;
  items: PrescriptionItemResponse[];
  issuedOn?: string | null;
}

function ageFromDob(dob: string | null): string {
  if (!dob) return "";
  const b = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age--;
  return age >= 0 ? String(age) : "";
}

/** Printable prescription (80mm receipt layout). Rendered off-screen and sent to
 *  the printer via react-to-print on the detail page. */
export const PrescriptionPreview = forwardRef<HTMLDivElement, PrescriptionPreviewProps>(
  ({ doctor, patient, diagnosis, items, issuedOn }, ref) => {
    const date = (issuedOn ? issuedOn.split("T")[0] : new Date().toISOString().split("T")[0]);
    const age = ageFromDob(patient.dob);

    return (
      <div
        ref={ref}
        className="bg-white mx-auto flex flex-col print:shadow-none"
        style={{
          width: "80mm",
          minHeight: "150mm",
          padding: "8px",
          fontFamily: "'Inter', sans-serif",
          fontSize: "12px",
          lineHeight: 1.4,
          color: "#000",
        }}
      >
        <div className="grow">
          {/* Letterhead */}
          <div style={{ textAlign: "center", borderBottom: "2px solid #2d8a79", paddingBottom: 10, marginBottom: 10 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 4px 0" }}>
              {doctor.name}
              {doctor.qualification ? `, ${doctor.qualification}` : ""}
            </h2>
            <p style={{ fontSize: 12, margin: "2px 0", color: "#555" }}>
              {doctor.registrationCouncil ?? "SLMC"} Reg. No: {doctor.medicalRegNo}
            </p>
            {doctor.hospitalOrClinicName && (
              <p style={{ fontSize: 12, margin: "2px 0", color: "#555" }}>{doctor.hospitalOrClinicName}</p>
            )}
            {doctor.hospitalOrClinicAddress && (
              <p style={{ fontSize: 12, margin: "2px 0", color: "#555" }}>{doctor.hospitalOrClinicAddress}</p>
            )}
            <p style={{ fontSize: 12, margin: "4px 0 0 0", color: "#555" }}>Date: {date}</p>
          </div>

          {/* Patient */}
          <div style={{ marginBottom: 10, paddingBottom: 8, borderBottom: "1px dashed #ccc" }}>
            <p style={{ fontSize: 10, margin: "0 0 4px 0", color: "#888" }}>
              Name: <strong style={{ color: "#000", fontSize: 12 }}>{patient.name || "—"}</strong>
            </p>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <p style={{ fontSize: 11, margin: 0, color: "#444" }}>
                {[age && `Age: ${age}`, patient.sex].filter(Boolean).join("  |  ")}
              </p>
              {patient.phone && <p style={{ fontSize: 11, margin: 0, color: "#666" }}>Tel: {patient.phone}</p>}
            </div>
          </div>

          {/* Diagnosis */}
          <div style={{ marginBottom: 10 }}>
            <p style={{ fontSize: 11, margin: "0 0 2px 0", color: "#666" }}>Diagnosis:</p>
            <p style={{ fontSize: 13, fontWeight: 500, margin: 0 }}>{diagnosis || "—"}</p>
          </div>

          {/* Rx */}
          <div style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 18, fontWeight: 700, color: "#2d8a79", margin: "0 0 8px 0" }}>Rx:</p>
            {items.length > 0 ? (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <tbody>
                  {items.map((it, i) => (
                    <tr key={it.id} style={{ borderBottom: "1px solid #e5e5e5" }}>
                      <td style={{ padding: "6px 4px 6px 0", fontSize: 11, color: "#666", width: 20, verticalAlign: "top" }}>
                        {i + 1}.
                      </td>
                      <td style={{ padding: "6px 0", verticalAlign: "top" }}>
                        <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 2 }}>{it.freeTextDrug}</div>
                        {(it.dose || it.doseUnit) && (
                          <div style={{ fontSize: 11, color: "#666" }}>
                            Dosage: {it.dose ?? ""} {it.doseUnit ?? ""}
                          </div>
                        )}
                        <div style={{ fontSize: 11, color: "#666" }}>
                          {[it.frequency, it.route, it.duration].filter(Boolean).join(" · ")}
                          {it.instructions && ` • ${it.instructions}`}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ fontSize: 12, color: "#999", fontStyle: "italic", margin: 0 }}>No medicines prescribed</p>
            )}
          </div>
        </div>

        {/* Signature */}
        <div style={{ textAlign: "right", paddingTop: 16, marginTop: "auto" }}>
          <div style={{ display: "inline-block", textAlign: "center" }}>
            {/* Stamp area */}
            <div
              style={{
                width: 140,
                height: 150,
                marginBottom: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#999",
                fontSize: 10,
              }}
            />
            <div style={{ width: 155, borderBottom: "1px solid #000", marginBottom: 4 }} />
            <p style={{ fontSize: 12, fontWeight: 500, margin: 0 }}>Doctor's Signature &amp; Stamp</p>
          </div>
        </div>
      </div>
    );
  },
);

PrescriptionPreview.displayName = "PrescriptionPreview";
