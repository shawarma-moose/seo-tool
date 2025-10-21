"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { BASE_BACKEND_URL } from "@/lib/constants";
import { RedirectToSignIn, useUser } from "@clerk/nextjs";
import axios from "axios";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Globe,
  Loader2,
  Map,
  Settings,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Onboarding() {
  const router = useRouter();
  const { isLoaded, isSignedIn, user } = useUser();

  const [currentStep, setCurrentStep] = useState(1);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [sitemapUrl, setSitemapUrl] = useState("");

  // Geographic Information
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessCity, setBusinessCity] = useState("");
  const [businessState, setBusinessState] = useState("");
  const [businessCountry, setBusinessCountry] = useState("");
  const [serviceArea, setServiceArea] = useState("local");

  // Target Audience & Content Preferences
  const [targetAudience, setTargetAudience] = useState("");
  const [contentTone, setContentTone] = useState("professional");
  const [publishingFrequency, setPublishingFrequency] = useState("weekly");
  const [preferredContentTypes, setPreferredContentTypes] = useState<string[]>(
    []
  );

  // Google My Business Integration
  const [gmbConnected, setGmbConnected] = useState(false);

  // WordPress Integration
  const [wpWebsiteUrl, setWpWebsiteUrl] = useState("");
  const [wpUsername, setWpUsername] = useState("");
  const [wpAppPassword, setWpAppPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState("");

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading user...</p>
        </div>
      </div>
    );
  }

  if (!isSignedIn) return <RedirectToSignIn />;

  const userId = user.id;

  const steps = [
    {
      id: 1,
      title: "Website URL",
      description: "Enter your website URL to get started",
      icon: Globe,
    },
    {
      id: 2,
      title: "Business Location",
      description: "Tell us about your business location and service area",
      icon: Map,
    },
    {
      id: 3,
      title: "Target Audience",
      description: "Help us understand your customers and content preferences",
      icon: Settings,
    },
    {
      id: 4,
      title: "Sitemap URL",
      description: "Add your sitemap URL for better SEO analysis",
      icon: Map,
    },
    // Temporarily hidden - GMB API pending approval
    // {
    //   id: 5,
    //   title: "Google My Business",
    //   description: "Connect your GMB profile (optional)",
    //   icon: Building2,
    // },
    {
      id: 5,
      title: "WordPress Integration",
      description: "Connect your WordPress site for content publishing",
      icon: Settings,
    },
  ];

  const handleWebsiteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    setProgress(0);
    setLoadingMessage("Analyzing your website...");

    const progressInterval = setInterval(() => {
      setProgress((prev) => (prev >= 85 ? prev : prev + Math.random() * 8 + 2));
    }, 2500);

    try {
      const response = await axios.post(
        `${BASE_BACKEND_URL}/api/v1/llm/account-setup`,
        { websiteUrl, userId }
      );

      clearInterval(progressInterval);
      setProgress(100);
      setLoadingMessage("Website analysis complete!");

      if (response.status === 200) {
        setTimeout(() => {
          setMessage("Website submitted successfully!");
          setCurrentStep(2);
          setLoading(false);
          setProgress(0);
          setLoadingMessage("");
        }, 800);
      } else {
        setError(response.data?.message || "Something went wrong");
        setLoading(false);
        setProgress(0);
        setLoadingMessage("");
      }
    } catch (err) {
      clearInterval(progressInterval);
      setError("Something went wrong. Please try again.");
      setLoading(false);
      setProgress(0);
      setLoadingMessage("");
    }
  };

  const handleLocationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    setProgress(0);
    setLoadingMessage("Saving location information...");

    const progressInterval = setInterval(() => {
      setProgress((prev) => (prev >= 85 ? prev : prev + Math.random() * 6 + 3));
    }, 1000);

    try {
      // Save location information to business profile
      const response = await axios.post(
        `${BASE_BACKEND_URL}/api/v1/business/update-location`,
        {
          userId,
          businessAddress,
          businessCity,
          businessState,
          businessCountry,
          serviceArea,
        }
      );

      clearInterval(progressInterval);
      setProgress(100);
      setLoadingMessage("Location saved!");

      if (response.status === 200) {
        setTimeout(() => {
          setMessage("Location information saved successfully!");
          setCurrentStep(3);
          setLoading(false);
          setProgress(0);
          setLoadingMessage("");
        }, 600);
      } else {
        setError(response.data?.message || "Something went wrong");
        setLoading(false);
        setProgress(0);
        setLoadingMessage("");
      }
    } catch (err) {
      clearInterval(progressInterval);
      setError("Something went wrong. Please try again.");
      setLoading(false);
      setProgress(0);
      setLoadingMessage("");
    }
  };

  const handleAudienceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    setProgress(0);
    setLoadingMessage("Saving audience preferences...");

    const progressInterval = setInterval(() => {
      setProgress((prev) => (prev >= 85 ? prev : prev + Math.random() * 6 + 3));
    }, 1000);

    try {
      // Save audience and content preferences
      const response = await axios.post(
        `${BASE_BACKEND_URL}/api/v1/business/update-preferences`,
        {
          userId,
          targetAudience,
          contentTone,
          publishingFrequency,
          preferredContentTypes,
        }
      );

      clearInterval(progressInterval);
      setProgress(100);
      setLoadingMessage("Preferences saved!");

      if (response.status === 200) {
        setTimeout(() => {
          setMessage("Audience preferences saved successfully!");
          setCurrentStep(4);
          setLoading(false);
          setProgress(0);
          setLoadingMessage("");
        }, 600);
      } else {
        setError(response.data?.message || "Something went wrong");
        setLoading(false);
        setProgress(0);
        setLoadingMessage("");
      }
    } catch (err) {
      clearInterval(progressInterval);
      setError("Something went wrong. Please try again.");
      setLoading(false);
      setProgress(0);
      setLoadingMessage("");
    }
  };

  const handleSitemapSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    setProgress(0);
    setLoadingMessage("Processing sitemap...");

    const progressInterval = setInterval(() => {
      setProgress((prev) => (prev >= 85 ? prev : prev + Math.random() * 6 + 3));
    }, 1000);

    try {
      const response = await axios.post(
        `${BASE_BACKEND_URL}/api/v1/business/get-sitemap-url`,
        { websiteUrl: sitemapUrl, userId }
      );

      if (response.status === 200) {
        await axios.post(
          `${BASE_BACKEND_URL}/api/v1/keyword/generate-new-keywords`,
          {
            userId,
          }
        );

        await axios.post(
          `${BASE_BACKEND_URL}/api/v1/onboarding/complete-onboarding`,
          {
            userId,
          }
        );
      }

      clearInterval(progressInterval);
      setProgress(100);
      setLoadingMessage("Setup complete!");

      if (response.status === 200) {
        setTimeout(() => {
          setMessage("Sitemap added successfully!");
          setCurrentStep(5);
          setLoading(false);
          setProgress(0);
          setLoadingMessage("");
        }, 600);
      } else {
        setError(response.data?.message || "Something went wrong");
        setLoading(false);
        setProgress(0);
        setLoadingMessage("");
      }
    } catch (err) {
      clearInterval(progressInterval);
      setError("Something went wrong. Please try again.");
      setLoading(false);
      setProgress(0);
      setLoadingMessage("");
    }
  };

  const handleWordPressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    setProgress(0);
    setLoadingMessage("Connecting to WordPress...");

    const progressInterval = setInterval(() => {
      setProgress((prev) => (prev >= 85 ? prev : prev + Math.random() * 6 + 3));
    }, 1000);

    try {
      // Connect WordPress
      const response = await axios.post(
        `${BASE_BACKEND_URL}/api/v1/wordpress/add-credentials`,
        {
          websiteUrl: wpWebsiteUrl,
          username: wpUsername,
          appPassword: wpAppPassword,
          userId,
        }
      );

      // Mark onboarding complete
      await axios.post(
        `${BASE_BACKEND_URL}/api/v1/onboarding/complete-onboarding`,
        {
          userId,
        }
      );

      clearInterval(progressInterval);
      setProgress(100);
      setLoadingMessage("WordPress connected successfully!");

      if (response.status === 200) {
        setTimeout(() => {
          setMessage("WordPress connected successfully!");
          setTimeout(() => router.replace("/dashboard/home"), 1200);
        }, 600);
      } else {
        setError(response.data?.message || "Something went wrong");
        setLoading(false);
        setProgress(0);
        setLoadingMessage("");
      }
    } catch (err) {
      clearInterval(progressInterval);
      setError(
        "Failed to connect to WordPress. Please check your credentials and try again."
      );
      setLoading(false);
      setProgress(0);
      setLoadingMessage("");
    }
  };

  const handleSkipWordPress = async () => {
    setLoading(true);
    setMessage("");
    setError("");
    setProgress(0);
    setLoadingMessage("Completing setup...");

    const progressInterval = setInterval(() => {
      setProgress((prev) => (prev >= 85 ? prev : prev + Math.random() * 6 + 3));
    }, 1000);

    try {
      await axios.post(
        `${BASE_BACKEND_URL}/api/v1/onboarding/complete-onboarding`,
        {
          userId,
        }
      );

      clearInterval(progressInterval);
      setProgress(100);
      setLoadingMessage("Setup complete!");

      setTimeout(() => {
        setMessage("Setup completed successfully!");
        setTimeout(() => router.replace("/dashboard/home"), 1200);
      }, 600);
    } catch (err) {
      clearInterval(progressInterval);
      setError("Something went wrong. Please try again.");
      setLoading(false);
      setProgress(0);
      setLoadingMessage("");
    }
  };

  const handleGMBComplete = async () => {
    setLoading(true);
    setMessage("");
    setError("");
    setProgress(0);
    setLoadingMessage("Completing setup...");

    const progressInterval = setInterval(() => {
      setProgress((prev) => (prev >= 85 ? prev : prev + Math.random() * 6 + 3));
    }, 1000);

    try {
      await axios.post(
        `${BASE_BACKEND_URL}/api/v1/onboarding/complete-onboarding`,
        {
          userId,
        }
      );

      clearInterval(progressInterval);
      setProgress(100);
      setLoadingMessage("Setup complete!");

      setTimeout(() => {
        setMessage("Setup completed successfully!");
        setTimeout(() => router.replace("/dashboard/home"), 1200);
      }, 600);
    } catch (err) {
      clearInterval(progressInterval);
      setError("Something went wrong. Please try again.");
      setLoading(false);
      setProgress(0);
      setLoadingMessage("");
    }
  };

  const goBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setMessage("");
      setError("");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                    currentStep >= step.id
                      ? "bg-primary border-primary text-primary-foreground"
                      : "bg-card border-border text-muted-foreground"
                  }`}
                >
                  {currentStep > step.id ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-16 h-0.5 ${
                      currentStep > step.id ? "bg-primary" : "bg-border"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-center mt-4">
            <div className="text-center">
              <h2 className="text-lg font-semibold text-foreground">
                {steps[currentStep - 1].title}
              </h2>
              <p className="text-sm text-muted-foreground">
                {steps[currentStep - 1].description}
              </p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <Card className="border">
          <CardHeader className="text-center pb-6">
            <CardTitle className="text-2xl font-bold text-foreground">
              Welcome to SEO Tool
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Let's set up your account in just a few steps
            </CardDescription>
          </CardHeader>
          <CardContent>
            {currentStep === 1 && (
              <form onSubmit={handleWebsiteSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label
                    htmlFor="website-url"
                    className="text-sm font-medium text-foreground"
                  >
                    Website URL
                  </label>
                  <Input
                    id="website-url"
                    type="url"
                    placeholder="https://yourwebsite.com"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    required
                    className="h-12 text-lg"
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter your main website URL to begin the SEO analysis
                  </p>
                </div>

                {loading && (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{loadingMessage}</span>
                    </div>
                    <Progress value={progress} className="w-full" />
                    <p className="text-xs text-muted-foreground text-center">
                      {Math.round(progress)}% complete
                    </p>
                  </div>
                )}

                {error && (
                  <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}

                {message && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-600">{message}</p>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={loading || !websiteUrl}
                  className="w-full h-12 text-lg"
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <span>Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  )}
                </Button>
              </form>
            )}

            {currentStep === 2 && (
              <form onSubmit={handleLocationSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label
                      htmlFor="business-address"
                      className="text-sm font-medium text-foreground"
                    >
                      Business Address
                    </label>
                    <Input
                      id="business-address"
                      type="text"
                      placeholder="123 Main Street"
                      value={businessAddress}
                      onChange={(e) => setBusinessAddress(e.target.value)}
                      className="h-12 text-lg"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label
                        htmlFor="business-city"
                        className="text-sm font-medium text-foreground"
                      >
                        City
                      </label>
                      <Input
                        id="business-city"
                        type="text"
                        placeholder="Toronto"
                        value={businessCity}
                        onChange={(e) => setBusinessCity(e.target.value)}
                        className="h-12 text-lg"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label
                        htmlFor="business-state"
                        className="text-sm font-medium text-foreground"
                      >
                        State/Province
                      </label>
                      <Input
                        id="business-state"
                        type="text"
                        placeholder="Ontario"
                        value={businessState}
                        onChange={(e) => setBusinessState(e.target.value)}
                        className="h-12 text-lg"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label
                        htmlFor="business-country"
                        className="text-sm font-medium text-foreground"
                      >
                        Country
                      </label>
                      <Input
                        id="business-country"
                        type="text"
                        placeholder="Canada"
                        value={businessCountry}
                        onChange={(e) => setBusinessCountry(e.target.value)}
                        className="h-12 text-lg"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label
                        htmlFor="service-area"
                        className="text-sm font-medium text-foreground"
                      >
                        Service Area
                      </label>
                      <select
                        id="service-area"
                        value={serviceArea}
                        onChange={(e) => setServiceArea(e.target.value)}
                        className="h-12 text-lg w-full px-3 py-2 border border-input bg-background rounded-md"
                        required
                      >
                        <option value="local">Local</option>
                        <option value="regional">Regional</option>
                        <option value="national">National</option>
                        <option value="international">International</option>
                      </select>
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    This information helps us create location-specific content
                    for better local SEO
                  </p>
                </div>

                {loading && (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{loadingMessage}</span>
                    </div>
                    <Progress value={progress} className="w-full" />
                    <p className="text-xs text-muted-foreground text-center">
                      {Math.round(progress)}% complete
                    </p>
                  </div>
                )}

                {error && (
                  <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}

                {message && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-600">{message}</p>
                  </div>
                )}

                <div className="flex space-x-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={goBack}
                    disabled={loading}
                    className="flex-1 h-12"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="flex-1 h-12 text-lg"
                  >
                    {loading ? (
                      <div className="flex items-center space-x-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving...</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <span>Continue</span>
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    )}
                  </Button>
                </div>
              </form>
            )}

            {currentStep === 3 && (
              <form onSubmit={handleAudienceSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label
                      htmlFor="target-audience"
                      className="text-sm font-medium text-foreground"
                    >
                      Target Audience
                    </label>
                    <Textarea
                      id="target-audience"
                      placeholder="e.g., Local food enthusiasts, young professionals, families with children"
                      value={targetAudience}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                        setTargetAudience(e.target.value)
                      }
                      className="min-h-[100px] text-lg"
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      Describe your ideal customers to help us create relevant
                      content
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label
                        htmlFor="content-tone"
                        className="text-sm font-medium text-foreground"
                      >
                        Content Tone
                      </label>
                      <select
                        id="content-tone"
                        value={contentTone}
                        onChange={(e) => setContentTone(e.target.value)}
                        className="h-12 text-lg w-full px-3 py-2 border border-input bg-background rounded-md"
                        required
                      >
                        <option value="professional">Professional</option>
                        <option value="casual">Casual</option>
                        <option value="technical">Technical</option>
                        <option value="friendly">Friendly</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label
                        htmlFor="publishing-frequency"
                        className="text-sm font-medium text-foreground"
                      >
                        Publishing Frequency
                      </label>
                      <select
                        id="publishing-frequency"
                        value={publishingFrequency}
                        onChange={(e) => setPublishingFrequency(e.target.value)}
                        className="h-12 text-lg w-full px-3 py-2 border border-input bg-background rounded-md"
                        required
                      >
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="bi-weekly">Bi-weekly</option>
                        <option value="monthly">Monthly</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">
                      Preferred Content Types
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        "guides",
                        "reviews",
                        "news",
                        "tutorials",
                        "case-studies",
                        "how-to",
                      ].map((type) => (
                        <label
                          key={type}
                          className="flex items-center space-x-2"
                        >
                          <input
                            type="checkbox"
                            checked={preferredContentTypes.includes(type)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setPreferredContentTypes([
                                  ...preferredContentTypes,
                                  type,
                                ]);
                              } else {
                                setPreferredContentTypes(
                                  preferredContentTypes.filter(
                                    (t) => t !== type
                                  )
                                );
                              }
                            }}
                            className="rounded border-gray-300"
                          />
                          <span className="text-sm capitalize">
                            {type.replace("-", " ")}
                          </span>
                        </label>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Select the types of content you'd like to create
                    </p>
                  </div>
                </div>

                {loading && (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{loadingMessage}</span>
                    </div>
                    <Progress value={progress} className="w-full" />
                    <p className="text-xs text-muted-foreground text-center">
                      {Math.round(progress)}% complete
                    </p>
                  </div>
                )}

                {error && (
                  <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}

                {message && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-600">{message}</p>
                  </div>
                )}

                <div className="flex space-x-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={goBack}
                    disabled={loading}
                    className="flex-1 h-12"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="flex-1 h-12 text-lg"
                  >
                    {loading ? (
                      <div className="flex items-center space-x-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving...</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <span>Continue</span>
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    )}
                  </Button>
                </div>
              </form>
            )}

            {currentStep === 4 && (
              <form onSubmit={handleSitemapSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label
                    htmlFor="sitemap-url"
                    className="text-sm font-medium text-foreground"
                  >
                    Sitemap URL (Optional)
                  </label>
                  <Input
                    id="sitemap-url"
                    type="url"
                    placeholder="https://yourwebsite.com/sitemap.xml"
                    value={sitemapUrl}
                    onChange={(e) => setSitemapUrl(e.target.value)}
                    className="h-12 text-lg"
                  />
                  <p className="text-xs text-muted-foreground">
                    Add your sitemap URL for more comprehensive SEO analysis
                  </p>
                </div>

                {loading && (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{loadingMessage}</span>
                    </div>
                    <Progress value={progress} className="w-full" />
                    <p className="text-xs text-muted-foreground text-center">
                      {Math.round(progress)}% complete
                    </p>
                  </div>
                )}

                {error && (
                  <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}

                {message && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-600">{message}</p>
                  </div>
                )}

                <div className="flex space-x-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={goBack}
                    disabled={loading}
                    className="flex-1 h-12"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="flex-1 h-12 text-lg"
                  >
                    {loading ? (
                      <div className="flex items-center space-x-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Setting up...</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <span>Complete Setup</span>
                        <CheckCircle className="w-4 h-4" />
                      </div>
                    )}
                  </Button>
                </div>
              </form>
            )}

            {/* Temporarily hidden - GMB API pending approval */}
            {/* {currentStep === 5 && (
              <GoogleMyBusinessStep
                onNext={handleGMBComplete}
                onSkip={() => setCurrentStep(6)}
                isConnected={gmbConnected}
                onConnectionChange={setGmbConnected}
              />
            )} */}

            {currentStep === 5 && (
              <form onSubmit={handleWordPressSubmit} className="space-y-6">
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-600">
                    <strong>Optional:</strong> Connect your WordPress site to
                    automatically publish generated content. You can skip this
                    step and set it up later from the Publish Console.
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label
                      htmlFor="wp-website-url"
                      className="text-sm font-medium text-foreground"
                    >
                      WordPress Site URL
                    </label>
                    <Input
                      id="wp-website-url"
                      type="url"
                      placeholder="https://your-wordpress-site.com"
                      value={wpWebsiteUrl}
                      onChange={(e) => setWpWebsiteUrl(e.target.value)}
                      required
                      className="h-12 text-lg"
                    />
                    <p className="text-xs text-muted-foreground">
                      Enter your WordPress site URL
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="wp-username"
                      className="text-sm font-medium text-foreground"
                    >
                      WordPress Username
                    </label>
                    <Input
                      id="wp-username"
                      type="text"
                      placeholder="Enter your WordPress username"
                      value={wpUsername}
                      onChange={(e) => setWpUsername(e.target.value)}
                      required
                      className="h-12 text-lg"
                    />
                    <p className="text-xs text-muted-foreground">
                      Your WordPress admin username
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="wp-app-password"
                      className="text-sm font-medium text-foreground"
                    >
                      Application Password
                    </label>
                    <Input
                      id="wp-app-password"
                      type="password"
                      placeholder="Enter your WordPress application password"
                      value={wpAppPassword}
                      onChange={(e) => setWpAppPassword(e.target.value)}
                      required
                      className="h-12 text-lg"
                    />
                    <p className="text-xs text-muted-foreground">
                      Generate an application password in your WordPress admin
                      panel
                    </p>
                  </div>
                </div>

                {loading && (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{loadingMessage}</span>
                    </div>
                    <Progress value={progress} className="w-full" />
                    <p className="text-xs text-muted-foreground text-center">
                      {Math.round(progress)}% complete
                    </p>
                  </div>
                )}

                {error && (
                  <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}

                {message && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-600">{message}</p>
                  </div>
                )}

                <div className="flex space-x-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={goBack}
                    disabled={loading}
                    className="flex-1 h-12"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSkipWordPress}
                    disabled={loading}
                    className="flex-1 h-12"
                  >
                    Skip for Now
                  </Button>
                  <Button
                    type="submit"
                    disabled={
                      loading || !wpWebsiteUrl || !wpUsername || !wpAppPassword
                    }
                    className="flex-1 h-12 text-lg"
                  >
                    {loading ? (
                      <div className="flex items-center space-x-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Connecting...</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <span>Connect WordPress</span>
                        <CheckCircle className="w-4 h-4" />
                      </div>
                    )}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>

        <div className="text-center mt-6">
          <p className="text-sm text-muted-foreground">
            Step {currentStep} of {steps.length}
          </p>
        </div>
      </div>
    </div>
  );
}
