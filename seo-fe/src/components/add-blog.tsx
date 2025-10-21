"use client";

import { BASE_BACKEND_URL } from "@/lib/constants";
import { useUser } from "@clerk/nextjs";
import axios from "axios";
import { useState } from "react";
import { toast } from "sonner";

export default function AddBlog() {
  const { isLoaded, isSignedIn, user } = useUser();
  const [loading, setLoading] = useState(false);

  const handleAddBlog = async () => {
    if (!isLoaded) {
      toast.info("Checking session...");
      return;
    }

    if (!isSignedIn || !user?.id) {
      toast.error("Please sign in to continue.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${BASE_BACKEND_URL}/api/v1/llm/generate-blog`,
        { userId: user.id }
      );

      if (response.status === 200) {
        toast.success("Blog created successfully!");
        console.log("Blog:", response.data);
      } else {
        toast.error("Failed to create blog.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong while creating the blog.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-between max-w-7xl m-auto mt-6">
      <h2 className="custom-h2 text-xl">All Your Blogs</h2>
      {/* <Button
        onClick={handleAddBlog}
        className="cursor-pointer"
        disabled={!isLoaded || !isSignedIn || loading}
      >
        {loading ? <Spinner /> : "Add Blog"}
      </Button> */}
    </div>
  );
}
