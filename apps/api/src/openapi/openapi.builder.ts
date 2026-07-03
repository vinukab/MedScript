import type { ZodTypeAny } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";
import * as contracts from "@medscript/contracts";

// The library's generic recurses too deep over our schema union; call it through
// a plain signature to keep the compiler happy without losing runtime behaviour.
const toJsonSchema = zodToJsonSchema as unknown as (
  schema: ZodTypeAny,
  opts: { target: "openApi3"; $refStrategy: "none" },
) => Record<string, unknown>;

// The DTO schemas to publish as OpenAPI components, generated straight from the
// zod contracts (ADR-2) so the docs can never drift from what the API validates.
const SCHEMAS: Record<string, ZodTypeAny> = {
  SignupInput: contracts.signupInput,
  LoginInput: contracts.loginInput,
  AuthTokenResponse: contracts.authTokenResponse,
  MeResponse: contracts.meResponse,
  VerifyEmailInput: contracts.verifyEmailInput,
  SubscriptionStatus: contracts.subscriptionStatus,
  CreatePatientInput: contracts.createPatientInput,
  UpdatePatientInput: contracts.updatePatientInput,
  PatientResponse: contracts.patientResponse,
  PatientDetailResponse: contracts.patientDetailResponse,
  ListPatientsResponse: contracts.listPatientsResponse,
  CreateAllergyInput: contracts.createAllergyInput,
  CreateConditionInput: contracts.createConditionInput,
  PatientHistoryResponse: contracts.patientHistoryResponse,
  CreatePrescriptionInput: contracts.createPrescriptionInput,
  UpdatePrescriptionInput: contracts.updatePrescriptionInput,
  PrescriptionItemInput: contracts.prescriptionItemInput,
  PrescriptionResponse: contracts.prescriptionResponse,
  ListPrescriptionsResponse: contracts.listPrescriptionsResponse,
  IssuePrescriptionInput: contracts.issuePrescriptionInput,
  SafetyReport: contracts.safetyReport,
  FormularyDrugSummary: contracts.formularyDrugSummary,
  FormularyDrugDetail: contracts.formularyDrugDetail,
  FormularySearchResponse: contracts.formularySearchResponse,
};

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const jsonBody = (schema: string) => ({
  required: true,
  content: { "application/json": { schema: ref(schema) } },
});
const jsonRes = (description: string, schema?: string) => ({
  description,
  ...(schema ? { content: { "application/json": { schema: ref(schema) } } } : {}),
});
const secured = [{ bearerAuth: [] }];
const idParam = {
  name: "id",
  in: "path",
  required: true,
  schema: { type: "integer" },
};

function buildComponents(): Record<string, unknown> {
  const schemas: Record<string, unknown> = {};
  for (const [name, schema] of Object.entries(SCHEMAS)) {
    const json = toJsonSchema(schema, { target: "openApi3", $refStrategy: "none" });
    delete json.$schema;
    schemas[name] = json;
  }
  return schemas;
}

/** Assemble the OpenAPI 3 document. Paths are authored; schemas are generated. */
export function buildOpenApiDocument(): Record<string, unknown> {
  return {
    openapi: "3.0.3",
    info: {
      title: "MedScript API",
      version: "1.0.0",
      description:
        "Prescription-issuing API for Sri Lankan medical officers. Auth uses a Bearer access token; the refresh token is an httpOnly cookie.",
    },
    servers: [{ url: "/api", description: "Same-origin via reverse proxy (ADR-21)" }],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
      schemas: buildComponents(),
    },
    paths: {
      "/health": {
        get: { tags: ["meta"], summary: "Liveness + DB readiness", responses: { "200": jsonRes("Healthy") } },
      },
      "/auth/signup": {
        post: {
          tags: ["auth"],
          summary: "Register a doctor and start the trial",
          requestBody: jsonBody("SignupInput"),
          responses: { "201": jsonRes("Created", "AuthTokenResponse"), "409": jsonRes("Already registered") },
        },
      },
      "/auth/login": {
        post: {
          tags: ["auth"],
          summary: "Log in",
          requestBody: jsonBody("LoginInput"),
          responses: { "200": jsonRes("OK", "AuthTokenResponse"), "401": jsonRes("Invalid credentials") },
        },
      },
      "/auth/refresh": {
        post: { tags: ["auth"], summary: "Rotate the refresh cookie, mint a new access token", responses: { "200": jsonRes("OK") } },
      },
      "/auth/logout": {
        post: { tags: ["auth"], summary: "Revoke the session", responses: { "200": jsonRes("OK") } },
      },
      "/auth/verify-email": {
        post: { tags: ["auth"], summary: "Verify an email token", requestBody: jsonBody("VerifyEmailInput"), responses: { "200": jsonRes("Verified") } },
      },
      "/auth/me": {
        get: { tags: ["auth"], summary: "Current doctor", security: secured, responses: { "200": jsonRes("OK", "MeResponse"), "401": jsonRes("Unauthorized") } },
      },
      "/subscription/status": {
        get: { tags: ["subscription"], summary: "Trial/subscription status", security: secured, responses: { "200": jsonRes("OK", "SubscriptionStatus") } },
      },
      "/patients": {
        get: {
          tags: ["patients"],
          summary: "List patients (cursor-paginated)",
          security: secured,
          parameters: [
            { name: "search", in: "query", schema: { type: "string" } },
            { name: "cursor", in: "query", schema: { type: "integer" } },
            { name: "limit", in: "query", schema: { type: "integer" } },
          ],
          responses: { "200": jsonRes("OK", "ListPatientsResponse") },
        },
        post: {
          tags: ["patients"],
          summary: "Create a patient",
          security: secured,
          requestBody: jsonBody("CreatePatientInput"),
          responses: { "201": jsonRes("Created", "PatientResponse"), "402": jsonRes("Trial expired"), "409": jsonRes("Duplicate phone") },
        },
      },
      "/patients/{id}": {
        get: { tags: ["patients"], summary: "Patient profile + allergies/conditions", security: secured, parameters: [idParam], responses: { "200": jsonRes("OK", "PatientDetailResponse"), "404": jsonRes("Not found") } },
        patch: { tags: ["patients"], summary: "Update a patient", security: secured, parameters: [idParam], requestBody: jsonBody("UpdatePatientInput"), responses: { "200": jsonRes("OK", "PatientResponse"), "402": jsonRes("Trial expired") } },
        delete: { tags: ["patients"], summary: "Soft-delete a patient", security: secured, parameters: [idParam], responses: { "204": jsonRes("Deleted") } },
      },
      "/patients/{id}/history": {
        get: { tags: ["patients"], summary: "Prescription timeline (newest first)", security: secured, parameters: [idParam], responses: { "200": jsonRes("OK", "PatientHistoryResponse") } },
      },
      "/patients/{id}/allergies": {
        post: { tags: ["patients"], summary: "Add an allergy", security: secured, parameters: [idParam], requestBody: jsonBody("CreateAllergyInput"), responses: { "201": jsonRes("Created") } },
      },
      "/patients/{id}/conditions": {
        post: { tags: ["patients"], summary: "Add a condition", security: secured, parameters: [idParam], requestBody: jsonBody("CreateConditionInput"), responses: { "201": jsonRes("Created") } },
      },
      "/prescriptions": {
        get: { tags: ["prescriptions"], summary: "List prescriptions", security: secured, responses: { "200": jsonRes("OK", "ListPrescriptionsResponse") } },
        post: { tags: ["prescriptions"], summary: "Create a draft prescription", security: secured, requestBody: jsonBody("CreatePrescriptionInput"), responses: { "201": jsonRes("Created", "PrescriptionResponse"), "402": jsonRes("Trial expired") } },
      },
      "/prescriptions/{id}": {
        get: { tags: ["prescriptions"], summary: "Prescription detail", security: secured, parameters: [idParam], responses: { "200": jsonRes("OK", "PrescriptionResponse"), "404": jsonRes("Not found") } },
        patch: { tags: ["prescriptions"], summary: "Edit a draft (409 once issued)", security: secured, parameters: [idParam], requestBody: jsonBody("UpdatePrescriptionInput"), responses: { "200": jsonRes("OK", "PrescriptionResponse"), "409": jsonRes("Immutable") } },
        delete: { tags: ["prescriptions"], summary: "Soft-delete a draft", security: secured, parameters: [idParam], responses: { "204": jsonRes("Deleted") } },
      },
      "/prescriptions/{id}/items": {
        post: { tags: ["prescriptions"], summary: "Add a drug line (draft only)", security: secured, parameters: [idParam], requestBody: jsonBody("PrescriptionItemInput"), responses: { "201": jsonRes("Created"), "409": jsonRes("Immutable") } },
      },
      "/prescriptions/{id}/safety": {
        get: { tags: ["prescriptions"], summary: "Safety report (allergy/interaction/duplicate)", security: secured, parameters: [idParam], responses: { "200": jsonRes("OK", "SafetyReport") } },
      },
      "/prescriptions/{id}/issue": {
        post: { tags: ["prescriptions"], summary: "Issue (safety-gated; override to bypass warnings)", security: secured, parameters: [idParam], requestBody: jsonBody("IssuePrescriptionInput"), responses: { "200": jsonRes("Issued", "PrescriptionResponse"), "409": jsonRes("Safety warnings"), "422": jsonRes("No items") } },
      },
      "/prescriptions/{id}/cancel": {
        post: { tags: ["prescriptions"], summary: "Cancel", security: secured, parameters: [idParam], responses: { "200": jsonRes("Cancelled", "PrescriptionResponse") } },
      },
      "/formulary": {
        get: { tags: ["formulary"], summary: "Drug autocomplete search", security: secured, parameters: [{ name: "q", in: "query", required: true, schema: { type: "string" } }, { name: "limit", in: "query", schema: { type: "integer" } }], responses: { "200": jsonRes("OK", "FormularySearchResponse") } },
      },
      "/formulary/{id}": {
        get: { tags: ["formulary"], summary: "Drug monograph", security: secured, parameters: [idParam], responses: { "200": jsonRes("OK", "FormularyDrugDetail"), "404": jsonRes("Not found") } },
      },
    },
  };
}
