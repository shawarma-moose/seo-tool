import { Inngest } from "inngest";
import { prisma } from "../config/db.config";
import { generateBlogFromKeywordLLM } from "../llm/keywords/generate-blog-from-keyword";
import { generateNewKeywordLLM } from "../llm/keywords/generate-new-keyword.llm";

export const inngest = new Inngest({
  id: "seo-be",

  isDev:
    process.env.NODE_ENV === "development" ||
    process.env.INNGEST_DEV === "true",
});

export const generateKeywordsTask = inngest.createFunction(
  { id: "generate-keywords" },
  { event: "keywords/generate" },
  async ({ event, step }) => {
    const { userId } = event.data;

    return await step.run("generate-keywords", async () => {
      try {
        const businessInfo = await prisma.business.findUnique({
          where: {
            userId: userId,
          },
          include: {
            keywords: true,
            competitiors: true,
            competitiveAdvantage: true,
            currentRanking: true,
          },
        });

        if (!businessInfo) {
          throw new Error("Business not found");
        }

        const lastKeywords = await prisma.plan.findMany({
          where: {
            userId: userId,
          },
          orderBy: {
            publishDate: "desc",
          },
          take: 30,
        });

        const newKeywords = await generateNewKeywordLLM(
          JSON.stringify(businessInfo),
          JSON.stringify(lastKeywords),
          userId
        );

        return {
          success: true,
          message: "Keywords generated successfully",
          data: newKeywords,
        };
      } catch (error) {
        console.error("Error generating keywords:", error);
        throw error;
      }
    });
  }
);

export const generateBlogTask = inngest.createFunction(
  { id: "generate-blog" },
  { event: "blog/generate" },
  async ({ event, step }) => {
    const { userId, keywordId, businessId } = event.data;

    return await step.run("generate-blog", async () => {
      try {
        const keywordInfo = await prisma.plan.findUnique({
          where: {
            id: keywordId,
          },
        });

        if (!keywordInfo) {
          throw new Error("Keyword not found");
        }

        const businessInfo = await prisma.business.findUnique({
          where: {
            userId: userId,
          },
          include: {
            keywords: true,
            competitiveAdvantage: true,
            competitiors: true,
            currentRanking: true,
            User: true,
          },
        });

        if (!businessInfo) {
          throw new Error("Business not found");
        }

        const blog = await generateBlogFromKeywordLLM(
          JSON.stringify(businessInfo),
          JSON.stringify(keywordInfo),
          userId,
          businessId,
          {
            businessCity: businessInfo.businessCity,
            businessState: businessInfo.businessState,
            businessCountry: businessInfo.businessCountry,
            businessAddress: businessInfo.businessAddress,
          }
        );

        return {
          success: true,
          message: "Blog generated successfully",
          data: blog,
        };
      } catch (error) {
        console.error("Error generating blog:", error);
        throw error;
      }
    });
  }
);

export const dailyBlogScheduler = inngest.createFunction(
  { id: "daily-blog-scheduler" },
  { cron: "0 0 * * *" }, // Runs at 12:00 AM daily (UTC)
  async ({ step }) => {
    return await step.run("schedule-daily-blogs", async () => {
      try {
        console.log("🕛 Starting daily blog generation for all users...");

        // Get today's date in YYYY-MM-DD format
        const today = new Date().toISOString().split("T")[0];

        // Find all users who have keywords scheduled for today
        const usersWithKeywords = await prisma.plan.findMany({
          where: {
            publishDate: today,
            deletedAt: null,
          },
          select: {
            id: true,
            userId: true,
            keyword: true,
            publishTime: true,
          },
          distinct: ["userId"], // Get unique users only
        });

        if (usersWithKeywords.length === 0) {
          console.log("📝 No users have keywords scheduled for today");
          return {
            message: "No blogs to generate today",
            count: 0,
            date: today,
          };
        }

        console.log(
          `📊 Found ${usersWithKeywords.length} users with keywords for today`
        );

        // Process users one by one to avoid memory issues on your 2GB droplet
        const results = [];

        for (const userKeyword of usersWithKeywords) {
          try {
            // Get user's business info
            const businessInfo = await prisma.business.findUnique({
              where: { userId: userKeyword.userId },
              select: { id: true },
            });

            if (!businessInfo) {
              console.warn(
                `⚠️ No business found for user ${userKeyword.userId}`
              );
              results.push({
                userId: userKeyword.userId,
                status: "no_business",
              });
              continue;
            }

            // Trigger individual blog generation
            await inngest.send({
              name: "blog/generate",
              data: {
                userId: userKeyword.userId,
                keywordId: userKeyword.id,
                businessId: businessInfo.id,
                scheduledTime: userKeyword.publishTime,
              },
            });

            results.push({
              userId: userKeyword.userId,
              status: "scheduled",
              keywordId: userKeyword.id,
            });

            console.log(
              `✅ Scheduled blog generation for user ${userKeyword.userId}`
            );

            // Small delay between users to prevent memory buildup
            await new Promise((resolve) => setTimeout(resolve, 1000));
          } catch (error: any) {
            console.error(
              `❌ Error scheduling blog for user ${userKeyword.userId}:`,
              error
            );
            results.push({
              userId: userKeyword.userId,
              status: "error",
              error: error.message,
            });
          }
        }

        const successful = results.filter(
          (r) => r.status === "scheduled"
        ).length;
        const failed = results.filter((r) => r.status === "error").length;

        console.log(
          `✅ Daily scheduling complete: ${successful} scheduled, ${failed} failed`
        );

        return {
          message: "Daily blog generation scheduled",
          date: today,
          totalUsers: usersWithKeywords.length,
          successful,
          failed,
          results,
        };
      } catch (error) {
        console.error("❌ Error in daily blog scheduler:", error);
        throw error;
      }
    });
  }
);

// Export the functions array
export const functions = [
  generateKeywordsTask,
  generateBlogTask,
  dailyBlogScheduler, // Add this
];
