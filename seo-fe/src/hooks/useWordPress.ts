import { useAppStore } from "@/store";
import { useUser } from "@clerk/nextjs";
import { useEffect } from "react";

export function useWordPress() {
  const { isLoaded, isSignedIn, user } = useUser();
  const {
    integration,
    isLoading,
    fetchWordPressData,
    connectWordPress,
    updateWordPressCredentials,
    deleteWordPressIntegration,
  } = useAppStore();

  useEffect(() => {
    console.log("useWordPress effect triggered:", {
      isLoaded,
      isSignedIn,
      userId: user?.id,
    });
    if (isLoaded && isSignedIn && user?.id) {
      console.log("Fetching WordPress data for user:", user.id);
      fetchWordPressData(user.id, false); // Don't force refresh by default
    }
  }, [isLoaded, isSignedIn, user?.id]); // Removed fetchWordPressData from dependencies

  return {
    integration,
    isLoading,
    isConnected: !!integration,
    refreshData: () => user?.id && fetchWordPressData(user.id, true),
    connectWordPress: (
      websiteUrl: string,
      username: string,
      appPassword: string
    ) =>
      user?.id && connectWordPress(user.id, websiteUrl, username, appPassword),
    updateWordPressCredentials: (
      websiteUrl: string,
      username: string,
      appPassword: string
    ) =>
      user?.id &&
      updateWordPressCredentials(user.id, websiteUrl, username, appPassword),
    deleteWordPressIntegration: () =>
      user?.id && deleteWordPressIntegration(user.id),
  };
}
