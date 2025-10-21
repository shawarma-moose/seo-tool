"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BASE_BACKEND_URL } from "@/lib/constants";
import { RedirectToSignIn, useUser } from "@clerk/nextjs";
import axios from "axios";
import {
  addDays,
  addMonths,
  addWeeks,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
  subWeeks,
} from "date-fns";
import { ChevronLeft, ChevronRight, Lightbulb, X, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Spinner } from "./ui/spinner";

interface Keyword {
  id: string;
  keyword: string;
  publishDate: string;
  publishTime: string;
  keywordDiffculty: string;
  keywordSearchVolume: string;
  keywordInstructions: string | null;
  blogId: string | null;
  userId: string;
}

const getDifficultyLabel = (difficulty: string) => {
  const num = parseFloat(difficulty);
  if (num <= 30) return { label: "LOW", color: "text-green-600" };
  if (num <= 70) return { label: "MEDIUM", color: "text-yellow-600" };
  return { label: "HIGH", color: "text-red-600" };
};

const formatSearchVolume = (volume: string): string => {
  const num = parseFloat(volume);
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
};

export default function ContentCalendar() {
  const router = useRouter();
  const { isLoaded, isSignedIn, user } = useUser();

  const [loading, setLoading] = useState(false);
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [generateLoading, setGenerateLoading] = useState(false);
  const [missingGenerationLoading, setMissingGenerationLoading] =
    useState(false);

  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"month" | "week" | "day">("month");

  const [isInstructionDialogOpen, setIsInstructionDialogOpen] = useState(false);
  const [currentKeyword, setCurrentKeyword] = useState<{
    id: string;
    title: string;
    instruction: string | null;
  } | null>(null);
  const [instructionText, setInstructionText] = useState("");
  const [isSubmittingInstruction, setIsSubmittingInstruction] = useState(false);
  const [blogGeneratingId, setBlogGeneratingId] = useState<string | null>(null);

  // --- Data fetching ---
  const fetchKeywords = async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const response = await axios.post(
        `${BASE_BACKEND_URL}/api/v1/keyword/get-keywords`,
        {
          userId: user.id,
        }
      );
      setKeywords(response.data.keywords || []);
    } catch (err: any) {
      toast.error(
        axios.isAxiosError(err)
          ? err.response?.data?.error || "Failed to fetch keywords"
          : "Unexpected error"
      );
    } finally {
      setLoading(false);
    }
  };

  // --- Effects ---
  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) router.replace("/sign-in");
    else fetchKeywords();
  }, [isLoaded, isSignedIn, router]);

  // --- Handlers ---
  const handleDeleteKeyword = async (id: string) => {
    try {
      await axios.post(`${BASE_BACKEND_URL}/api/v1/keyword/delete-keyword`, {
        id,
      });
      setKeywords((prev) => prev.filter((k) => k.id !== id));
      toast.success("Keyword deleted successfully!");
    } catch {
      toast.error("Failed to delete keyword.");
    }
  };

  const handleOpenInstructionDialog = (
    id: string,
    title: string,
    instruction: string | null
  ) => {
    setCurrentKeyword({ id, title, instruction });
    setInstructionText(instruction || "");
    setIsInstructionDialogOpen(true);
  };

  const handleInstructionSubmit = async () => {
    if (!instructionText || !currentKeyword) {
      toast.error("Instruction cannot be empty.");
      return;
    }
    try {
      setIsSubmittingInstruction(true);
      await axios.post(
        `${BASE_BACKEND_URL}/api/v1/keyword/add-keyword-instruction`,
        {
          keywordId: currentKeyword.id,
          keywordInstruction: instructionText,
        }
      );
      toast.success("Instruction saved!");
      await fetchKeywords();
      setIsInstructionDialogOpen(false);
      setInstructionText("");
      setCurrentKeyword(null);
    } catch {
      toast.error("Failed to save instruction.");
    } finally {
      setIsSubmittingInstruction(false);
    }
  };

  const handleGenerateBlog = async (keywordId: string) => {
    setBlogGeneratingId(keywordId);
    try {
      await axios.post(`${BASE_BACKEND_URL}/api/v1/blog/generate-blog`, {
        keywordId,
        userId: user?.id,
      });
      toast.success("Blog generation started!");
      await fetchKeywords();
    } catch {
      toast.error("Failed to start blog generation.");
    } finally {
      setBlogGeneratingId(null);
    }
  };

  const handleGenerateKeywords = async () => {
    if (!user?.id) return;
    try {
      setGenerateLoading(true);
      await axios.post(
        `${BASE_BACKEND_URL}/api/v1/keyword/generate-new-keywords`,
        {
          userId: user.id,
        }
      );
      toast.success("Keywords generated! Refreshing...");
      await fetchKeywords();
    } catch {
      toast.error("Failed to generate keywords");
    } finally {
      setGenerateLoading(false);
    }
  };

  const generateMissingKeywords = async () => {
    if (!user?.id) return;
    try {
      setMissingGenerationLoading(true);
      await axios.post(
        `${BASE_BACKEND_URL}/api/v1/keyword/generate-missing-keyword`,
        {
          userId: user.id,
        }
      );
      toast.success("Missing keywords generated!");
      await fetchKeywords();
    } catch {
      toast.error("Failed to generate missing keywords");
    } finally {
      setMissingGenerationLoading(false);
    }
  };

  // --- Calendar Rendering Logic ---
  const meetings = keywords
    .filter((kw) => kw.publishDate && kw.publishTime)
    .map((kw) => {
      const [year, month, day] = kw.publishDate.split("-").map(Number);
      const [hours, minutes] = kw.publishTime.split(":").map(Number);
      return {
        id: kw.id,
        date: new Date(year, month - 1, day, hours, minutes),
        title: kw.keyword,
        time: kw.publishTime,
        diffculty: kw.keywordDiffculty,
        volume: kw.keywordSearchVolume,
        instruction: kw.keywordInstructions,
      };
    });

  const today = new Date();
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const getMeetingsForDay = (day: Date) =>
    meetings.filter((m) => isSameDay(m.date, day));

  const renderDay = (day: Date) => {
    const isToday = isSameDay(day, today);
    const dayMeetings = getMeetingsForDay(day);

    return (
      <Card
        key={day.toString()}
        className="min-h-36 border rounded-none relative py-0 flex flex-col"
      >
        <div
          className={`flex justify-between border-b w-full p-2 text-sm font-medium ${
            isSameMonth(day, monthStart) ? "text-black" : "text-gray-400"
          } ${isToday ? "bg-blue-100 text-blue-700" : ""}`}
        >
          <span className="font-semibold">{format(day, "EEE")}</span>
          <span>{format(day, "d")}</span>
        </div>

        <div className="flex flex-col gap-1 p-2 overflow-y-auto">
          {dayMeetings.map((meeting) => (
            <div
              key={meeting.id}
              className="relative group text-xs bg-gray-100 text-black border border-gray-300 px-2 py-1.5 rounded hover:bg-gray-200 transition-colors"
            >
              <div className="absolute top-[-10px] right-1 flex opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5 bg-gray-100"
                  onClick={() =>
                    handleOpenInstructionDialog(
                      meeting.id,
                      meeting.title,
                      meeting.instruction
                    )
                  }
                >
                  <Lightbulb className="h-3.5 w-3.5 text-black" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5 bg-gray-100"
                  onClick={() => handleDeleteKeyword(meeting.id)}
                >
                  <X className="h-3.5 w-3.5 text-black" />
                </Button>
              </div>

              <div className="mb-1">
                <p className="font-semibold line-clamp-2 text-[14px] text-black">
                  {meeting.title}
                </p>
              </div>

              <div className="flex items-center gap-1 mb-2">
                <span className="text-gray-600">🕐</span>
                <span className="text-[10px] font-medium text-gray-700">
                  {meeting.time} AM
                </span>
              </div>
              <div className="flex justify-between items-center gap-2 mb-2">
                <div className="flex items-center gap-1">
                  <span className="text-gray-600">📊</span>
                  <span
                    className={`text-[10px] font-medium ${
                      getDifficultyLabel(meeting.diffculty).color
                    }`}
                  >
                    {getDifficultyLabel(meeting.diffculty).label}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-gray-600">📈</span>
                  <span className="text-[10px] font-medium text-gray-700">
                    {formatSearchVolume(meeting.volume)}
                  </span>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full h-7 text-xs"
                onClick={() => handleGenerateBlog(meeting.id)}
                disabled={blogGeneratingId === meeting.id}
              >
                {blogGeneratingId === meeting.id ? (
                  <Spinner className="h-4 w-4" />
                ) : (
                  <>
                    <Zap className="h-3.5 w-3.5 mr-1 text-blue-600" />
                    Generate Blog
                  </>
                )}
              </Button>
            </div>
          ))}
        </div>
      </Card>
    );
  };

  const renderMonthView = () => {
    const days = [];
    let day = startDate;
    while (day <= endDate) {
      days.push(renderDay(day));
      day = addDays(day, 1);
    }
    return <div className="grid grid-cols-7 mt-10">{days}</div>;
  };

  const renderWeekView = () => {
    const weekStart = startOfWeek(currentDate);
    const days = Array.from({ length: 7 }, (_, i) =>
      renderDay(addDays(weekStart, i))
    );
    return <div className="grid grid-cols-7 mt-10">{days}</div>;
  };

  const renderDayView = () => (
    <div className="mt-10">{renderDay(currentDate)}</div>
  );

  const handlePrev = () => {
    if (view === "month") setCurrentDate(subMonths(currentDate, 1));
    else if (view === "week") setCurrentDate(subWeeks(currentDate, 1));
    else setCurrentDate(addDays(currentDate, -1));
  };

  const handleNext = () => {
    if (view === "month") setCurrentDate(addMonths(currentDate, 1));
    else if (view === "week") setCurrentDate(addWeeks(currentDate, 1));
    else setCurrentDate(addDays(currentDate, 1));
  };

  if (!isLoaded) return <p>Loading...</p>;
  if (!isSignedIn) return <RedirectToSignIn />;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <Button
            variant={view === "month" ? "default" : "outline"}
            onClick={() => setView("month")}
          >
            Month
          </Button>
          <Button
            variant={view === "week" ? "default" : "outline"}
            onClick={() => setView("week")}
          >
            Week
          </Button>
          <Button
            variant={view === "day" ? "default" : "outline"}
            onClick={() => setView("day")}
          >
            Day
          </Button>
        </div>

        <div className="flex gap-3 items-center">
          <Button
            className="cursor-pointer"
            variant="outline"
            onClick={generateMissingKeywords}
            disabled={missingGenerationLoading}
          >
            {missingGenerationLoading ? <Spinner /> : "Add Keywords"}
          </Button>
          <Button
            className="cursor-pointer"
            onClick={handleGenerateKeywords}
            disabled={generateLoading}
          >
            {generateLoading ? <Spinner /> : "Generate Keywords"}
          </Button>
          <Button variant="outline" className="p-0" onClick={handlePrev}>
            <ChevronLeft />
          </Button>
          <h2 className="text-lg font-bold">
            {view === "day"
              ? format(currentDate, "MMMM d, yyyy")
              : format(currentDate, "MMMM yyyy")}
          </h2>
          <Button variant="outline" className="p-0" onClick={handleNext}>
            <ChevronRight />
          </Button>
        </div>
      </div>

      {loading && <p className="text-center mt-4">Loading keywords...</p>}
      {!loading && view === "month" && renderMonthView()}
      {!loading && view === "week" && renderWeekView()}
      {!loading && view === "day" && renderDayView()}

      {/* Instruction Dialog */}
      <Dialog
        open={isInstructionDialogOpen}
        onOpenChange={setIsInstructionDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {currentKeyword?.instruction
                ? "Edit Instruction"
                : "Add Instruction"}
            </DialogTitle>
            <DialogDescription>
              Provide or update instructions for keyword:{" "}
              <span className="font-semibold">{currentKeyword?.title}</span>
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid w-full gap-1.5">
              <Label htmlFor="instruction" className="font-bold">
                Instruction
              </Label>
              <Textarea
                id="instruction"
                value={instructionText}
                onChange={(e) => setInstructionText(e.target.value)}
                placeholder="e.g., 'Focus on benefits for small businesses'"
                className="mt-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="submit"
              className="w-full"
              onClick={handleInstructionSubmit}
              disabled={isSubmittingInstruction}
            >
              {isSubmittingInstruction ? <Spinner /> : "Save Instruction"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
