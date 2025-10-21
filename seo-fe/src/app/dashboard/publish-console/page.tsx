"use client";

import {
  testDatabaseConnection,
  testWordPressTable,
} from "@/actions/test.action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useWordPress } from "@/hooks/useWordPress";
import { useUser } from "@clerk/nextjs";
import { CheckCircle, Edit, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import SidebarLayout from "../page";

export default function PublishConsole() {
  const { isLoaded, isSignedIn, user } = useUser();
  const {
    integration: wordpressIntegration,
    isLoading,
    isConnected,
    refreshData,
    connectWordPress,
    updateWordPressCredentials,
    deleteWordPressIntegration,
  } = useWordPress();

  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [username, setUsername] = useState("");
  const [appPassword, setAppPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Debug logging
  console.log("Publish Console Component:", {
    wordpressIntegration,
    isLoading,
    isConnected,
    isLoaded,
    isSignedIn,
    userId: user?.id,
  });

  const testDatabase = async () => {
    try {
      console.log("Testing database connection...");
      const dbTest = await testDatabaseConnection();
      console.log("Database test result:", dbTest);

      console.log("Testing WordPress table...");
      const tableTest = await testWordPressTable();
      console.log("WordPress table test result:", tableTest);

      toast.success("Database tests completed - check console for results");
    } catch (error) {
      console.error("Database test failed:", error);
      toast.error("Database test failed - check console for details");
    }
  };

  // Set platform when integration is loaded
  useState(() => {
    if (wordpressIntegration) {
      setSelectedPlatform("wordpress");
    }
  });

  const handleConnectWordPress = async () => {
    if (!isLoaded || !isSignedIn) {
      setMessage("Error: User not authenticated.");
      return;
    }

    setMessage(null);

    if (!websiteUrl || !username || !appPassword) {
      setMessage("Please enter complete info.");
      return;
    }

    try {
      if (wordpressIntegration) {
        await updateWordPressCredentials(websiteUrl, username, appPassword);
        setMessage("WordPress credentials updated successfully!");
        toast.success("WordPress credentials updated successfully!");
      } else {
        await connectWordPress(websiteUrl, username, appPassword);
        setMessage("Successfully connected to WordPress!");
        toast.success("Successfully connected to WordPress!");
        setSelectedPlatform("wordpress");
      }

      // Clear form if it was a new connection
      if (!wordpressIntegration) {
        setWebsiteUrl("");
        setUsername("");
        setAppPassword("");
      }
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to connect WordPress:", error);
      const errorMessage =
        "Failed to connect. Please check your credentials and try again.";
      setMessage(errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleEditCredentials = () => {
    if (wordpressIntegration) {
      setWebsiteUrl(wordpressIntegration.websiteUrl);
      setUsername(wordpressIntegration.username);
      setAppPassword(wordpressIntegration.app_password);
      setIsEditing(true);
    }
  };

  const handleCancelEdit = () => {
    setWebsiteUrl("");
    setUsername("");
    setAppPassword("");
    setIsEditing(false);
    setMessage(null);
  };

  const handleDeleteWordPress = async () => {
    try {
      await deleteWordPressIntegration();
      setSelectedPlatform(null);
      toast.success("WordPress integration deleted successfully!");
    } catch (error) {
      console.error("Failed to delete WordPress integration:", error);
      toast.error("Failed to delete WordPress integration");
    }
  };

  if (!isLoaded) {
    return (
      <SidebarLayout breadcrumbPage="Publish Console">
        <div className="flex items-center justify-center min-h-[500px]">
          <p className="text-muted-foreground">Loading user session...</p>
        </div>
      </SidebarLayout>
    );
  }

  if (!isSignedIn) {
    return (
      <SidebarLayout breadcrumbPage="Publish Console">
        <div className="flex items-center justify-center min-h-[500px]">
          <p className="text-muted-foreground">Please sign in to continue.</p>
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout breadcrumbPage="Publish Console">
      <div>
        <div className="border max-w-4xl m-auto rounded-sm">
          <h1 className="custom-h1 border-b font-semibold p-4">
            Publish Console
          </h1>
          <div className="p-4">
            <div className="border p-4 mx-4 space-y-6 rounded-sm">
              {/* Auto Publish */}
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="font-semibold custom-h2">Auto Publish</h2>
                  <p className="text-md text-gray-500">
                    Automatically publish articles to your blog one day after
                    they are generated.
                  </p>
                </div>
                <Switch checked={true} />
              </div>

              {/* Connect Blog */}
              <div>
                <h2 className="font-semibold custom-h2">Connect Your Blog</h2>
                <p className="text-md text-gray-500">
                  Connect your blog to automatically publish generated content
                  to your blog.
                </p>

                <div className="flex gap-2 items-center mt-4">
                  <Button
                    variant={
                      selectedPlatform === "wordpress" ? "default" : "outline"
                    }
                    size="lg"
                    onClick={() =>
                      setSelectedPlatform(
                        selectedPlatform === "wordpress" ? null : "wordpress"
                      )
                    }
                  >
                    WordPress
                  </Button>
                  <Button
                    variant={
                      selectedPlatform === "webflow" ? "default" : "outline"
                    }
                    size="lg"
                    onClick={() =>
                      setSelectedPlatform(
                        selectedPlatform === "webflow" ? null : "webflow"
                      )
                    }
                  >
                    Webflow
                  </Button>
                </div>

                {/* WordPress Fields */}
                {selectedPlatform === "wordpress" && (
                  <div className="mt-6 space-y-4">
                    {wordpressIntegration && !isEditing ? (
                      // Show connected state
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <CheckCircle className="h-5 w-5 text-green-600" />
                            <div>
                              <h3 className="font-medium text-green-800">
                                WordPress Connected
                              </h3>
                              <p className="text-sm text-green-600">
                                Connected to: {wordpressIntegration.websiteUrl}
                              </p>
                              <p className="text-sm text-green-600">
                                Username: {wordpressIntegration.username}
                              </p>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleEditCredentials}
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Edit
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleDeleteWordPress}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              Delete
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      // Show connection form
                      <>
                        <div className="flex justify-between items-center">
                          <h3 className="text-lg font-medium">
                            WordPress Integration
                          </h3>
                          <div className="flex space-x-2">
                            <Button
                              onClick={testDatabase}
                              variant="outline"
                              size="sm"
                            >
                              Test Database
                            </Button>
                            <Button
                              onClick={refreshData}
                              variant="outline"
                              size="sm"
                            >
                              Refresh
                            </Button>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="wp-url">WordPress Site URL</Label>
                          <Input
                            id="wp-url"
                            type="url"
                            placeholder="https://your-site.com"
                            className="max-w-md"
                            value={websiteUrl}
                            onChange={(e) => setWebsiteUrl(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="wp-username">Username</Label>
                          <Input
                            id="wp-username"
                            type="text"
                            placeholder="Enter your WordPress username"
                            className="max-w-md"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="wp-password">
                            Application Password
                          </Label>
                          <Input
                            id="wp-password"
                            type="password"
                            placeholder="Enter your WordPress application password"
                            className="max-w-md"
                            value={appPassword}
                            onChange={(e) => setAppPassword(e.target.value)}
                          />
                        </div>

                        <div className="flex space-x-2">
                          <Button
                            className="mt-4"
                            onClick={handleConnectWordPress}
                            disabled={isLoading}
                          >
                            {isLoading
                              ? "Connecting..."
                              : isEditing
                              ? "Update Credentials"
                              : "Connect WordPress"}
                          </Button>

                          {isEditing && (
                            <Button
                              variant="outline"
                              className="mt-4"
                              onClick={handleCancelEdit}
                              disabled={isLoading}
                            >
                              Cancel
                            </Button>
                          )}
                        </div>

                        {message && (
                          <p
                            className={`mt-2 text-sm ${
                              message.startsWith("Failed")
                                ? "text-red-500"
                                : "text-green-500"
                            }`}
                          >
                            {message}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* Webflow Fields */}
                {selectedPlatform === "webflow" && (
                  <div className="mt-6 space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="webflow-url">Webflow Site URL</Label>
                      <Input
                        id="webflow-url"
                        type="url"
                        placeholder="https://your-site.webflow.io"
                        className="max-w-md"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="webflow-api">API Key</Label>
                      <Input
                        id="webflow-api"
                        type="password"
                        placeholder="Enter your Webflow API key"
                        className="max-w-md"
                      />
                    </div>
                    <Button className="mt-4">Connect Webflow</Button>
                  </div>
                )}
              </div>

              {/* Publish Options */}
              <div>
                <h2 className="font-semibold custom-h2">Publish As</h2>
                <div className="flex gap-2 items-center mt-4">
                  <Button size="lg">Draft</Button>
                  <Button variant="outline" size="lg">
                    Published
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}
