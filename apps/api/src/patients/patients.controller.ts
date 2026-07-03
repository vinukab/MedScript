import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import {
  createAllergyInput,
  createConditionInput,
  createPatientInput,
  listPatientsQuery,
  patientHistoryQuery,
  updateConditionInput,
  updatePatientInput,
  type CreateAllergyInput,
  type CreateConditionInput,
  type CreatePatientInput,
  type ListPatientsQuery,
  type PatientHistoryQuery,
  type UpdateConditionInput,
  type UpdatePatientInput,
} from "@medscript/contracts";
import { ZodValidationPipe } from "../common/zod-validation.pipe";
import { AuthGuard } from "../auth/auth.guard";
import { CurrentDoctor } from "../auth/current-doctor.decorator";
import type { AuthenticatedDoctor } from "../auth/auth.guard";
import { SubscriptionGuard } from "../subscription/subscription.guard";
import { ReadOnly } from "../subscription/read-only.decorator";
import { PatientsService } from "./patients.service";

/**
 * All routes require auth (ADR-6) and pass the SubscriptionGuard. Reads are
 * @ReadOnly so lapsed trials keep viewing; writes need an active subscription
 * and return 402 otherwise (ADR-20).
 */
@UseGuards(AuthGuard, SubscriptionGuard)
@Controller("patients")
export class PatientsController {
  constructor(private readonly patients: PatientsService) {}

  @Post()
  create(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Body(new ZodValidationPipe(createPatientInput)) body: CreatePatientInput,
  ) {
    return this.patients.create(doctor.doctorId, body);
  }

  @ReadOnly()
  @Get()
  list(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Query(new ZodValidationPipe(listPatientsQuery)) query: ListPatientsQuery,
  ) {
    return this.patients.list(doctor.doctorId, query);
  }

  @ReadOnly()
  @Get(":id")
  getOne(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Param("id", ParseIntPipe) id: number,
  ) {
    return this.patients.getDetail(doctor.doctorId, id);
  }

  @ReadOnly()
  @Get(":id/history")
  history(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Param("id", ParseIntPipe) id: number,
    @Query(new ZodValidationPipe(patientHistoryQuery)) query: PatientHistoryQuery,
  ) {
    return this.patients.getHistory(doctor.doctorId, id, query);
  }

  @Patch(":id")
  update(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Param("id", ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(updatePatientInput)) body: UpdatePatientInput,
  ) {
    return this.patients.update(doctor.doctorId, id, body);
  }

  @Delete(":id")
  @HttpCode(204)
  async remove(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Param("id", ParseIntPipe) id: number,
  ) {
    await this.patients.remove(doctor.doctorId, id);
  }

  @Post(":id/allergies")
  addAllergy(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Param("id", ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(createAllergyInput)) body: CreateAllergyInput,
  ) {
    return this.patients.addAllergy(doctor.doctorId, id, body);
  }

  @Delete(":id/allergies/:allergyId")
  @HttpCode(204)
  async removeAllergy(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Param("id", ParseIntPipe) id: number,
    @Param("allergyId") allergyId: string,
  ) {
    await this.patients.removeAllergy(doctor.doctorId, id, allergyId);
  }

  @Post(":id/conditions")
  addCondition(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Param("id", ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(createConditionInput)) body: CreateConditionInput,
  ) {
    return this.patients.addCondition(doctor.doctorId, id, body);
  }

  @Patch(":id/conditions/:conditionId")
  updateCondition(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Param("id", ParseIntPipe) id: number,
    @Param("conditionId") conditionId: string,
    @Body(new ZodValidationPipe(updateConditionInput)) body: UpdateConditionInput,
  ) {
    return this.patients.updateCondition(doctor.doctorId, id, conditionId, body);
  }
}
