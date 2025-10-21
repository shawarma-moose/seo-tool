"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useDashboard } from "@/hooks/useDashboard";
import { useUser } from "@clerk/nextjs";
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  Clock,
  FileText,
  Link as LinkIcon,
  Plus,
  Settings,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import Link from "next/link";
import SidebarLayout from "../page";

export default function DashboardComponent() {
  const { isLoaded, isSignedIn, user } = useUser();
  const {
    stats,
    recentActivity,
    upcomingContent,
    keywordOpportunities,
    isLoading,
  } = useDashboard();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "pending":
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case "error":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            Completed
          </Badge>
        );
      case "pending":
        return <Badge variant="secondary">Pending</Badge>;
      case "error":
        return <Badge variant="destructive">Error</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  if (!isLoaded) {
    return (
      <SidebarLayout breadcrumbPage="Dashboard">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading user...</p>
          </div>
        </div>
      </SidebarLayout>
    );
  }

  if (!isSignedIn) {
    return (
      <SidebarLayout breadcrumbPage="Dashboard">
        <div className="flex items-center justify-center min-h-[400px]">
          <p className="text-muted-foreground">
            Please sign in to access your dashboard.
          </p>
        </div>
      </SidebarLayout>
    );
  }

  if (isLoading) {
    return (
      <SidebarLayout breadcrumbPage="Dashboard">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout breadcrumbPage="Dashboard">
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground capitalize">
              Welcome back, {user?.firstName || "User"}!
            </h1>
            <p className="text-muted-foreground mt-1">
              Here's what's happening with your SEO campaign today.
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild>
              <Link href="/dashboard/project/all-content">
                <Plus className="w-4 h-4 mr-2" />
                New Content
              </Link>
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() =>
              (window.location.href = "/dashboard/project/all-content")
            }
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Content
              </CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.totalContent || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats?.completionRate || 0}% completion rate
              </p>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() =>
              (window.location.href = "/dashboard/project/all-content")
            }
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Published</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.publishedContent || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats && stats.totalContent > 0
                  ? Math.round(
                      ((stats.publishedContent || 0) / stats.totalContent) * 100
                    )
                  : 0}
                % of total
              </p>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() =>
              (window.location.href = "/dashboard/project/all-backlinks")
            }
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Backlinks</CardTitle>
              <LinkIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.totalBacklinks || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Total earned backlinks
              </p>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() =>
              (window.location.href = "/dashboard/project/content-plan")
            }
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Pending Tasks
              </CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.pendingTasks || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Keywords without content
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Additional Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() =>
              (window.location.href = "/dashboard/project/content-plan")
            }
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Keywords
              </CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.totalKeywords || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Keywords in your plan
              </p>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() =>
              (window.location.href = "/dashboard/publish-console")
            }
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">WordPress</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.wordpressConnected ? "Connected" : "Not Connected"}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats?.wordpressConnected
                  ? "Auto-publish enabled"
                  : "Setup required"}
              </p>
            </CardContent>
          </Card>

          {/* Temporarily hidden - GMB API pending approval */}
          {/* <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() =>
              (window.location.href = "/dashboard/google-my-business")
            }
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Google My Business
              </CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.gmbConnected ? "Connected" : "Not Connected"}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats?.gmbConnected ? "Local SEO enabled" : "Setup required"}
              </p>
            </CardContent>
          </Card> */}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">SEO Health</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats && stats.completionRate > 80
                  ? "Excellent"
                  : stats && stats.completionRate > 60
                  ? "Good"
                  : "Needs Work"}
              </div>
              <p className="text-xs text-muted-foreground">
                Based on content completion
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common tasks to get you started</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start"
                asChild
              >
                <Link href="/dashboard/project/content-plan">
                  <Calendar className="w-4 h-4 mr-2" />
                  View Content Calendar
                </Link>
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                asChild
              >
                <Link href="/dashboard/project/all-content">
                  <FileText className="w-4 h-4 mr-2" />
                  Manage Content
                </Link>
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                asChild
              >
                <Link href="/dashboard/project/all-backlinks">
                  <LinkIcon className="w-4 h-4 mr-2" />
                  Check Backlinks
                </Link>
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                asChild
              >
                <Link href="/dashboard/business-settings">
                  <Settings className="w-4 h-4 mr-2" />
                  Business Settings
                </Link>
              </Button>
              {/* Temporarily hidden - GMB API pending approval */}
              {/* <Button
                variant="outline"
                className="w-full justify-start"
                asChild
              >
                <Link href="/dashboard/google-my-business">
                  <Building2 className="w-4 h-4 mr-2" />
                  Google My Business
                </Link>
              </Button> */}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>
                Latest updates from your SEO campaign
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.length > 0 ? (
                  recentActivity.map((activity: any) => (
                    <div
                      key={activity.id}
                      className="flex items-center space-x-3"
                    >
                      {getStatusIcon(activity.status)}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {activity.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {activity.timestamp}
                        </p>
                      </div>
                      {getStatusBadge(activity.status)}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No recent activity
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Content & Opportunities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Content */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Upcoming Content
              </CardTitle>
              <CardDescription>
                Scheduled content for the next few days
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {upcomingContent.length > 0 ? (
                  upcomingContent.map((content: any) => (
                    <div
                      key={content.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium">{content.keyword}</p>
                        <p className="text-xs text-muted-foreground">
                          {content.publishDate} at {content.publishTime}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">
                          Vol: {content.searchVolume}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Diff: {content.difficulty}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No upcoming content scheduled
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Keyword Opportunities */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="w-5 h-5 mr-2" />
                Keyword Opportunities
              </CardTitle>
              <CardDescription>
                High-value keywords without content
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {keywordOpportunities.length > 0 ? (
                  keywordOpportunities.map((opportunity: any) => (
                    <div
                      key={opportunity.id}
                      className="flex items-center justify-between p-3 bg-blue-50 rounded-lg"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium">
                          {opportunity.keyword}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Search Volume: {opportunity.searchVolume}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">
                          Difficulty: {opportunity.difficulty}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No keyword opportunities available
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </SidebarLayout>
  );
}
