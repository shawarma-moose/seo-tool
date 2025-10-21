import z from "zod";

export const KEYWORD_ALL = z.object({
  businessId: z.string(),
  userId: z.string(),
});

export const KEYWORD_DATA_FOR_DB = z.object({
  data: z.array(
    z.object({
      keyword: z.string(),
      publishDate: z.string(),
      publshTime: z.string(),
      keywordDiffculty: z.string(),
      keywordSearchVolume: z.string(),
      userId: z.string(),
    })
  ),
});

export const GET_KEYWORD = z.object({
  userId: z.string(),
});

export const GENERATE_KEYWORD_VALIDATION = z.object({
  userId: z.string(),
});

export const DELETE_KEYWORD = z.object({
  id: z.string(),
});

export const GENERATE_MISSING_KEYWORD = z.object({
  userId: z.string(),
});

export const ADD_KEYWORD_INSTRUCTIONS = z.object({
  keywordId: z.string(),
  keywordInstruction: z.string(),
});
