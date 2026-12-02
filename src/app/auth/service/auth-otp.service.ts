import { inject, injectable } from "tsyringe";
import otpService from "../../../lib/utils/otp.service";
import { TOKENS } from "../../../lib/di/tokens";
import { NodemailerProvider } from "../../../pkg/notification/NodemailerProvider";

@injectable()
export class AuthOtpService {
  constructor(
    @inject(TOKENS.NodemailerProvider)
    private readonly nodemailerProvider: NodemailerProvider,
  ) {}

  async sendEmailVerificationOtp(email: string): Promise<void> {
    const otp = otpService.generateOtp();

    const key = `email_verification:${email}`;

    await otpService.deleteOtp(key);
    await otpService.saveOtp(key, otp);

    await this.nodemailerProvider.send(
      email,
      "Email Verification",
      `
        <h2>Verify Your Email</h2>
        <p>Your verification code is:</p>
        <h1>${otp}</h1>
        <p>This code expires in 5 minutes.</p>
      `,
    );
  }

  // =========================

  async sendPasswordResetOtp(email: string): Promise<void> {
    const otp = otpService.generateOtp();

    const key = `password_reset:${email}`;

    await otpService.deleteOtp(key);
    await otpService.saveOtp(key, otp);

    await this.nodemailerProvider.send(
      email,
      "Password Reset",
      `
        <h2>Reset Your Password</h2>
        <p>Your password reset code is:</p>
        <h1>${otp}</h1>
        <p>This code expires in 5 minutes.</p>
      `,
    );
  }
}
