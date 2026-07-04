import {
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import type { Request, Response } from "express";
import {
  loginInput,
  signupInput,
  verifyEmailInput,
  type LoginInput,
  type SignupInput,
  type VerifyEmailInput,
} from "@medscript/contracts";
import { ENV, type Env } from "../config/env";
import { ZodValidationPipe } from "../common/zod-validation.pipe";
import { AuthService } from "./auth.service";
import { AuthGuard } from "./auth.guard";
import { CurrentDoctor } from "./current-doctor.decorator";
import type { AuthenticatedDoctor } from "./auth.guard";
import { REFRESH_COOKIE, clearRefreshCookie, setRefreshCookie } from "./cookies";

// Tight rate limit on credential endpoints (ADR-6/security): 5 attempts / minute.
const authThrottle = { default: { limit: 5, ttl: 60_000 } };

@Controller("auth")
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  @Throttle(authThrottle)
  @Post("signup")
  async signup(
    @Body(new ZodValidationPipe(signupInput)) body: SignupInput,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { response, refreshToken } = await this.auth.signup(body);
    setRefreshCookie(res, refreshToken, this.env);
    return response;
  }

  @Throttle(authThrottle)
  @HttpCode(200)
  @Post("login")
  async login(
    @Body(new ZodValidationPipe(loginInput)) body: LoginInput,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { response, refreshToken } = await this.auth.login(body);
    setRefreshCookie(res, refreshToken, this.env);
    return response;
  }

  @HttpCode(200)
  @Post("refresh")
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const presented = req.cookies?.[REFRESH_COOKIE] as string | undefined;
    const { token, refreshToken } = await this.auth.rotate(presented);
    setRefreshCookie(res, refreshToken, this.env);
    return { token };
  }

  @HttpCode(200)
  @Post("logout")
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(req.cookies?.[REFRESH_COOKIE] as string | undefined);
    clearRefreshCookie(res, this.env);
    return { message: "logged out" };
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(200)
  @Post("verify-email")
  verifyEmail(
    @Body(new ZodValidationPipe(verifyEmailInput)) body: VerifyEmailInput,
  ) {
    return this.auth.verifyEmail(body.token);
  }

  @UseGuards(AuthGuard)
  @Get("me")
  me(@CurrentDoctor() doctor: AuthenticatedDoctor) {
    return this.auth.me(doctor.doctorId);
  }

  @UseGuards(AuthGuard)
  @Get("profile")
  profile(@CurrentDoctor() doctor: AuthenticatedDoctor) {
    return this.auth.getProfile(doctor.doctorId);
  }
}
