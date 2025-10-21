"use client";

import {
  testBusinessTable,
  testDatabaseConnection,
} from "@/actions/test.action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useBusiness } from "@/hooks/useBusiness";
import { useUser } from "@clerk/nextjs";
import { Edit, Plus, Save, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import SidebarLayout from "../page";

interface EditState {
  isEditing: boolean;
  editingField: string | null;
  tempValue: string;
}

interface KeywordEditState {
  isEditing: boolean;
  editingId: string | null;
  tempKeyword: string;
  tempType: "MUST_HAVE" | "NICE_TO_HAVE";
}

interface CompetitorEditState {
  isEditing: boolean;
  editingId: string | null;
  tempName: string;
  tempUrl: string;
}

export default function BusinessSettings() {
  const { isLoaded, isSignedIn, user } = useUser();
  const {
    businessData,
    isLoading,
    refreshData,
    updateBusinessInfo,
    addBusinessKeyword,
    updateBusinessKeyword,
    deleteBusinessKeyword,
    addBusinessCompetitor,
    updateBusinessCompetitor,
    deleteBusinessCompetitor,
  } = useBusiness();

  // Debug logging
  console.log("Business Settings Component:", {
    businessData,
    isLoading,
    isLoaded,
    isSignedIn,
    userId: user?.id,
  });

  const testDatabase = async () => {
    try {
      console.log("Testing database connection...");
      const dbTest = await testDatabaseConnection();
      console.log("Database test result:", dbTest);

      console.log("Testing business table...");
      const tableTest = await testBusinessTable();
      console.log("Business table test result:", tableTest);

      toast.success("Database tests completed - check console for results");
    } catch (error) {
      console.error("Database test failed:", error);
      toast.error("Database test failed - check console for details");
    }
  };

  const [editState, setEditState] = useState<EditState>({
    isEditing: false,
    editingField: null,
    tempValue: "",
  });
  const [keywordEditState, setKeywordEditState] = useState<KeywordEditState>({
    isEditing: false,
    editingId: null,
    tempKeyword: "",
    tempType: "MUST_HAVE",
  });
  const [competitorEditState, setCompetitorEditState] =
    useState<CompetitorEditState>({
      isEditing: false,
      editingId: null,
      tempName: "",
      tempUrl: "",
    });

  const handleEdit = (field: string, currentValue: string) => {
    setEditState({
      isEditing: true,
      editingField: field,
      tempValue: currentValue,
    });
  };

  const handleCancelEdit = () => {
    setEditState({
      isEditing: false,
      editingField: null,
      tempValue: "",
    });
  };

  // Keywords handlers
  const handleAddKeyword = async () => {
    if (!keywordEditState.tempKeyword.trim()) return;

    try {
      await addBusinessKeyword(
        keywordEditState.tempKeyword,
        keywordEditState.tempType
      );

      setKeywordEditState({
        isEditing: false,
        editingId: null,
        tempKeyword: "",
        tempType: "MUST_HAVE",
      });

      toast.success("Keyword added successfully!");
    } catch (error) {
      console.error("Failed to add keyword:", error);
      toast.error("Failed to add keyword");
    }
  };

  const handleEditKeyword = (keyword: any) => {
    setKeywordEditState({
      isEditing: true,
      editingId: keyword.id,
      tempKeyword: keyword.keyword,
      tempType: keyword.keywordType,
    });
  };

  const handleUpdateKeyword = async () => {
    if (!keywordEditState.editingId || !keywordEditState.tempKeyword.trim())
      return;

    try {
      await updateBusinessKeyword(
        keywordEditState.editingId,
        keywordEditState.tempKeyword,
        keywordEditState.tempType
      );

      setKeywordEditState({
        isEditing: false,
        editingId: null,
        tempKeyword: "",
        tempType: "MUST_HAVE",
      });

      toast.success("Keyword updated successfully!");
    } catch (error) {
      console.error("Failed to update keyword:", error);
      toast.error("Failed to update keyword");
    }
  };

  const handleDeleteKeyword = async (keywordId: string) => {
    try {
      await deleteBusinessKeyword(keywordId);
      toast.success("Keyword deleted successfully!");
    } catch (error) {
      console.error("Failed to delete keyword:", error);
      toast.error("Failed to delete keyword");
    }
  };

  const handleCancelKeywordEdit = () => {
    setKeywordEditState({
      isEditing: false,
      editingId: null,
      tempKeyword: "",
      tempType: "MUST_HAVE",
    });
  };

  // Competitors handlers
  const handleAddCompetitor = async () => {
    if (
      !competitorEditState.tempName.trim() ||
      !competitorEditState.tempUrl.trim()
    )
      return;

    try {
      await addBusinessCompetitor(
        competitorEditState.tempName,
        competitorEditState.tempUrl
      );

      setCompetitorEditState({
        isEditing: false,
        editingId: null,
        tempName: "",
        tempUrl: "",
      });

      toast.success("Competitor added successfully!");
    } catch (error) {
      console.error("Failed to add competitor:", error);
      toast.error("Failed to add competitor");
    }
  };

  const handleEditCompetitor = (competitor: any) => {
    setCompetitorEditState({
      isEditing: true,
      editingId: competitor.id,
      tempName: competitor.name,
      tempUrl: competitor.url,
    });
  };

  const handleUpdateCompetitor = async () => {
    if (
      !competitorEditState.editingId ||
      !competitorEditState.tempName.trim() ||
      !competitorEditState.tempUrl.trim()
    )
      return;

    try {
      await updateBusinessCompetitor(
        competitorEditState.editingId,
        competitorEditState.tempName,
        competitorEditState.tempUrl
      );

      setCompetitorEditState({
        isEditing: false,
        editingId: null,
        tempName: "",
        tempUrl: "",
      });

      toast.success("Competitor updated successfully!");
    } catch (error) {
      console.error("Failed to update competitor:", error);
      toast.error("Failed to update competitor");
    }
  };

  const handleDeleteCompetitor = async (competitorId: string) => {
    try {
      await deleteBusinessCompetitor(competitorId);
      toast.success("Competitor deleted successfully!");
    } catch (error) {
      console.error("Failed to delete competitor:", error);
      toast.error("Failed to delete competitor");
    }
  };

  const handleCancelCompetitorEdit = () => {
    setCompetitorEditState({
      isEditing: false,
      editingId: null,
      tempName: "",
      tempUrl: "",
    });
  };

  const handleSaveEdit = async () => {
    if (!businessData || !editState.editingField) return;

    try {
      // Update the business information using store method
      await updateBusinessInfo({
        businessName:
          editState.editingField === "businessName"
            ? editState.tempValue
            : businessData.businessName,
        businessType:
          editState.editingField === "businessType"
            ? editState.tempValue
            : businessData.businessType,
        businessDescription:
          editState.editingField === "businessDescription"
            ? editState.tempValue
            : businessData.businessDescription,
        businessWebsiteUrl:
          editState.editingField === "businessWebsiteUrl"
            ? editState.tempValue
            : businessData.businessWebsiteUrl,
      });

      handleCancelEdit();
      toast.success("Business information updated successfully!");
    } catch (error) {
      console.error("Failed to update business info:", error);
      toast.error("Failed to update business information");
    }
  };

  if (!isLoaded) {
    return (
      <SidebarLayout breadcrumbPage="Business Settings">
        <div className="flex items-center justify-center min-h-[500px]">
          <Spinner className="mx-2" /> Loading user session...
        </div>
      </SidebarLayout>
    );
  }

  if (!isSignedIn) {
    return (
      <SidebarLayout breadcrumbPage="Business Settings">
        <div className="flex items-center justify-center min-h-[500px]">
          <p className="text-muted-foreground">Please sign in to continue.</p>
        </div>
      </SidebarLayout>
    );
  }

  if (isLoading) {
    return (
      <SidebarLayout breadcrumbPage="Business Settings">
        <div className="flex items-center justify-center min-h-[500px]">
          <Spinner />
        </div>
      </SidebarLayout>
    );
  }

  if (!businessData) {
    return (
      <SidebarLayout breadcrumbPage="Business Settings">
        <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4">
          <p className="text-muted-foreground">
            No business information found.
          </p>
          <div className="flex space-x-2">
            <Button onClick={testDatabase} variant="outline">
              Test Database Connection
            </Button>
            <Button onClick={refreshData} variant="outline">
              Refresh Data
            </Button>
          </div>
        </div>
      </SidebarLayout>
    );
  }

  const renderEditableField = (
    title: string,
    field: string,
    value: string,
    isTextarea: boolean = false
  ) => {
    const isEditing = editState.isEditing && editState.editingField === field;

    return (
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <h2 className="custom-h2">{title}</h2>
          {isEditing ? (
            <div className="mt-2 space-y-2">
              {isTextarea ? (
                <Textarea
                  value={editState.tempValue}
                  onChange={(e) =>
                    setEditState({ ...editState, tempValue: e.target.value })
                  }
                  className="min-h-[100px]"
                />
              ) : (
                <Input
                  value={editState.tempValue}
                  onChange={(e) =>
                    setEditState({ ...editState, tempValue: e.target.value })
                  }
                  className="max-w-md"
                />
              )}
              <div className="flex space-x-2">
                <Button size="sm" onClick={handleSaveEdit}>
                  <Save className="h-4 w-4 mr-1" />
                  Save
                </Button>
                <Button size="sm" variant="outline" onClick={handleCancelEdit}>
                  <X className="h-4 w-4 mr-1" />
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-sm">{value || "Not Available"}</p>
          )}
        </div>
        {!isEditing && (
          <Button
            variant="link"
            size="sm"
            onClick={() => handleEdit(field, value)}
          >
            <Edit className="h-4 w-4 mr-1" />
            Edit
          </Button>
        )}
      </div>
    );
  };

  return (
    <SidebarLayout breadcrumbPage="Business Settings">
      <div className="border max-w-4xl m-auto rounded-sm">
        <h1 className="border-b p-4 font-semibold custom-h1">
          Business Information
        </h1>

        <div className="p-4">
          <div className="border p-4 mx-4 space-y-6 rounded-sm">
            {renderEditableField(
              "Business Name",
              "businessName",
              businessData.businessName
            )}
            {renderEditableField(
              "Business Type",
              "businessType",
              businessData.businessType
            )}
            {renderEditableField(
              "Website",
              "businessWebsiteUrl",
              businessData.businessWebsiteUrl
            )}
          </div>
        </div>

        <div className="p-4 space-y-6">
          {/* About The Business */}
          <div className="border p-4 mx-4 space-y-2 rounded-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-medium custom-h2">About The Business</h2>
            </div>
            {renderEditableField(
              "Description",
              "businessDescription",
              businessData.businessDescription,
              true
            )}
          </div>

          {/* Keywords */}
          <div className="border p-4 mx-4 space-y-2 rounded-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-medium custom-h2">Keywords</h2>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setKeywordEditState({
                    isEditing: true,
                    editingId: null,
                    tempKeyword: "",
                    tempType: "MUST_HAVE",
                  })
                }
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Keyword
              </Button>
            </div>

            {/* Add/Edit Keyword Form */}
            {keywordEditState.isEditing && (
              <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Keyword</label>
                  <Input
                    value={keywordEditState.tempKeyword}
                    onChange={(e) =>
                      setKeywordEditState({
                        ...keywordEditState,
                        tempKeyword: e.target.value,
                      })
                    }
                    placeholder="Enter keyword"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Type</label>
                  <select
                    value={keywordEditState.tempType}
                    onChange={(e) =>
                      setKeywordEditState({
                        ...keywordEditState,
                        tempType: e.target.value as
                          | "MUST_HAVE"
                          | "NICE_TO_HAVE",
                      })
                    }
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="MUST_HAVE">Must Have</option>
                    <option value="NICE_TO_HAVE">Nice to Have</option>
                  </select>
                </div>
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    onClick={
                      keywordEditState.editingId
                        ? handleUpdateKeyword
                        : handleAddKeyword
                    }
                  >
                    <Save className="h-4 w-4 mr-1" />
                    {keywordEditState.editingId ? "Update" : "Add"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCancelKeywordEdit}
                  >
                    <X className="h-4 w-4 mr-1" />
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            <ul className="list-disc px-4 space-y-2">
              {businessData.keywords.length > 0 ? (
                businessData.keywords.map((keyword: any) => (
                  <li
                    key={keyword.id}
                    className="text-[15px] flex items-center justify-between group"
                  >
                    <span>
                      {keyword.keyword} ({keyword.keywordType})
                    </span>
                    <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditKeyword(keyword)}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteKeyword(keyword.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </li>
                ))
              ) : (
                <li className="text-[15px] text-muted-foreground">
                  No keywords available
                </li>
              )}
            </ul>
          </div>

          {/* Competitive Advantage */}
          <div className="border p-4 mx-4 space-y-2 rounded-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-medium custom-h2">Competitive Advantage</h2>
            </div>
            <ul className="list-disc px-4 space-y-2">
              {businessData.competitiveAdvantage.length > 0 &&
              businessData.competitiveAdvantage[0].advantage.length > 0 ? (
                businessData.competitiveAdvantage[0].advantage.map(
                  (advantage: any, index: number) => (
                    <li key={index} className="text-[15px]">
                      {advantage}
                    </li>
                  )
                )
              ) : (
                <li className="text-[15px] text-muted-foreground">
                  No competitive advantages listed
                </li>
              )}
            </ul>
          </div>

          {/* Competitors */}
          <div className="border p-4 mx-4 space-y-2 rounded-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-medium custom-h2">Competitors</h2>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setCompetitorEditState({
                    isEditing: true,
                    editingId: null,
                    tempName: "",
                    tempUrl: "",
                  })
                }
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Competitor
              </Button>
            </div>

            {/* Add/Edit Competitor Form */}
            {competitorEditState.isEditing && (
              <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Competitor Name</label>
                  <Input
                    value={competitorEditState.tempName}
                    onChange={(e) =>
                      setCompetitorEditState({
                        ...competitorEditState,
                        tempName: e.target.value,
                      })
                    }
                    placeholder="Enter competitor name"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Website URL</label>
                  <Input
                    value={competitorEditState.tempUrl}
                    onChange={(e) =>
                      setCompetitorEditState({
                        ...competitorEditState,
                        tempUrl: e.target.value,
                      })
                    }
                    placeholder="Enter website URL"
                    type="url"
                  />
                </div>
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    onClick={
                      competitorEditState.editingId
                        ? handleUpdateCompetitor
                        : handleAddCompetitor
                    }
                  >
                    <Save className="h-4 w-4 mr-1" />
                    {competitorEditState.editingId ? "Update" : "Add"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCancelCompetitorEdit}
                  >
                    <X className="h-4 w-4 mr-1" />
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            <ul className="list-disc px-4 space-y-2">
              {businessData.competitiors.length > 0 ? (
                businessData.competitiors.map((competitor: any) => (
                  <li
                    key={competitor.id}
                    className="text-[15px] flex items-center justify-between group"
                  >
                    <span>
                      {competitor.name} ({competitor.url})
                    </span>
                    <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditCompetitor(competitor)}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteCompetitor(competitor.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </li>
                ))
              ) : (
                <li className="text-[15px] text-muted-foreground">
                  No competitors listed
                </li>
              )}
            </ul>
          </div>

          {/* Current Ranking */}
          <div className="border p-4 mx-4 space-y-2 rounded-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-medium custom-h2">Current Ranking</h2>
            </div>
            <ul className="list-disc px-4 space-y-2">
              {businessData.currentRanking.length > 0 ? (
                businessData.currentRanking.map((ranking: any) => (
                  <li key={ranking.id} className="text-[15px]">
                    {ranking.website} — Ranking: {ranking.ranking}
                  </li>
                ))
              ) : (
                <li className="text-[15px] text-muted-foreground">
                  No ranking data available
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}
