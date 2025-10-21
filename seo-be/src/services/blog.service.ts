import { Router } from "express";
import {
  generateBlogFromPlannedKeywords,
  getAllBlogs,
  getBlogById,
  postBlog,
  triggerDailyBlogGeneration,
} from "../controllers/blog.controller";

const BlogRouter: Router = Router();

BlogRouter.post("/new", postBlog);
BlogRouter.post("/generate-blog", generateBlogFromPlannedKeywords);
BlogRouter.post("/all-blogs", getAllBlogs);
BlogRouter.post("/blog-info", getBlogById);
BlogRouter.post("/trigger-daily-blog-generation", triggerDailyBlogGeneration);

export default BlogRouter;
