import api from "./api";
import type {
  MeResponse,
  DoctorProfileResponse,
  SubscriptionStatus,
  ListPatientsResponse,
  PatientResponse,
  PatientDetailResponse,
  PatientHistoryResponse,
  CreatePatientInput,
  UpdatePatientInput,
  CreateAllergyInput,
  AllergyResponse,
  CreateConditionInput,
  ConditionResponse,
  ListPrescriptionsResponse,
  PrescriptionResponse,
  CreatePrescriptionInput,
  UpdatePrescriptionInput,
  PrescriptionItemInput,
  PrescriptionItemResponse,
  IssuePrescriptionInput,
  SafetyReport,
  FormularySearchResponse,
  FormularyDrugDetail,
  ActivationFeeResponse,
  CheckoutResponse,
  ActivationStatusResponse,
} from "@medscript/contracts";

// Typed API surface over the shared contracts (ADR-2). Auth + refresh-on-401 are
// handled by the axios interceptors in use-auth.

const get = <T>(url: string, params?: unknown) =>
  api.get<T>(url, { params }).then((r) => r.data);
const post = <T>(url: string, body?: unknown) =>
  api.post<T>(url, body).then((r) => r.data);
const patch = <T>(url: string, body?: unknown) =>
  api.patch<T>(url, body).then((r) => r.data);
const del = (url: string) => api.delete(url).then((r) => r.data);

export const authApi = {
  me: () => get<MeResponse>("/auth/me"),
  profile: () => get<DoctorProfileResponse>("/auth/profile"),
};

export const subscriptionApi = {
  status: () => get<SubscriptionStatus>("/subscription/status"),
};

export const patientsApi = {
  list: (params?: { search?: string; cursor?: number; limit?: number }) =>
    get<ListPatientsResponse>("/patients", params),
  get: (id: number) => get<PatientDetailResponse>(`/patients/${id}`),
  history: (id: number, params?: { cursor?: number; limit?: number }) =>
    get<PatientHistoryResponse>(`/patients/${id}/history`, params),
  create: (body: CreatePatientInput) => post<PatientResponse>("/patients", body),
  update: (id: number, body: UpdatePatientInput) =>
    patch<PatientResponse>(`/patients/${id}`, body),
  remove: (id: number) => del(`/patients/${id}`),
  addAllergy: (id: number, body: CreateAllergyInput) =>
    post<AllergyResponse>(`/patients/${id}/allergies`, body),
  removeAllergy: (id: number, allergyId: string) =>
    del(`/patients/${id}/allergies/${allergyId}`),
  addCondition: (id: number, body: CreateConditionInput) =>
    post<ConditionResponse>(`/patients/${id}/conditions`, body),
};

export const prescriptionsApi = {
  list: (params?: { patientId?: number; status?: string; cursor?: number; limit?: number }) =>
    get<ListPrescriptionsResponse>("/prescriptions", params),
  get: (id: number) => get<PrescriptionResponse>(`/prescriptions/${id}`),
  create: (body: CreatePrescriptionInput) =>
    post<PrescriptionResponse>("/prescriptions", body),
  update: (id: number, body: UpdatePrescriptionInput) =>
    patch<PrescriptionResponse>(`/prescriptions/${id}`, body),
  addItem: (id: number, body: PrescriptionItemInput) =>
    post<PrescriptionItemResponse>(`/prescriptions/${id}/items`, body),
  removeItem: (id: number, itemId: string) =>
    del(`/prescriptions/${id}/items/${itemId}`),
  safety: (id: number) => get<SafetyReport>(`/prescriptions/${id}/safety`),
  issue: (id: number, body: IssuePrescriptionInput = {}) =>
    post<PrescriptionResponse>(`/prescriptions/${id}/issue`, body),
  cancel: (id: number) => post<PrescriptionResponse>(`/prescriptions/${id}/cancel`),
  remove: (id: number) => del(`/prescriptions/${id}`),
};

export const formularyApi = {
  search: (q: string, limit?: number) =>
    get<FormularySearchResponse>("/formulary", { q, limit }),
  get: (id: number) => get<FormularyDrugDetail>(`/formulary/${id}`),
};

export const paymentApi = {
  fee: () => get<ActivationFeeResponse>("/payment/activation-fee"),
  activateAccount: () => post<CheckoutResponse>("/payment/activate-account"),
  activationStatus: () => get<ActivationStatusResponse>("/payment/activation-status"),
};
