"use client";

import { getSitemapUrls } from "@/actions/sitemap.action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUser } from "@clerk/nextjs";
import { Loader2 } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import SidebarLayout from "../../page";

export default function SettingsPage() {
  const { isLoaded, isSignedIn, user } = useUser();
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [sitemapUrls, setSitemapUrls] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (user?.id) {
      startTransition(async () => {
        try {
          const urls = await getSitemapUrls(user.id);
          setSitemapUrls(urls);
        } catch {
          setMessage("Failed to load sitemap URLs");
        }
      });
    }
  }, [user?.id]);

  return (
    <SidebarLayout breadcrumbPage="Settings">
      <div className="max-w-4xl mx-auto mt-8 bg-white border rounded-xl shadow-sm p-6">
        <div className="flex flex-col gap-6">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Website Settings
            </h1>
            <p className="text-gray-500 mt-1">
              Manage your sitemap and connected content sources.
            </p>
          </div>

          <div className="bg-white border rounded-lg p-5">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              Sitemap URLs
            </h3>
            {isPending && sitemapUrls.length === 0 ? (
              <div className="flex items-center justify-center py-10 text-gray-400">
                <Loader2 className="animate-spin w-5 h-5 mr-2" />
                Loading sitemap...
              </div>
            ) : sitemapUrls.length === 0 ? (
              <div className="bg-slate-50 border rounded-lg p-5 flex flex-col gap-3">
                <h2 className="text-lg font-semibold text-gray-800">
                  Sitemap URL
                </h2>
                <p className="text-sm text-gray-600">
                  Add or update your sitemap URL so we can fetch and sync your
                  blog posts automatically.
                </p>

                <div className="flex gap-3 items-center mt-2">
                  <Input
                    type="url"
                    placeholder="https://example.com/sitemap.xml"
                    className="max-w-md border-gray-300 focus-visible:ring-blue-500"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                  />
                  <Button
                    size="lg"
                    disabled={isPending}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save"
                    )}
                  </Button>
                </div>

                {message && (
                  <p
                    className={`text-sm mt-2 transition-all ${
                      message.startsWith("✅")
                        ? "text-green-600"
                        : message.startsWith("❌")
                        ? "text-red-600"
                        : "text-gray-600"
                    }`}
                  >
                    {message}
                  </p>
                )}
              </div>
            ) : (
              <ul className="space-y-2 mt-4 max-h-[400px] overflow-y-auto">
                {sitemapUrls.map((url) => (
                  <li
                    key={url}
                    className="text-sm bg-slate-50 hover:bg-slate-100 transition-colors rounded-md p-2"
                  >
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline break-words"
                    >
                      {url}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}
