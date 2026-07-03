import { describe, it, expect, beforeEach, vi } from "vitest";
import { ConflictException, NotFoundException } from "@nestjs/common";
import type { Patient } from "@medscript/db";
import { PatientsService } from "./patients.service";
import type { PatientRepository } from "./patient.repository";
import type { AuditService } from "../audit/audit.service";

// Demonstrates the payoff of the repository seam: the service is tested with a
// fake repository — no database, no Nest — because it only *receives* its deps.

const makePatient = (over: Partial<Patient> = {}): Patient => ({
  patientId: 1,
  doctorId: 10,
  name: "John Silva",
  phone: "0771234567",
  dob: null,
  sex: null,
  notes: null,
  noKnownAllergies: false,
  createdAt: new Date("2026-01-01T00:00:00Z"),
  updatedAt: new Date("2026-01-01T00:00:00Z"),
  deletedAt: null,
  ...over,
});

let repo: { [K in keyof PatientRepository]: ReturnType<typeof vi.fn> };
let audit: { record: ReturnType<typeof vi.fn> };
let service: PatientsService;

beforeEach(() => {
  repo = {
    create: vi.fn(),
    list: vi.fn(),
    findById: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    listAllergies: vi.fn(),
    addAllergy: vi.fn(),
    softDeleteAllergy: vi.fn(),
    listConditions: vi.fn(),
    addCondition: vi.fn(),
    updateCondition: vi.fn(),
    listHistory: vi.fn(),
    itemsForPrescriptions: vi.fn(),
  } as never;
  audit = { record: vi.fn().mockResolvedValue(undefined) };
  service = new PatientsService(
    repo as unknown as PatientRepository,
    audit as unknown as AuditService,
  );
});

describe("PatientsService.create", () => {
  it("returns the created patient and writes an audit entry", async () => {
    repo.create.mockResolvedValue(makePatient());
    const res = await service.create(10, { name: "John Silva" });
    expect(res.patientId).toBe(1);
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: "patient.create", actorDoctorId: 10 }),
    );
  });

  it("maps a unique-violation (duplicate phone) to 409 Conflict", async () => {
    repo.create.mockRejectedValue({ code: "23505" });
    await expect(service.create(10, { name: "x", phone: "0771234567" })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it("rethrows non-unique DB errors unchanged", async () => {
    const boom = new Error("connection lost");
    repo.create.mockRejectedValue(boom);
    await expect(service.create(10, { name: "x" })).rejects.toBe(boom);
  });
});

describe("PatientsService.getDetail", () => {
  it("throws 404 when the patient is not the doctor's (or missing)", async () => {
    repo.findById.mockResolvedValue(null);
    await expect(service.getDetail(10, 999)).rejects.toBeInstanceOf(NotFoundException);
  });

  it("assembles profile + allergies + conditions and audits the read", async () => {
    repo.findById.mockResolvedValue(makePatient());
    repo.listAllergies.mockResolvedValue([
      { id: "a1", substance: "Penicillin", reaction: null, severity: "severe", notedAt: new Date() },
    ]);
    repo.listConditions.mockResolvedValue([]);
    const res = await service.getDetail(10, 1);
    expect(res.allergies).toHaveLength(1);
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: "patient.read" }),
    );
  });
});

describe("PatientsService.remove", () => {
  it("throws 404 when nothing was deleted", async () => {
    repo.softDelete.mockResolvedValue(false);
    await expect(service.remove(10, 1)).rejects.toBeInstanceOf(NotFoundException);
  });

  it("audits a successful soft-delete", async () => {
    repo.softDelete.mockResolvedValue(true);
    await service.remove(10, 1);
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: "patient.delete" }),
    );
  });
});
