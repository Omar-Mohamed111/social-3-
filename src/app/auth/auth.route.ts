import express from "express";
import { validate } from "../../lib/middleware/validation.middleware";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  googleLoginSchema,
  loginSchema,
  registerSchema,
  resendVerificationEmailSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  verifyLoginTwoFactorSchema,
  verifyPasswordResetOtpSchema,
  verifyTwoFactorSchema,
} from "./validation/auth.validation";
import { authGuard } from "../../lib/authentication/authGuard";
import {
  loginLimiter,
  resendOtpLimiter,
} from "../../lib/middleware/rate-limit-middleware";
import { container } from "tsyringe";
import { TOKENS } from "../../lib/di/tokens";
import { AuthController } from "./controller/auth.controller";
const authController = container.resolve<AuthController>(TOKENS.AuthController);

export const authRouter = express.Router();

authRouter.post("/register", validate(registerSchema), authController.register);

authRouter.post(
  "/verify-email",
  validate(verifyEmailSchema),
  authController.verifyEmail,
);

authRouter.post(
  "/resend-verification-email",
  resendOtpLimiter,
  validate(resendVerificationEmailSchema),
  authController.resendVerificationEmail,
);

authRouter.post(
  "/login",
  loginLimiter,
  validate(loginSchema),
  authController.login,
);

authRouter.post("/refresh", authController.refresh);

authRouter.post("/logout", authGuard, authController.logout);

authRouter.get("/me", authGuard, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authenticated successfully",
    data: req.user,
  });
});

authRouter.post(
  "/forgot-password",
  validate(forgotPasswordSchema),
  authController.forgotPassword,
);

authRouter.post(
  "/verify-reset-otp",
  validate(verifyPasswordResetOtpSchema),
  authController.verifyPasswordResetOtp,
);

authRouter.post(
  "/reset-password",
  validate(resetPasswordSchema),
  authController.resetPassword,
);

authRouter.patch(
  "/change-password",
  authGuard,
  validate(changePasswordSchema),
  authController.changePassword,
);

authRouter.post(
  "/google",
  validate(googleLoginSchema),
  authController.googleLogin,
);

authRouter.post("/2fa/setup", authGuard, authController.setupTwoFactor);

authRouter.post(
  "/2fa/verify-setup",
  authGuard,
  validate(verifyTwoFactorSchema),
  authController.verifyAndEnableTwoFactor,
);

authRouter.post(
  "/2fa/verify-login",
  validate(verifyLoginTwoFactorSchema),
  authController.verifyLoginTwoFactor,
);

authRouter.post(
  "/2fa/disable",
  authGuard,
  validate(verifyTwoFactorSchema),
  authController.disableTwoFactor,
);
