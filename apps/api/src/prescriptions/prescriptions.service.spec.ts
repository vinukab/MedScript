import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  ConflictException,
  HttpException,
  NotFoundException,
  UnprocessableEntityException,
} from "@nestjs/common";
import type { Prescription, PrescriptionItem, Patient } from "@medscript/db";
import type { DrugInteraction, FormularyProvider } from "@medscript/formulary";
import { PrescriptionsService } from "./prescriptions.service";
import type { PrescriptionRepository } from "./prescription.repository";
import type { PatientRepository } from "../patients/patient.repository";
import type { AuditService } from "../audit/audit.service";

const makeRx = (over: Partial<Prescription> = {}): Prescription => ({
  prescriptionId: 1,
  doctorId: 10,
  patientId: 5,
  diagnosis: null,
  status: "draft",
  issuedAt: null,
  createdAt: new Date("2026-01-01T00:00:00Z"),
  updatedAt: new Date("2026-01-01T00:00:00Z"),
  deletedAt: null,
  ...over,
});
const makeItem = (over: Partial<PrescriptionItem> = {}): PrescriptionItem => ({
  id: "item-1",
  prescriptionId: 1,
  formularyDrugId: 100,
  freeTextDrug: "Warfarin",
  dose: "5",
  doseUnit: "mg",
  frequency: "OD",
  route: "oral",
  duration: null,
  instructions: null,
  createdAt: new Date("2026-01-01T00:00:00Z"),
  ...over,
});
const patient = (over: Partial<Patient> = {}): Patient => ({
  patientId: 5,
  doctorId: 10,
  name: "P",
  phone: null,
  dob: null,
  sex: null,
  notes: null,
  noKnownAllergies: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  deletedAt: null,
  ...over,
});

let rxRepo: Record<string, ReturnType<typeof vi.fn>>;
let patRepo: Record<string, ReturnType<typeof vi.fn>>;
let audit: { record: ReturnType<typeof vi.fn> };
let formulary: Record<keyof FormularyProvider, ReturnType<typeof vi.fn>>;
let service: PrescriptionsService;

beforeEach(() => {
  rxRepo = {
    create: vi.fn(),
    findById: vi.fn(),
    listItems: vi.fn().mockResolvedValue([]),
    list: vi.fn(),
    updateHeader: vi.fn(),
    addItem: vi.fn(),
    removeItem: vi.fn(),
    setStatus: vi.fn(),
    softDelete: vi.fn(),
  };
  patRepo = {
    findById: vi.fn().mockResolvedValue(patient()),
    listAllergies: vi.fn().mockResolvedValue([]),
  };
  audit = { record: vi.fn().mockResolvedValue(undefined) };
  formulary = {
    search: vi.fn(),
    getById: vi.fn(),
    getIngredients: vi.fn().mockResolvedValue(new Map()),
    findInteractions: vi.fn().mockResolvedValue([]),
  };
  service = new PrescriptionsService(
    rxRepo as unknown as PrescriptionRepository,
    patRepo as unknown as PatientRepository,
    audit as unknown as AuditService,
    formulary as unknown as FormularyProvider,
  );
});

describe("create", () => {
  it("404s when prescribing for a patient the doctor doesn't own", async () => {
    patRepo.findById.mockResolvedValue(null);
    await expect(service.create(10, { patientId: 999 })).rejects.toBeInstanceOf(NotFoundException);
  });

  it("creates and audits prescription.create", async () => {
    rxRepo.create.mockResolvedValue(makeRx());
    rxRepo.findById.mockResolvedValue(makeRx());
    await service.create(10, { patientId: 5, diagnosis: "HTN" });
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: "prescription.create" }),
    );
  });
});

describe("immutability once issued", () => {
  it("rejects header edits on an issued prescription with 409", async () => {
    rxRepo.findById.mockResolvedValue(makeRx({ status: "issued" }));
    await expect(service.updateHeader(10, 1, { diagnosis: "x" })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it("rejects adding an item to an issued prescription with 409", async () => {
    rxRepo.findById.mockResolvedValue(makeRx({ status: "issued" }));
    await expect(
      service.addItem(10, 1, { freeTextDrug: "X" }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});

describe("issue", () => {
  it("rejects re-issuing an already-issued prescription", async () => {
    rxRepo.findById.mockResolvedValue(makeRx({ status: "issued" }));
    await expect(service.issue(10, 1)).rejects.toBeInstanceOf(ConflictException);
  });

  it("rejects issuing an empty prescription with 422", async () => {
    rxRepo.findById.mockResolvedValue(makeRx());
    rxRepo.listItems.mockResolvedValue([]);
    await expect(service.issue(10, 1)).rejects.toBeInstanceOf(UnprocessableEntityException);
  });

  it("blocks issue on a major interaction unless overridden (409)", async () => {
    rxRepo.findById.mockResolvedValue(makeRx());
    rxRepo.listItems.mockResolvedValue([
      makeItem({ id: "i1", formularyDrugId: 100, freeTextDrug: "Warfarin" }),
      makeItem({ id: "i2", formularyDrugId: 200, freeTextDrug: "Ibuprofen" }),
    ]);
    formulary.getIngredients.mockResolvedValue(
      new Map([
        [100, ["warfarin"]],
        [200, ["ibuprofen"]],
      ]),
    );
    const interaction: DrugInteraction = {
      ingredientA: "ibuprofen",
      ingredientB: "warfarin",
      severity: "major",
      mechanism: "bleeding",
      advice: "avoid",
    };
    formulary.findInteractions.mockResolvedValue([interaction]);

    await expect(service.issue(10, 1, {})).rejects.toBeInstanceOf(HttpException);
    expect(rxRepo.setStatus).not.toHaveBeenCalled();
  });

  it("issues with override and audits it as an override", async () => {
    rxRepo.findById.mockResolvedValue(makeRx());
    rxRepo.listItems.mockResolvedValue([
      makeItem({ id: "i1", formularyDrugId: 100, freeTextDrug: "Warfarin" }),
      makeItem({ id: "i2", formularyDrugId: 200, freeTextDrug: "Ibuprofen" }),
    ]);
    formulary.getIngredients.mockResolvedValue(
      new Map([
        [100, ["warfarin"]],
        [200, ["ibuprofen"]],
      ]),
    );
    formulary.findInteractions.mockResolvedValue([
      { ingredientA: "ibuprofen", ingredientB: "warfarin", severity: "major", mechanism: null, advice: null },
    ]);
    rxRepo.setStatus.mockResolvedValue(makeRx({ status: "issued", issuedAt: new Date() }));

    await service.issue(10, 1, { override: true });
    expect(rxRepo.setStatus).toHaveBeenCalledWith(10, 1, "issued", expect.any(Date));
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: "prescription.issue.override" }),
    );
  });

  it("issues cleanly (no warnings) and audits a normal issue", async () => {
    rxRepo.findById.mockResolvedValue(makeRx());
    rxRepo.listItems.mockResolvedValue([makeItem({ formularyDrugId: 100, freeTextDrug: "Amlodipine" })]);
    formulary.getIngredients.mockResolvedValue(new Map([[100, ["amlodipine"]]]));
    formulary.findInteractions.mockResolvedValue([]);
    rxRepo.setStatus.mockResolvedValue(makeRx({ status: "issued", issuedAt: new Date() }));

    await service.issue(10, 1, {});
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: "prescription.issue" }),
    );
  });
});
