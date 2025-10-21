import type { Request, Response } from "express";
import { ZodError } from "zod";
import { prisma } from "../config/db.config";
import {
  upsertBusinessProfile,
  upsertSitemapUrls,
} from "../config/pinecone.config";
import {
  handleValidationError,
  sendError,
  sendLegacySuccess,
} from "../utils/response.utils";
import { fetchSitemapUrls } from "../utils/tools.utils";
import {
  CREATE_BUSINESS,
  GET_BUSINESS_INFO,
  GET_SITEMAP_URL,
} from "../validators/business.validation";

export async function createBusiness(req: Request, res: Response) {
  try {
    const body = req.body;
    const payload = CREATE_BUSINESS.parse(body);

    const existingBusiness = await prisma.business.findUnique({
      where: {
        businessName: payload.businessName,
      },
    });

    if (existingBusiness) {
      return sendError(
        res,
        "Business name already exists. Please try a different name.",
        409
      );
    }

    const business = await prisma.business.create({
      data: {
        businessName: payload.businessName,
        businessDescription: payload.businessDescription,
        businessType: payload.businessType,
        businessWebsiteUrl: payload.websiteURL,
        userId: payload.userId,
      },
    });

    const keywords = await prisma.keywords.createMany({
      data: payload.keywords.map((data) => ({
        keyword: data.keyword,
        keywordType: data.keywordType,
        businessId: business.id,
      })),
    });

    const competitiveAdvantage = await prisma.competitiveAdvantage.createMany({
      data: {
        businessId: business.id,
        advantage: payload.advantage,
      },
    });

    // Competitor
    const competitor = await prisma.competitors.createMany({
      data: payload.competitors.map((data) => ({
        name: data.name,
        url: data.url,
        businessId: business.id,
      })),
    });

    //current Ranking

    const currentRanking = await prisma.currentRanking.create({
      data: {
        ranking: payload.ranking,
        website: payload.website,
        businessId: business.id,
      },
    });

    await upsertBusinessProfile(
      business.id,
      {
        businessDescription: payload.businessDescription,
        businessType: payload.businessType,
        advantage: payload.advantage,
        keywords: payload.keywords,
        userId: payload.userId,
        websiteURL: payload.websiteURL,
        competitors: payload.competitors,
      },
      payload.businessName
    );

    return sendLegacySuccess(
      res,
      {
        business,
        keywords,
        competitiveAdvantage,
        competitor,
        currentRanking,
      },
      "Your account setup has been completed"
    );
  } catch (error) {
    console.log(error);

    if (error instanceof ZodError) {
      return handleValidationError(res, error);
    }

    return sendError(res, "Failed to setup business", 500, error);
  }
}

export async function getBusinessInfo(req: Request, res: Response) {
  try {
    const body = req.body;
    const payload = GET_BUSINESS_INFO.parse(body);

    const businessInfo = await prisma.business.findUnique({
      where: {
        userId: payload.userId,
      },
      include: {
        competitiors: true,
        competitiveAdvantage: true,
        currentRanking: true,
        keywords: true,
        User: {
          select: {
            username: true,
            email: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });

    if (!businessInfo) {
      return sendError(res, "Business information not found", 404);
    }

    return sendLegacySuccess(res, { businessInfo }, "Business Info");
  } catch (error) {
    if (error instanceof ZodError) {
      return handleValidationError(res, error);
    }

    return sendError(
      res,
      "Failed to retrieve business information",
      500,
      error
    );
  }
}

export async function getSitemapUrl(req: Request, res: Response) {
  try {
    const body = req.body;
    const payload = GET_SITEMAP_URL.parse(body);

    const sitemapUrls = await fetchSitemapUrls(payload.websiteUrl);

    if (!sitemapUrls || sitemapUrls.length === 0) {
      console.log("No URLs found in sitemap");
    }

    const businessId = await prisma.business.findUnique({
      where: {
        userId: payload.userId,
      },
    });

    if (!businessId) {
      return sendError(res, "Business not found", 404);
    }

    const result = await prisma.sitemapUrls.create({
      data: {
        urls: sitemapUrls || [],
        businessId: businessId.id,
        userId: payload.userId,
      },
    });

    if (sitemapUrls && sitemapUrls.length > 0) {
      upsertSitemapUrls(businessId.id, payload.userId, sitemapUrls).catch(
        console.error
      );
    }

    return sendLegacySuccess(
      res,
      { sitemap: result },
      "Sitemap URLs processed successfully"
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return handleValidationError(res, error);
    }

    return sendError(res, "Failed to process sitemap URLs", 500, error);
  }
}
