import React, { useState } from "react";
import { BookOpen, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { generateWithGemini } from "@/lib/ai";
import { ProfessionalAIContent } from "@/components/ui/ProfessionalAIContent";
import AILoadingState from "@/components/ui/AILoadingState";
import AdGate from "@/components/common/AdGate";

const SUBJECTS = [
  "Mathematics", "English", "Natural Sciences", "Life Sciences",
  "Physical Sciences", "Geography", "History", "Life Orientation",
  "Economics", "Business Studies", "Accounting", "Computer Science", "Other",
];

const GRADES = [
  "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12",
  "1st Year", "2nd Year", "3rd Year", "Postgrad",
];

export default function StudyGuideGenerator({ materials = [] }) {
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("");
  const [topic, setTopic] = useState("");
  const [materialId, setMaterialId] = useState("");
  const [notes, setNotes] = useState("");
  const [generating, setGenerating] = useState(false);
  const [guide, setGuide] = useState("");

  const generateGuide = async () => {
    if (!topic.trim() && !materialId && !notes.trim()) {
      toast.error("Enter a topic or select material");
      return;
    }

    setGenerating(true);
    setGuide("");

    try {
      let lessonContent = notes;
      if (materialId && materialId !== "none") {
        const material = materials.find((m) => m.id === materialId);
        lessonContent = material?.content || material?.summary || notes;
      }

      const systemPrompt =
        "You are a student-friendly tutor creating clear, exam-ready study guides. Use structured markdown with headings, bullet points, and short examples.";
      const prompt = `Create a comprehensive study guide for:
- Subject: ${subject || "General"}
- Level: ${grade || "Student"}
- Topic: ${topic || "from provided material"}
${lessonContent ? `\nBased on this content:\n${lessonContent.slice(0, 5000)}` : ""}

Include:
1. Key concepts
2. Definitions
3. Worked examples or explanations
4. Memory tips
5. Quick self-check quiz (5 Q&A)
6. Summary checklist`;

      const result = await generateWithGemini(prompt, systemPrompt);
      setGuide(result);
      toast.success("Study guide ready!");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to generate study guide");
    } finally {
      setGenerating(false);
    }
  };

  if (generating) {
    return (
      <AILoadingState
        title="Writing Study Guide"
        message={`Building a guide for ${topic || "your topic"}…`}
      />
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-xl text-slate-900">Study Guide Builder</h3>
            <p className="text-sm text-slate-500">
              Structured revision notes with examples, tips, and a mini quiz
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Subject</Label>
            <Select value={subject} onValueChange={setSubject}>
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Select…" />
              </SelectTrigger>
              <SelectContent>
                {SUBJECTS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Level</Label>
            <Select value={grade} onValueChange={setGrade}>
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Select…" />
              </SelectTrigger>
              <SelectContent>
                {GRADES.map((g) => (
                  <SelectItem key={g} value={g}>
                    {g}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Topic *</Label>
          <Input
            className="rounded-xl"
            placeholder="e.g. Photosynthesis, Quadratic equations…"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </div>

        {materials?.length > 0 && (
          <div className="space-y-2">
            <Label>Base on uploaded material (optional)</Label>
            <Select value={materialId} onValueChange={setMaterialId}>
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="None — generate from topic" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {materials.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.title || m.file_name || "Untitled"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="space-y-2">
          <Label>Extra context (optional)</Label>
          <Textarea
            className="rounded-xl min-h-[100px]"
            placeholder="Paste lecture notes or key points…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <AdGate
          featureName="Study Guide"
          onProceed={generateGuide}
          trigger={
            <Button
              size="lg"
              className="w-full h-14 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-bold"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Generate Study Guide
            </Button>
          }
        />
      </motion.div>

      {guide && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-indigo-200/60 shadow-lg overflow-hidden"
        >
          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-5 flex items-center justify-between">
            <h4 className="font-bold text-lg text-white">Your Study Guide</h4>
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/10"
              onClick={() => setGuide("")}
            >
              Close
            </Button>
          </div>
          <div className="p-6 sm:p-8">
            <ProfessionalAIContent content={guide} />
          </div>
        </motion.div>
      )}
    </div>
  );
}
