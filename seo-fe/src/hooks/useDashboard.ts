import { useAppStore } from "@/store";
import { useUser } from "@clerk/nextjs";
import { useEffect } from "react";

export function useDashboard() {
  const { isLoaded, isSignedIn, user } = useUser();
  const {
    stats,
    recentActivity,
    upcomingContent,
    keywordOpportunities,
    isLoading,
    fetchDashboardData,
    refreshData,
  } = useAppStore();

  useEffect(() => {
    console.log("useDashboard effect triggered:", {
      isLoaded,
      isSignedIn,
      userId: user?.id,
    });
    if (isLoaded && isSignedIn && user?.id) {
      console.log("Fetching dashboard data for user:", user.id);
      fetchDashboardData(user.id, false); // Don't force refresh by default
    }
  }, [isLoaded, isSignedIn, user?.id]); // Removed fetchDashboardData from dependencies

  return {
    stats,
    recentActivity,
    upcomingContent,
    keywordOpportunities,
    isLoading,
    refreshData: () => user?.id && refreshData(user.id),
  };
}
