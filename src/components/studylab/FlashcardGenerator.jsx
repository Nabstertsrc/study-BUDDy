import React, { useState } from "react";
import {
  Layers,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Loader2,
} from "lucide-react";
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
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { generateWithGemini } from "@/lib/ai";
import { safeJsonParseArray } from "@/lib/safeJsonParser";
import AILoadingState from "@/components/ui/AILoadingState";
import AdGate from "@/components/common/AdGate";
import { cn } from "@/lib/utils";

const SUBJECTS = [
  "Mathematics", "English", "Afrikaans", "Natural Sciences", "Life Sciences",
  "Physical Sciences", "Geography", "History", "Life Orientation",
  "Technology", "Economics", "Business Studies", "Accounting", "Computer Science", "Other",
];

export default function FlashcardGenerator({ materials = [] }) {
  const [source, setSource] = useState("topic");
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [extraNotes, setExtraNotes] = useState("");
  const [materialId, setMaterialId] = useState("");
  const [count, setCount] = useState("10");
  const [generating, setGenerating] = useState(false);
  const [cards, setCards] = useState([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const generateCards = async () => {
    let contentHint = "";
    if (source === "material" && materialId) {
      const material = materials.find((m) => m.id === materialId);
      contentHint = material?.content || material?.summary || "";
      if (!contentHint.trim()) {
        toast.error("Selected material has no content");
        return;
      }
    } else if (!topic.trim() && !extraNotes.trim()) {
      toast.error("Enter a topic or notes to generate flashcards");
      return;
    }

    setGenerating(true);
    setCards([]);
    setIdx(0);
    setFlipped(false);

    try {
      const systemPrompt =
        "You create concise, effective study flashcards. Return ONLY a valid JSON array. No markdown fences.";
      const prompt = `Create ${count} flashcards for studying.
Subject: ${subject || "General"}
Topic: ${topic || "from provided material"}
${extraNotes ? `Student notes:\n${extraNotes.slice(0, 2000)}\n` : ""}
${contentHint ? `Source material:\n${contentHint.slice(0, 4000)}\n` : ""}
Return ONLY a JSON array like:
[{"front":"question or term","back":"answer or definition"}, ...]
Keep fronts short. Make backs clear and exam-ready.`;

      const raw = await generateWithGemini(prompt, systemPrompt);
      const parsed = safeJsonParseArray(raw, { throwOnError: false, verbose: false }) || [];
      const normalized = parsed
        .map((c) => ({
          front: c.front || c.question || c.term || "",
          back: c.back || c.answer || c.definition || "",
        }))
        .filter((c) => c.front && c.back);

      if (!normalized.length) {
        toast.error("No flashcards generated. Try a clearer topic.");
        return;
      }

      setCards(normalized);
      toast.success(`${normalized.length} flashcards ready!`);
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to generate flashcards");
    } finally {
      setGenerating(false);
    }
  };

  if (generating) {
    return (
      <AILoadingState
        title="Building Flashcards"
        message="Creating active-recall cards for your topic…"
      />
    );
  }

  if (cards.length > 0) {
    const card = cards[idx];
    const progress = ((idx + 1) / cards.length) * 100;

    return (
      <div className="space-y-6 max-w-xl mx-auto">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-slate-500">
            {idx + 1} / {cards.length}
          </span>
          <Progress value={progress} className="flex-1 h-2" />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setCards([]);
              setFlipped(false);
              setIdx(0);
            }}
          >
            New set
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="w-full text-left perspective-[1000px] focus:outline-none"
          aria-label="Flip flashcard"
        >
          <motion.div
            className="relative min-h-[260px] w-full"
            style={{ transformStyle: "preserve-3d" }}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.45, ease: "easeInOut" }}
          >
            <div
              className={cn(
                "absolute inset-0 rounded-3xl p-8 flex flex-col items-center justify-center",
                "bg-gradient-to-br from-pink-600 to-rose-700 text-white shadow-xl shadow-pink-500/25"
              )}
              style={{ backfaceVisibility: "hidden" }}
            >
              <p className="text-xs font-bold uppercase tracking-widest text-pink-100 mb-4">
                Question
              </p>
              <h3 className="text-xl font-bold text-center leading-snug">{card.front}</h3>
              <p className="text-pink-200 text-xs mt-6">Tap to reveal answer</p>
            </div>
            <div
              className={cn(
                "absolute inset-0 rounded-3xl p-8 flex flex-col items-center justify-center",
                "bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-xl"
              )}
              style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
            >
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-100 mb-4">
                Answer
              </p>
              <p className="text-lg text-center leading-relaxed">{card.back}</p>
            </div>
          </motion.div>
        </button>

        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="lg"
            className="rounded-2xl"
            disabled={idx === 0}
            onClick={() => {
              setIdx((i) => Math.max(0, i - 1));
              setFlipped(false);
            }}
          >
            <ChevronLeft className="w-5 h-5 mr-1" /> Prev
          </Button>
          <Button
            size="lg"
            className="rounded-2xl bg-pink-600 hover:bg-pink-700"
            onClick={() => setFlipped((f) => !f)}
          >
            <RotateCcw className="w-4 h-4 mr-2" /> Flip
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="rounded-2xl"
            disabled={idx >= cards.length - 1}
            onClick={() => {
              setIdx((i) => Math.min(cards.length - 1, i + 1));
              setFlipped(false);
            }}
          >
            Next <ChevronRight className="w-5 h-5 ml-1" />
          </Button>
        </div>
      </div>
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
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-lg shadow-pink-500/30">
            <Layers className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-xl text-slate-900">Interactive Flashcards</h3>
            <p className="text-sm text-slate-500">
              Generate flip cards from a topic or your uploaded materials
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Source</Label>
          <Select value={source} onValueChange={setSource}>
            <SelectTrigger className="rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="topic">Topic / notes</SelectItem>
              <SelectItem value="material">Uploaded material</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {source === "material" ? (
          <div className="space-y-2">
            <Label>Material</Label>
            <Select value={materialId} onValueChange={setMaterialId}>
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Select material…" />
              </SelectTrigger>
              <SelectContent>
                {(materials || []).map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.title || m.file_name || "Untitled"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : (
          <>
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
                <Label>Number of cards</Label>
                <Select value={count} onValueChange={setCount}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["5", "8", "10", "15", "20"].map((n) => (
                      <SelectItem key={n} value={n}>
                        {n}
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
                placeholder="e.g. The Water Cycle, Photosynthesis…"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Extra notes (optional)</Label>
              <Textarea
                className="rounded-xl min-h-[100px]"
                placeholder="Paste key points you want covered…"
                value={extraNotes}
                onChange={(e) => setExtraNotes(e.target.value)}
              />
            </div>
          </>
        )}

        {source === "material" && (
          <div className="space-y-2">
            <Label>Number of cards</Label>
            <Select value={count} onValueChange={setCount}>
              <SelectTrigger className="rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["5", "8", "10", "15", "20"].map((n) => (
                  <SelectItem key={n} value={n}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <AdGate
          featureName="Flashcards"
          onProceed={generateCards}
          trigger={
            <Button
              size="lg"
              disabled={generating}
              className="w-full h-14 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-bold"
            >
              {generating ? (
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              ) : (
                <Sparkles className="w-5 h-5 mr-2" />
              )}
              Generate Flashcards
            </Button>
          }
        />
      </motion.div>

      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-2xl border border-dashed border-pink-200 bg-pink-50/50 p-6 text-center text-sm text-slate-600"
        >
          Tap a card to flip · Use Prev/Next to review · Active recall beats re-reading
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
