import type { Request, Response } from "express";
import { ZodError } from "zod";
import { prisma } from "../config/db.config";
import { upsertBlog, type BlogPayload } from "../config/pinecone.config";
import { inngest } from "../inngest/client";
import {
  handleValidationError,
  sendError,
  sendLegacySuccess,
  sendSuccess,
} from "../utils/response.utils";
import { uploadBlogToWordPress } from "../utils/wordpress";
import {
  CREATE_BLOG,
  GET_ALL_BLOGS,
  GET_BLOG_BY_ID,
  GET_KEYWORD_INFO,
} from "../validators/blog.validation";

export async function postBlog(req: Request, res: Response) {
  try {
    const body = req.body;

    console.log("body in postBlog ", body);

    const payload = CREATE_BLOG.parse(body);

    const business = await prisma.business.findUnique({
      where: {
        userId: payload.userId,
      },
      include: {
        User: true,
      },
    });

    if (!business) {
      return sendError(res, "Please setup your account first", 400);
    }

    const meta = await prisma.meta.create({
      data: {
        seo_title: payload.meta.seo_title,
        seo_description: payload.meta.seo_description,
        focus_keyword: payload.meta.focus_keyword || "",
        keywords: payload.meta.keywords || [],
      },
    });

    const customField = await prisma.customField.create({
      data: {
        reading_time: payload.custom_fields.reading_time || "",
        rating: payload.custom_fields.rating || 0,
      },
    });

    const wordpressCredentials = await prisma.wordPressintegration.findUnique({
      where: {
        userId: payload.userId,
      },
    });

    console.log("wordpressCredentials in postBlog ", wordpressCredentials);

    if (wordpressCredentials) {
      try {
        await uploadBlogToWordPress(payload);
        console.log("✅ Blog successfully uploaded to WordPress");
      } catch (wordpressError) {
        console.error(
          "❌ WordPress upload failed, but blog was saved to database:",
          wordpressError
        );
      }
    }

    const slug = payload.title.toLowerCase().trim().replace(/\s+/g, "-");

    const blog = await prisma.blog.create({
      data: {
        userId: payload.userId,
        title: payload.title,
        content: payload.content,
        excerpt: payload.excerpt,
        businessId: business.id as string,
        featured_media: payload.featured_media,
        slug: payload.slug,
        customFieldId: customField.id,
        metaId: meta.id,
        categories: payload.categories,
        tags: payload.tags,
        blogPublishDate: payload.blogPublishInfo.date,
        blogPublishTime: payload.blogPublishInfo.time,
      },
    });

    const blogUrl = `${business.businessWebsiteUrl}blog/${slug}`;

    if (payload.links_created && payload.links_created.length > 0) {
      try {
        // Filter out links with business IDs that don't exist in our database
        const validBacklinkData = [];

        for (const link of payload.links_created) {
          // Check if the referred business ID exists in our database
          const businessExists = await prisma.business.findUnique({
            where: { id: link.businessId },
            select: { id: true },
          });

          if (businessExists) {
            validBacklinkData.push({
              sourceBlogUrl: blogUrl,
              sourceBusinessId: blog.businessId,
              referredBlogUrl: link.url,
              referredBusinessId: link.businessId,
            });
          } else {
            console.log(
              `⚠️ Skipping backlink for non-existent business ID: ${link.businessId}`
            );
          }
        }

        if (validBacklinkData.length > 0) {
          await prisma.backlinks.createMany({
            data: validBacklinkData,
          });

          console.log(
            `✅ Saved ${validBacklinkData.length} valid backlink records for blog ${blog.id}`
          );
        } else {
          console.log(
            "ℹ️ No valid backlinks to save (all referred business IDs don't exist)"
          );
        }
      } catch (backlinkError) {
        console.error(
          "❌ Backlinks creation failed, but blog was saved to database:",
          backlinkError
        );
      }
    }

    const pineconePayload: BlogPayload = {
      title: payload.title,
      content: payload.content,
      url: blogUrl,
      userId: payload.userId,
      businessId: business.id,
      tags: payload.tags,
      categories: payload.categories,
      seoDescription: payload.meta.seo_description,
    };

    upsertBlog(blog.id, pineconePayload).catch(console.error);

    return sendLegacySuccess(res, {
      message: "Blog Created",
      blogInfo: blog,
    });
  } catch (error: any) {
    if (error instanceof ZodError) {
      return handleValidationError(res, error);
    }

    return sendError(res, "Failed to create blog", 500, error);
  }
}

export async function generateBlogFromPlannedKeywords(
  req: Request,
  res: Response
) {
  try {
    const body = req.body;
    const payload = GET_KEYWORD_INFO.parse(body);

    const businessInfo = await prisma.business.findUnique({
      where: {
        userId: payload.userId,
      },
    });

    if (!businessInfo) {
      return sendError(res, "Business not found", 404);
    }

    await inngest.send({
      name: "blog/generate",
      data: {
        userId: payload.userId,
        keywordId: payload.keywordId,
        businessId: businessInfo.id,
      },
    });

    return sendSuccess(
      res,
      {
        status: "processing",
      },
      "Blog generation started in background"
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return handleValidationError(res, error);
    }

    console.error("Error starting blog generation:", error);
    return sendError(res, "Failed to start blog generation", 500, error);
  }
}

export async function getAllBlogs(req: Request, res: Response) {
  try {
    const body = req.body;
    const payload = GET_ALL_BLOGS.parse(body);

    const blogs = await prisma.blog.findMany({
      where: {
        userId: payload.userId,
      },
      include: {
        business: true,
        meta: true,
        customField: true,
      },
    });

    return sendSuccess(res, { blogs: blogs }, "Blogs retrieved successfully");
  } catch (error) {
    if (error instanceof ZodError) {
      return handleValidationError(res, error);
    }

    return sendError(res, "Failed to retrieve blogs", 500, error);
  }
}

export async function getBlogById(req: Request, res: Response) {
  try {
    const body = req.body;
    const payload = GET_BLOG_BY_ID.parse(body);

    const blog = await prisma.blog.findMany({
      where: {
        id: payload.blogId,
      },
      include: {
        customField: true,
        meta: true,
        business: true,
      },
    });

    return sendSuccess(res, { blog: blog }, "Blog retrieved successfully");
  } catch (error) {
    if (error instanceof ZodError) {
      return handleValidationError(res, error);
    }

    return sendError(res, "Failed to retrieve blog", 500, error);
  }
}

export async function triggerDailyBlogGeneration(req: Request, res: Response) {
  try {
    // Manually trigger the daily scheduler
    await inngest.send({
      name: "inngest/scheduled",
      data: {
        cron: "0 0 * * *",
        function_id: "daily-blog-scheduler",
      },
    });

    return sendSuccess(
      res,
      {
        status: "processing",
      },
      "Daily blog generation triggered manually"
    );
  } catch (error: any) {
    console.error("Error triggering daily blog generation:", error);
    return sendError(
      res,
      "Failed to trigger daily blog generation",
      500,
      error
    );
  }
}
