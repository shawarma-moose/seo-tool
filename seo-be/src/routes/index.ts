import { Router } from "express";

import BacklinkRouter from "../services/backlink.service";
import BlogRouter from "../services/blog.service";
import BusinessRouter from "../services/business.service";
import KeywordRouter from "../services/keyword.service";
import LLMRouter from "../services/llm.service";
import OnboardingRouter from "../services/onboarding.service";
import WordPressRouter from "../services/wordpress.service";
import GoogleMyBusinessRouter from "./google-my-business.routes";
const RouteHandler: Router = Router();

RouteHandler.use("/api/v1/business", BusinessRouter);
RouteHandler.use("/api/v1/onboarding", OnboardingRouter);
RouteHandler.use("/api/v1/llm", LLMRouter);
RouteHandler.use("/api/v1/blog", BlogRouter);
RouteHandler.use("/api/v1/keyword", KeywordRouter);
RouteHandler.use("/api/v1/wordpress", WordPressRouter);
RouteHandler.use("/api/v1/backlink", BacklinkRouter);
RouteHandler.use("/api/v1/google-my-business", GoogleMyBusinessRouter);

export default RouteHandler;
