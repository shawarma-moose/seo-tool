"use server";

import { prisma } from "@/config/db.config";

export async function getSitemapUrls(userId: string) {
  try {
    const sitemap = await prisma.sitemapUrls.findFirst({
      where: { userId },
    });

    if (!sitemap) return [];

    return sitemap.urls as string[];
  } catch (error) {
    console.error("Error fetching sitemap:", error);
    throw new Error("Failed to fetch sitemap");
  }
}
