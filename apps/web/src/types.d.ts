type MedicineDetails = {
  medicine_id: number;
  medicine_name: string;
  strength?: string;
  strength_unit?: string;
  form?: string;// e.g., tablet, syrup
  manufacturer?: string;
  description?: string;
}

type PrescriptionItem = {
  medicine_name: string;
  strength?: string;
  strength_unit?: string;
  form?: string;
  manufacturer?: string;
  description?: string;
  dosage: number | undefined;
  dosage_unit: string;
  frequency: string;
  duration: string;
  instructions: string;
}

type Prescription = {
  doctor_name: string;
  primary_qualification?: string;
  medical_reg_no: string;
  registration_council: string;
  hospital_or_clinic_name?: string;
  hospital_or_clinic_address?: string;
  hospital_or_clinic_phone?: string;
  diagnosis?: string;
  issued_at?: string;
  patient_name?: string;
  patient_phone?: string;
  patient_age?: number;
  patient_gender?: string;
  item_list?: PrescriptionItem[];
}

type PrescriptionSummary = {
  prescription_id: number;
  patient_name: string;
  patient_phone: string;
  patient_age?: number;
  diagnosis?: string;
  issued_at: string;
}

type DoctorProfileDetails = {
  name: string;
  medical_reg_no: string;
  hospital_or_clinic_name?: string;
  hospital_or_clinic_address?: string;
  phone_number?: string;
  qualification?: string;
  email?: string;
}

type DoctorProfile = DoctorProfileDetails & {
  email: string;
  password: string;
}