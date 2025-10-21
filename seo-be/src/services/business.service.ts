import { Router } from "express";
import {
  updateBusinessLocation,
  updateBusinessPreferences,
} from "../controllers/business-onboarding.controller";
import {
  createBusiness,
  getBusinessInfo,
  getSitemapUrl,
} from "../controllers/business.controller";

const BusinessRouter: Router = Router();

BusinessRouter.post("/create", createBusiness);
BusinessRouter.post("/info", getBusinessInfo);
BusinessRouter.post("/get-sitemap-url", getSitemapUrl);
BusinessRouter.post("/update-location", updateBusinessLocation);
BusinessRouter.post("/update-preferences", updateBusinessPreferences);

export default BusinessRouter;
