import type { Request, Response } from "express";
import { ZodError } from "zod";
import { prisma } from "../config/db.config";
import { inngest } from "../inngest/client";
import { generateMissingKeywordLLM } from "../llm/keywords/generate-missing-keywords";
import {
  handleValidationError,
  sendError,
  sendLegacySuccess,
  sendSuccess,
} from "../utils/response.utils";
import {
  ADD_KEYWORD_INSTRUCTIONS,
  DELETE_KEYWORD,
  GENERATE_KEYWORD_VALIDATION,
  GENERATE_MISSING_KEYWORD,
  GET_KEYWORD,
  KEYWORD_ALL,
  KEYWORD_DATA_FOR_DB,
} from "../validators/keyword.validation";

export async function keywordGenerator(req: Request, res: Response) {
  try {
    const body = req.body;
    const payload = KEYWORD_ALL.parse(body);

    const businessInfo = await prisma.business.findUnique({
      where: {
        id: payload.businessId,
      },
      include: {
        competitiors: true,
        competitiveAdvantage: true,
        keywords: true,
        currentRanking: true,
      },
    });

    if (!businessInfo) {
      return sendError(res, "Business not found", 404);
    }

    return sendLegacySuccess(
      res,
      { businessInfo },
      "Business information retrieved successfully"
    );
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

export async function uploadKeywordPlan(req: Request, res: Response) {
  try {
    const body = req.body;
    const payload = KEYWORD_DATA_FOR_DB.parse(body);

    const keywordsToCreate = payload.data.map((item) => ({
      keyword: item.keyword,
      publishDate: item.publishDate,
      publishTime: item.publshTime,
      keywordDiffculty: item.keywordDiffculty,
      keywordSearchVolume: item.keywordSearchVolume,
      userId: item.userId,
    }));

    const result = await prisma.plan.createMany({
      data: keywordsToCreate,
      skipDuplicates: true,
    });

    return sendSuccess(
      res,
      { count: result.count },
      "Keyword plan uploaded successfully!",
      201
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return handleValidationError(res, error);
    }

    console.error("Error uploading keyword plan:", error);
    return sendError(res, "Failed to upload keyword plan", 500, error);
  }
}

export async function getKeywords(req: Request, res: Response) {
  try {
    const body = req.body;
    const payload = GET_KEYWORD.parse(body);

    const keywords = await prisma.plan.findMany({
      where: {
        userId: payload.userId,
        deletedAt: null,
      },
    });

    return sendLegacySuccess(
      res,
      { keywords: keywords },
      "Keywords retrieved successfully"
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return handleValidationError(res, error);
    }

    console.error("Error retrieving keywords:", error);
    return sendError(res, "Failed to retrieve keywords", 500, error);
  }
}

export async function generateNewKeywords(req: Request, res: Response) {
  try {
    const body = req.body;
    const payload = GENERATE_KEYWORD_VALIDATION.parse(body);

    await inngest.send({
      name: "keywords/generate",
      data: {
        userId: payload.userId,
      },
    });

    return sendSuccess(
      res,
      { status: "processing" },
      "Keyword generation started in background"
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return handleValidationError(res, error);
    }

    console.error("Error starting keyword generation:", error);
    return sendError(res, "Failed to start keyword generation", 500, error);
  }
}

export async function deleteKeyword(req: Request, res: Response) {
  try {
    const body = req.body;
    const payload = DELETE_KEYWORD.parse(body);

    const deletedKeyword = await prisma.plan.update({
      where: {
        id: payload.id,
        deletedAt: null,
      },
      data: {
        deletedAt: new Date(),
      },
    });

    return sendLegacySuccess(
      res,
      { deletedKeyword },
      "Keyword deleted successfully"
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return handleValidationError(res, error);
    }

    console.error("Error deleting keyword:", error);
    return sendError(res, "Failed to delete keyword", 500, error);
  }
}

export async function getDeletedKeywords(req: Request, res: Response) {
  try {
    const body = req.body;
    const payload = GET_KEYWORD.parse(body);

    const keywords = await prisma.plan.findMany({
      where: {
        userId: payload.userId,
        deletedAt: {
          not: null,
        },
      },
    });

    return sendLegacySuccess(
      res,
      { keywords: keywords },
      "Deleted keywords retrieved successfully"
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return handleValidationError(res, error);
    }

    console.error("Error retrieving deleted keywords:", error);
    return sendError(res, "Failed to retrieve deleted keywords", 500, error);
  }
}

export async function missingKeywordGenerator(req: Request, res: Response) {
  try {
    const body = req.body;
    const payload = GENERATE_MISSING_KEYWORD.parse(body);

    const keyword = await prisma.plan.findMany({
      where: {
        userId: payload.userId,
        deletedAt: {
          not: null,
        },
      },
    });

    const response = await generateMissingKeywordLLM(
      JSON.stringify(keyword),
      JSON.stringify(payload.userId)
    );

    return sendLegacySuccess(
      res,
      { result: response },
      "Missing keywords generated successfully"
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return handleValidationError(res, error);
    }

    return sendError(res, "Failed to generate missing keywords", 500, error);
  }
}

export async function addKeywordInstruction(req: Request, res: Response) {
  try {
    const body = req.body;
    const payload = ADD_KEYWORD_INSTRUCTIONS.parse(body);

    const updatedKeyword = await prisma.plan.update({
      where: {
        id: payload.keywordId,
      },
      data: {
        keywordInstructions: payload.keywordInstruction,
      },
    });

    return sendLegacySuccess(
      res,
      { result: updatedKeyword },
      "Keyword instruction added successfully"
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return handleValidationError(res, error);
    }

    return sendError(res, "Failed to add keyword instruction", 500, error);
  }
}
