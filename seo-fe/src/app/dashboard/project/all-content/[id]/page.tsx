"use client";

import { getBlogById } from "@/actions/content.action";
import SidebarLayout from "@/app/dashboard/page";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import BlogInfo from "../components/blogInfo";

export default function BlogDetails() {
  const params = useParams<{ id: string }>();

  const [blog, setBlog] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const blogData = await getBlogById(params.id);
        setBlog(blogData);
      } catch (err) {
        console.error("Failed to fetch blog info:", err);
        setError("Failed to load blog details");
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchBlog();
    }
  }, [params.id]);

  return (
    <SidebarLayout breadcrumbPage={`Project / All Content / Blog Info`}>
      <div className="max-w-7xl m-auto">
        {loading && <p>Loading blog details...</p>}
        {error && <h1 className="text-red-600">{error}</h1>}

        {blog && <BlogInfo blog={blog} />}
      </div>
    </SidebarLayout>
  );
}
