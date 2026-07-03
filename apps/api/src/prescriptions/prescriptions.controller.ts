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
  createPrescriptionInput,
  issuePrescriptionInput,
  listPrescriptionsQuery,
  prescriptionItemInput,
  updatePrescriptionInput,
  type CreatePrescriptionInput,
  type IssuePrescriptionInput,
  type ListPrescriptionsQuery,
  type PrescriptionItemInput,
  type UpdatePrescriptionInput,
} from "@medscript/contracts";
import { ZodValidationPipe } from "../common/zod-validation.pipe";
import { AuthGuard } from "../auth/auth.guard";
import { CurrentDoctor } from "../auth/current-doctor.decorator";
import type { AuthenticatedDoctor } from "../auth/auth.guard";
import { SubscriptionGuard } from "../subscription/subscription.guard";
import { ReadOnly } from "../subscription/read-only.decorator";
import { PrescriptionsService } from "./prescriptions.service";

/**
 * Auth + SubscriptionGuard on every route. Reads are @ReadOnly (lapsed trials
 * keep viewing); writes — create, edit, issue, cancel — need an active
 * subscription and return 402 otherwise (ADR-20).
 */
@UseGuards(AuthGuard, SubscriptionGuard)
@Controller("prescriptions")
export class PrescriptionsController {
  constructor(private readonly prescriptions: PrescriptionsService) {}

  @Post()
  create(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Body(new ZodValidationPipe(createPrescriptionInput)) body: CreatePrescriptionInput,
  ) {
    return this.prescriptions.create(doctor.doctorId, body);
  }

  @ReadOnly()
  @Get()
  list(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Query(new ZodValidationPipe(listPrescriptionsQuery)) query: ListPrescriptionsQuery,
  ) {
    return this.prescriptions.list(doctor.doctorId, query);
  }

  @ReadOnly()
  @Get(":id")
  getOne(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Param("id", ParseIntPipe) id: number,
  ) {
    return this.prescriptions.getDetail(doctor.doctorId, id);
  }

  @Patch(":id")
  update(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Param("id", ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(updatePrescriptionInput)) body: UpdatePrescriptionInput,
  ) {
    return this.prescriptions.updateHeader(doctor.doctorId, id, body);
  }

  @Post(":id/items")
  addItem(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Param("id", ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(prescriptionItemInput)) body: PrescriptionItemInput,
  ) {
    return this.prescriptions.addItem(doctor.doctorId, id, body);
  }

  @Delete(":id/items/:itemId")
  @HttpCode(204)
  async removeItem(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Param("id", ParseIntPipe) id: number,
    @Param("itemId") itemId: string,
  ) {
    await this.prescriptions.removeItem(doctor.doctorId, id, itemId);
  }

  @ReadOnly()
  @Get(":id/safety")
  safety(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Param("id", ParseIntPipe) id: number,
  ) {
    return this.prescriptions.getSafety(doctor.doctorId, id);
  }

  @Post(":id/issue")
  @HttpCode(200)
  issue(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Param("id", ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(issuePrescriptionInput)) body: IssuePrescriptionInput,
  ) {
    return this.prescriptions.issue(doctor.doctorId, id, body);
  }

  @Post(":id/cancel")
  @HttpCode(200)
  cancel(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Param("id", ParseIntPipe) id: number,
  ) {
    return this.prescriptions.cancel(doctor.doctorId, id);
  }

  @Delete(":id")
  @HttpCode(204)
  async remove(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
    @Param("id", ParseIntPipe) id: number,
  ) {
    await this.prescriptions.remove(doctor.doctorId, id);
  }
}
