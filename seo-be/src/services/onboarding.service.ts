import { Router } from "express";
import { OboardingCompleted } from "../controllers/onboarding.controller";

const OnboardingRouter: Router = Router();

OnboardingRouter.post("/complete-onboarding", OboardingCompleted);

export default OnboardingRouter;
