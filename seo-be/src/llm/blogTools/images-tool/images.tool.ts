import { GoogleGenAI } from "@google/genai";
import axios from "axios";
import { uploadBase64Image } from "../../../lib/cloudinary";

interface ImageResult {
  imageUrl: string;
  altText: string;
  source: "gemini" | "unsplash";
  width?: number;
  height?: number;
  photographer?: string;
  photographerUrl?: string;
}

export async function generateWithGemini(
  query: string
): Promise<ImageResult[]> {
  console.log(`🧠 Attempting to generate image with Gemini...`);

  const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_API_KEY,
  });

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: query,
  });

  const candidate = response.candidates?.[0];
  const images: ImageResult[] = [];

  for (const part of candidate?.content?.parts ?? []) {
    if (part.inlineData) {
      const { data, mimeType } = part.inlineData;
      const base64Uri = `data:${mimeType};base64,${data}`;
      const imageUrl = await uploadBase64Image(base64Uri);
      images.push({
        imageUrl,
        altText: query,
        source: "gemini",
      });
    }
  }

  if (!images.length) {
    throw new Error("Gemini did not return an image");
  }

  return images;
}

export async function fetchFromUnsplash(query: string): Promise<ImageResult[]> {
  console.log(`📸 Fetching image from Unsplash...`);

  if (!process.env.UNSPLASH_ACCESS_KEY) {
    throw new Error("UNSPLASH_ACCESS_KEY is not set in environment variables");
  }

  const response = await axios.get("https://api.unsplash.com/search/photos", {
    params: {
      query: query,
      per_page: 1,
      orientation: "landscape",
    },
    headers: {
      Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
    },
    timeout: 10000,
  });

  const results = response.data.results;

  if (!results || results.length === 0) {
    throw new Error("No images found on Unsplash for this query");
  }

  const photo = results[0];

  return [
    {
      imageUrl: photo.urls.regular,
      altText: photo.alt_description || photo.description || query,
      source: "unsplash",
      width: photo.width,
      height: photo.height,
      photographer: photo.user.name,
      photographerUrl: photo.user.links.html,
    },
  ];
}
