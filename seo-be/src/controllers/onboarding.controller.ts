import type { Request, Response } from "express";
import { ZodError } from "zod";
import { prisma } from "../config/db.config";
import {
  handleValidationError,
  sendError,
  sendSuccess,
} from "../utils/response.utils";
import { ONBOARDING } from "../validators/user.validations";

export async function OboardingCompleted(req: Request, res: Response) {
  try {
    const body = req.body;

    const payload = ONBOARDING.parse(body);

    const user = await prisma.user.findUnique({
      where: {
        id: payload.userId,
      },
    });

    if (!user) {
      return sendError(res, "Unauthorized access", 401);
    }

    await prisma.user.update({
      where: {
        id: payload.userId,
      },
      data: {
        onboarding: true,
      },
    });

    return sendSuccess(res, null, "Onboarding completed successfully");
  } catch (error) {
    if (error instanceof ZodError) {
      return handleValidationError(res, error);
    }

    return sendError(res, "Failed to complete onboarding", 500, error);
  }
}
