import {
  addKeywordInstruction,
  deleteKeywordById,
  generateBlogForKeyword,
  generateKeywords,
} from "@/actions/content.action";

export interface Blog {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  categories: string[];
  tags: string[];
  slug: string;
  status: "DRAFT" | "PUBLISH";
  meta: {
    seo_title: string;
    seo_description: string;
    focus_keyword: string;
    keywords: string[];
  };
  customField: {
    reading_time: string;
    rating: number;
  };
  featured_media: string;
  blogPublishTime: string;
  blogPublishDate: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Keyword {
  id: string;
  keyword: string;
  keywordInstructions: string | null;
  publishDate: string;
  publishTime: string;
  keywordDiffculty: string;
  keywordSearchVolume: string;
  blogId: string | null;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface Backlink {
  id: string;
  sourceBlogUrl: string;
  sourceBusinessId: string;
  referredBlogUrl: string;
  referredBusinessId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ContentState {
  // Content management actions (no data storage - data is handled by dataStore)
  addBlog: (blog: Blog) => void;
  updateBlog: (id: string, updates: Partial<Blog>) => void;
  deleteBlog: (id: string) => void;
  addKeyword: (keyword: Keyword) => void;
  updateKeyword: (id: string, updates: Partial<Keyword>) => void;
  deleteKeyword: (id: string) => void;
  addBacklink: (backlink: Backlink) => void;
  deleteKeywordById: (keywordId: string) => Promise<void>;
  addKeywordInstruction: (
    keywordId: string,
    instruction: string
  ) => Promise<void>;
  generateBlogForKeyword: (keywordId: string, userId: string) => Promise<void>;
  generateKeywords: (userId: string) => Promise<void>;
}

export const useContentStore = (set: any, get: any): ContentState => ({
  // Content management actions only - data fetching is handled by dataStore

  addBlog: (blog: Blog) => {
    // This would typically update the dataStore or call a server action
    console.log("Adding blog:", blog);
  },

  updateBlog: (id: string, updates: Partial<Blog>) => {
    // This would typically update the dataStore or call a server action
    console.log("Updating blog:", id, updates);
  },

  deleteBlog: (id: string) => {
    // This would typically update the dataStore or call a server action
    console.log("Deleting blog:", id);
  },

  addKeyword: (keyword: Keyword) => {
    // This would typically update the dataStore or call a server action
    console.log("Adding keyword:", keyword);
  },

  updateKeyword: (id: string, updates: Partial<Keyword>) => {
    // This would typically update the dataStore or call a server action
    console.log("Updating keyword:", id, updates);
  },

  deleteKeyword: (id: string) => {
    // This would typically update the dataStore or call a server action
    console.log("Deleting keyword:", id);
  },

  addBacklink: (backlink: Backlink) => {
    // This would typically update the dataStore or call a server action
    console.log("Adding backlink:", backlink);
  },

  deleteKeywordById: async (keywordId: string) => {
    try {
      await deleteKeywordById(keywordId);
      // Refresh dataStore after deletion
      const { fetchKeywords } = get();
      // Note: We would need userId here, but this function doesn't have it
      // This is a limitation of the current design
      console.log("Keyword deleted, should refresh dataStore");
    } catch (error) {
      console.error("Failed to delete keyword:", error);
      throw error;
    }
  },

  addKeywordInstruction: async (keywordId: string, instruction: string) => {
    try {
      await addKeywordInstruction(keywordId, instruction);
      // Refresh dataStore after update
      console.log("Keyword instruction added, should refresh dataStore");
    } catch (error) {
      console.error("Failed to add keyword instruction:", error);
      throw error;
    }
  },

  generateBlogForKeyword: async (keywordId: string, userId: string) => {
    try {
      await generateBlogForKeyword(keywordId, userId);
      // Refresh dataStore after generation
      const { fetchKeywords } = get();
      await fetchKeywords(userId, true); // Force refresh
    } catch (error) {
      console.error("Failed to generate blog:", error);
      throw error;
    }
  },

  generateKeywords: async (userId: string) => {
    try {
      await generateKeywords(userId);
      // Refresh dataStore after generation
      const { fetchKeywords } = get();
      await fetchKeywords(userId, true); // Force refresh
    } catch (error) {
      console.error("Failed to generate keywords:", error);
      throw error;
    }
  },
});
