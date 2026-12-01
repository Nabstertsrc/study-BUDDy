import React, { useState } from "react";
import { GraduationCap, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { generateWithGemini } from "@/lib/ai";
import { ProfessionalAIContent } from "@/components/ui/ProfessionalAIContent";
import AILoadingState from "@/components/ui/AILoadingState";
import AdGate from "@/components/common/AdGate";

export default function AcademicCoach() {
  const [content, setContent] = useState("");
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState("");

  const checkTone = async () => {
    if (!content.trim()) {
      toast.error("Paste some writing to analyse");
      return;
    }

    setGenerating(true);
    setResult("");

    try {
      const systemPrompt = `You are an academic writing coach specialised in UNISA Harvard referencing and professional academic tone.
STRICT RULES for UNISA Harvard:
- In-text: (Author Year:Page) e.g., (Smith 2023:45).
- Reference List: Author, Initials. Year. Title in italics. Place: Publisher.
- Tone: No contractions, avoid first person where possible, formal and objective.

TASKS:
1. Analyse the text for tone and suggest improvements.
2. Check any citations against UNISA Harvard style.
3. Provide a corrected version of the text.
Use clear markdown headings.`;

      const prompt = `Analyse and improve the following text for an assignment:\n\n${content}`;
      const res = await generateWithGemini(prompt, systemPrompt);
      setResult(res);
      toast.success("Analysis complete!");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Analysis failed");
    } finally {
      setGenerating(false);
    }
  };

  if (generating) {
    return (
      <AILoadingState
        title="Academic Coach"
        message="Checking tone, citations, and clarity…"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/30">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-xl text-slate-900">Academic Tone Coach</h3>
            <p className="text-sm text-slate-500">
              UNISA Harvard citations + formal writing feedback
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Your draft</Label>
          <Textarea
            className="rounded-xl min-h-[220px]"
            placeholder="Paste assignment paragraphs or citations here…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        <AdGate
          featureName="Academic Coach"
          onProceed={checkTone}
          trigger={
            <Button
              size="lg"
              className="w-full h-14 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Check Tone & Referencing
            </Button>
          }
        />
      </motion.div>

      <div>
        {!result ? (
          <div className="h-full min-h-[280px] rounded-2xl border-2 border-dashed border-amber-200 bg-amber-50/40 flex flex-col items-center justify-center p-8 text-center">
            <GraduationCap className="w-10 h-10 text-amber-500 mb-3" />
            <h4 className="font-semibold text-slate-900 mb-1">Coach feedback</h4>
            <p className="text-sm text-slate-500 max-w-xs">
              Suggestions for academic tone, Harvard citations, and a corrected draft will appear here.
            </p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-amber-200/60 shadow-lg overflow-hidden"
          >
            <div className="bg-gradient-to-r from-amber-500 to-orange-600 p-5">
              <h4 className="font-bold text-lg text-white">Coach&apos;s Feedback</h4>
            </div>
            <div className="p-6">
              <ProfessionalAIContent content={result} />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
