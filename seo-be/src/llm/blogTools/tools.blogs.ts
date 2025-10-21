import { tool } from "@langchain/core/tools";
import axios from "axios";
import z, { ZodError } from "zod";
import { prisma } from "../../config/db.config";
import {
  findRelevantLinks,
  type BlogPayload,
  type CandidateLink,
} from "../../config/pinecone.config";
import { BASE_WEBSITE_URL } from "../../utils/constants";
import { CREATE_BLOG, GET_ALL_BLOGS } from "../../validators/blog.validation";
import {
  fetchFromUnsplash,
  generateWithGemini,
} from "./images-tool/images.tool";

const GEMINI_API_KEY = process.env.GOOGLE_API_KEY;
const GEMINI_MODEL = "gemini-2.5-flash-image";
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

export const getPreviousBlogs = tool(
  async (userId: any) => {
    try {
      const payload = GET_ALL_BLOGS.parse(userId);

      const blogs = await prisma.blog.findMany({
        where: {
          userId: payload.userId,
        },
      });

      const sitemapUrl = await prisma.sitemapUrls.findUnique({
        where: {
          userId: payload.userId,
        },
      });

      const data = {
        blogs: blogs,
        sitemap: sitemapUrl,
      };

      return JSON.stringify(data);
    } catch (error: any) {
      const errorMessage = `Tool execution failed: ${error.message}`;
      console.error(errorMessage);
      return errorMessage;
    }
  },
  {
    name: "get-previous-blogs",
    description:
      "This tool will help you to find previous blogs on this topic or business",
    schema: GET_ALL_BLOGS,
  }
);

export const saveBlogInDb = tool(
  async (structuredJson: any) => {
    try {
      const payload = CREATE_BLOG.parse(structuredJson);

      console.log("Tool: Sending validated data to the API endpoint...");

      const response = await axios.post(
        `${BASE_WEBSITE_URL}/api/v1/blog/new`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.data;

      console.log("Tool: API call successful.", result.message);
      return result.message || "Blog Uploaded & Saved";
    } catch (error: any) {
      if (error instanceof ZodError) {
        const flattenedErrors = z.flattenError(error);
        console.log(flattenedErrors);
      }

      console.log(error);
      const errorMessage = `Tool execution failed here: ${error.message}`;
      console.error("failed", errorMessage);
      return errorMessage;
    }
  },
  {
    name: "save-blog-info",
    description:
      "This is the final tool to be used. It takes the complete, structured business data JSON and saves it to the database by calling the secure API endpoint. It should only be called once all information has been gathered and structured.",
    schema: CREATE_BLOG,
  }
);

// export const getImagesForBlog = tool(
//   async ({ query }: any) => {
//     try {
//       console.log(`Searching Pexels for images with query: "${query}"`);

//       const response = await pexelsClient.photos.search({
//         query: query,
//         per_page: 3,
//         orientation: "landscape",
//       });

//       if ("error" in response || response.photos.length === 0) {
//         console.warn(`No images found for query: "${query}"`);
//         return "No images were found for that query. Please try a different or more descriptive query.";
//       }

//       const simplifiedPhotos = response.photos.map((photo) => ({
//         imageUrl: photo.src.large2x,
//         altText: photo.alt,
//         photographer: photo.photographer,
//       }));

//       return JSON.stringify(simplifiedPhotos);
//     } catch (error) {
//       console.error("Error fetching images from Pexels API:", error);
//       return "There was an error connecting to the Pexels API. Please check the server logs.";
//     }
//   },
//   {
//     name: "get-images-for-blog",
//     description:
//       "Use this tool to find relevant, high-quality images for a blog post. Provide a descriptive, photorealistic search query to find the best results (e.g., 'a diverse team of software developers collaborating in a modern office').",
//     schema: z.object({
//       query: z
//         .string()
//         .describe(
//           "A descriptive search query used to find a suitable stock photo."
//         ),
//     }),
//   }
// );

export const getImagesForBlog = tool(
  async ({ query }: any) => {
    try {
      console.log(`🎨 Generating image for: "${query}"`);

      try {
        const images = await generateWithGemini(query);
        console.log(`✅ Successfully generated image with Gemini`);
        return JSON.stringify({
          success: true,
          images,
          source: "gemini",
        });
      } catch (geminiError: any) {
        const isQuotaError =
          geminiError.message?.includes("429") ||
          geminiError.message?.includes("quota") ||
          geminiError.message?.includes("RESOURCE_EXHAUSTED");

        if (isQuotaError) {
          console.log(`⚠️ Gemini quota exceeded, falling back to Unsplash...`);
        } else {
          console.log(
            `⚠️ Gemini failed (${geminiError.message}), falling back to Unsplash...`
          );
        }

        try {
          const images = await fetchFromUnsplash(query);
          console.log(`✅ Successfully fetched image from Unsplash`);
          return JSON.stringify({
            success: true,
            images,
            source: "unsplash",
            fallback: true,
            originalError: isQuotaError ? "Gemini quota exceeded" : undefined,
          });
        } catch (unsplashError: any) {
          console.error(`❌ Unsplash also failed:`, unsplashError.message);
          throw new Error(
            `Both Gemini and Unsplash failed. Gemini: ${geminiError.message}, Unsplash: ${unsplashError.message}`
          );
        }
      }
    } catch (error: any) {
      console.error("❌ Error generating image:", error.message);
      return JSON.stringify({
        success: false,
        error: error.message,
      });
    }
  },
  {
    name: "get-images-for-blog",
    description:
      "Generates realistic blog images. First attempts to use Google Gemini AI image generation, then falls back to Unsplash stock photos if Gemini fails or hits rate limits. Provide a descriptive query.",
    schema: z.object({
      query: z
        .string()
        .describe(
          "A descriptive prompt for the image (e.g., 'a futuristic data center glowing with blue lights')."
        ),
    }),
  }
);

const FIND_LINKS_SCHEMA = z.object({
  currentBusinessId: z
    .string()
    .describe(
      "The unique ID of the business for which the blog is being written."
    ),
  newBlogContent: z.object({
    title: z.string(),
    content: z.string(),
    tags: z.array(z.string()).optional(),
    categories: z.array(z.string()).optional(),
    seoDescription: z.string().optional(),
  }),
  scope: z
    .enum(["INTERNAL", "EXTERNAL"])
    .describe(
      "Specify 'INTERNAL' to find links within the same business, or 'EXTERNAL' to find links from other businesses on the platform."
    ),
});
export const findRelevantLinksTool = tool(
  async (input: unknown): Promise<string> => {
    try {
      const validatedInput = FIND_LINKS_SCHEMA.parse(input);

      const payloadForEmbedding: BlogPayload = {
        title: validatedInput.newBlogContent.title,
        content: validatedInput.newBlogContent.content,
        tags: validatedInput.newBlogContent.tags ?? [],
        categories: validatedInput.newBlogContent.categories ?? [],
        seoDescription: validatedInput.newBlogContent.seoDescription ?? "",
        url: "",
        userId: "",
        businessId: validatedInput.currentBusinessId,
      };

      const tempId = `temp-${Date.now()}`;

      const links: CandidateLink[] = await findRelevantLinks(
        tempId,
        validatedInput.currentBusinessId,
        payloadForEmbedding,
        validatedInput.scope
      );

      if (links.length === 0) {
        return `No relevant ${validatedInput.scope.toLowerCase()} links were found.`;
      }

      console.log(links);

      return JSON.stringify(links);
    } catch (error: any) {
      const errorMessage = `Tool execution failed: ${error.message}`;
      console.error(errorMessage);
      return errorMessage;
    }
  },
  {
    name: "find-relevant-links-for-interlinking",
    description:
      "Use this tool AFTER generating a draft of a blog post to find relevant articles for interlinking. Provide the new blog's content and specify the scope ('INTERNAL' or 'EXTERNAL') to get a list of relevant article titles and URLs.",
    schema: FIND_LINKS_SCHEMA,
  }
);
