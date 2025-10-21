import { XMLParser } from "fast-xml-parser";
import fetch from "node-fetch";
import puppeteer from "puppeteer";

export async function scrapeWebsite(url: string) {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
  const page = await browser.newPage();

  await page.goto(url, { waitUntil: "networkidle2" });

  const data = await page.evaluate(() => {
    const metaTags = Array.from(document.querySelectorAll("meta")).map((m) => ({
      name: m.getAttribute("name") || m.getAttribute("property"),
      content: m.getAttribute("content"),
    }));

    const headers: any = {};
    ["h1", "h2", "h3", "h4", "h5", "h6"].forEach((tag) => {
      headers[tag] = Array.from(document.querySelectorAll(tag)).map(
        (h) => h.textContent?.trim() || ""
      );
    });

    const canonical =
      document.querySelector("link[rel='canonical']")?.getAttribute("href") ||
      null;

    const links = Array.from(document.querySelectorAll("a")).map((a) => ({
      href: a.href,
      text: a.textContent?.trim() || "",
      rel: a.rel || "",
    }));

    const scripts = Array.from(document.querySelectorAll("script")).map(
      (s) => ({
        src: s.getAttribute("src"),
        type: s.getAttribute("type"),
        jsonLD: s.type === "application/ld+json" ? s.textContent?.trim() : null,
      })
    );

    const bodyText = document.body.innerText || "";
    const wordCount = bodyText.split(/\s+/).filter(Boolean).length;

    return {
      title: document.title,
      metaTags,
      headers,
      canonical,
      links,
      scripts,
      wordCount,
      bodyText: bodyText.slice(0, 7000), // truncate to 2k chars for token control
    };
  });

  await browser.close();
  return data;
}

export async function scrapeWebsiteUrl(url: string) {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  await page.goto(url, { waitUntil: "networkidle2" });

  const data = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll("a")).map((a) => ({
      href: a.href,
      text: a.textContent?.trim() || "",
      rel: a.rel || "",
    }));

    return {
      links,
    };
  });

  await browser.close();
  return data;
}

export async function fetchSitemapUrls(sitemapUrl: string): Promise<string[]> {
  const res = await fetch(sitemapUrl);
  if (!res.ok) throw new Error(`Failed to fetch sitemap: ${res.status}`);
  const xml = await res.text();

  const parser = new XMLParser();
  const parsed = parser.parse(xml);

  const urls: string[] = [];

  if (parsed.sitemapindex?.sitemap) {
    const sitemaps = Array.isArray(parsed.sitemapindex.sitemap)
      ? parsed.sitemapindex.sitemap
      : [parsed.sitemapindex.sitemap];

    for (const s of sitemaps) {
      if (s.loc) {
        const childUrls = await fetchSitemapUrls(s.loc);
        urls.push(...childUrls);
      }
    }
  } else if (parsed.urlset?.url) {
    const urlEntries = Array.isArray(parsed.urlset.url)
      ? parsed.urlset.url
      : [parsed.urlset.url];
    urlEntries.forEach((u: any) => u.loc && urls.push(u.loc));
  }

  return urls;
}
