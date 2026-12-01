import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Gamepad2,
  Brain,
  Hash,
  Type,
  Grid3X3,
  ArrowLeft,
  Sparkles,
  Zap,
  Target,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import MemoryMatch from "@/components/games/MemoryMatch";
import NumberSequence from "@/components/games/NumberSequence";
import WordScramble from "@/components/games/WordScramble";
import LogicGrid from "@/components/games/LogicGrid";
import HtmlGamePlayer from "@/components/games/HtmlGamePlayer";
import { getGames } from "@/lib/gameCatalog";
import { getRecommendedGameSession } from "@/lib/gameAdaptive";
import { cn } from "@/lib/utils";

const NATIVE_GAMES = [
  {
    id: "memory",
    name: "Memory Match",
    description: "Flip cards to find matching pairs. Train your working memory and visual recall.",
    icon: Brain,
    color: "from-violet-500 to-purple-600",
    shadowColor: "shadow-violet-500/20",
    borderColor: "border-violet-200",
    bgLight: "bg-violet-50",
    textColor: "text-violet-600",
    skills: ["Working Memory", "Visual Recall", "Focus"],
    component: MemoryMatch,
    kind: "native",
  },
  {
    id: "numbers",
    name: "Number Sequence",
    description: "Identify the pattern and predict the next number. Sharpen analytical thinking.",
    icon: Hash,
    color: "from-blue-500 to-cyan-600",
    shadowColor: "shadow-blue-500/20",
    borderColor: "border-blue-200",
    bgLight: "bg-blue-50",
    textColor: "text-blue-600",
    skills: ["Pattern Recognition", "Logical Thinking", "Math Skills"],
    component: NumberSequence,
    kind: "native",
  },
  {
    id: "words",
    name: "Word Scramble",
    description: "Unscramble academic words to build vocabulary and strengthen language processing.",
    icon: Type,
    color: "from-emerald-500 to-teal-600",
    shadowColor: "shadow-emerald-500/20",
    borderColor: "border-emerald-200",
    bgLight: "bg-emerald-50",
    textColor: "text-emerald-600",
    skills: ["Vocabulary", "Language Skills", "Cognitive Speed"],
    component: WordScramble,
    kind: "native",
  },
  {
    id: "sudoku",
    name: "Logic Grid",
    description: "Fill the grid so every row, column, and box contains each number exactly once.",
    icon: Grid3X3,
    color: "from-amber-500 to-orange-600",
    shadowColor: "shadow-amber-500/20",
    borderColor: "border-amber-200",
    bgLight: "bg-amber-50",
    textColor: "text-amber-600",
    skills: ["Deductive Reasoning", "Systematic Thinking", "Patience"],
    component: LogicGrid,
    kind: "native",
  },
];

function NativeGameCard({ game, onClick, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, type: "spring", stiffness: 100 }}
    >
      <button
        type="button"
        onClick={onClick}
        className={`w-full text-left bg-white rounded-3xl border ${game.borderColor} shadow-sm hover:shadow-xl ${game.shadowColor} transition-all duration-300 overflow-hidden group`}
      >
        <div className={`bg-gradient-to-br ${game.color} p-6 sm:p-8 relative overflow-hidden`}>
          <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-white/10 blur-2xl" />
          <div className="relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <game.icon className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-xl font-black text-white mb-1">{game.name}</h3>
            <p className="text-sm text-white/80 leading-relaxed">{game.description}</p>
          </div>
        </div>
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap gap-2">
            {game.skills.map((skill) => (
              <span
                key={skill}
                className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${game.bgLight} ${game.textColor}`}
              >
                {skill}
              </span>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2 text-sm font-bold text-slate-400 group-hover:text-slate-900 transition-colors">
            <Gamepad2 className="w-4 h-4" />
            <span>Play Now</span>
            <span className="ml-auto text-lg group-hover:translate-x-1 transition-transform">→</span>
          </div>
        </div>
      </button>
    </motion.div>
  );
}

function CatalogGameCard({ game, onClick, index }) {
  const session = getRecommendedGameSession(game);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.4) }}
    >
      <button
        type="button"
        onClick={onClick}
        className="w-full text-left bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all overflow-hidden group"
        style={{ borderTop: `4px solid ${game.accent}` }}
      >
        <div className="p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-3xl mb-2">{game.icon}</div>
              <h3 className="font-bold text-slate-900 text-lg leading-tight">{game.title}</h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{game.description}</p>
            </div>
            <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-slate-100 text-slate-600">
              {game.difficulty}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span
              className="text-[10px] font-bold px-2 py-1 rounded-full"
              style={{ background: `${game.accent}18`, color: game.accent }}
            >
              {game.category}
            </span>
            {(game.skills || []).slice(0, 2).map((skill) => (
              <span key={skill} className="text-[10px] font-bold px-2 py-1 rounded-full bg-slate-50 text-slate-500">
                {skill}
              </span>
            ))}
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              Grades {game.gradeRange?.[0]}–{game.gradeRange?.[1]} · {session.recommendedLevel}
            </span>
            <span className="font-bold text-slate-700 group-hover:text-blue-600">Play →</span>
          </div>
        </div>
      </button>
    </motion.div>
  );
}

export default function BrainGames() {
  const catalogGames = useMemo(() => getGames(), []);
  const [activeNative, setActiveNative] = useState(null);
  const [activeHtml, setActiveHtml] = useState(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [gradeFilter, setGradeFilter] = useState("All");
  const [section, setSection] = useState("featured"); // featured | quests | all

  const categories = useMemo(
    () => ["All", ...new Set(catalogGames.map((g) => g.category))],
    [catalogGames]
  );

  const featuredCatalog = useMemo(
    () => catalogGames.filter((g) => !String(g.id).includes("-svg-quest")),
    [catalogGames]
  );

  const filteredCatalog = useMemo(() => {
    const pool =
      section === "featured"
        ? featuredCatalog
        : section === "quests"
          ? catalogGames.filter((g) => String(g.id).includes("-svg-quest"))
          : catalogGames;

    return pool.filter((game) => {
      const matchesCategory = category === "All" || game.category === category;
      const hay = `${game.title} ${game.description} ${(game.skills || []).join(" ")}`.toLowerCase();
      const matchesQuery = hay.includes(query.trim().toLowerCase());
      const matchesGrade =
        gradeFilter === "All" ||
        !Array.isArray(game.gradeRange) ||
        (Number(gradeFilter) >= game.gradeRange[0] && Number(gradeFilter) <= game.gradeRange[1]);
      return matchesCategory && matchesQuery && matchesGrade;
    });
  }, [catalogGames, featuredCatalog, section, category, query, gradeFilter]);

  const selectedNative = NATIVE_GAMES.find((g) => g.id === activeNative);

  if (activeHtml) {
    return (
      <HtmlGamePlayer
        game={activeHtml}
        onBack={() => setActiveHtml(null)}
      />
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 sm:space-y-8 animate-in fade-in duration-700">
      <div>
        <div className="flex items-center gap-2 text-amber-600 mb-1.5 sm:mb-2">
          <Sparkles className="w-4 h-4" />
          <span className="text-xs sm:text-sm font-semibold tracking-wide uppercase">Brain Training</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {activeNative ? selectedNative?.name : "Brain Games"}
            </h1>
            <p className="text-slate-500 mt-1 text-sm sm:text-base max-w-2xl">
              {activeNative
                ? selectedNative?.description
                : `${NATIVE_GAMES.length} quick puzzles + ${catalogGames.length} Teachers Pet learning games — maths, science, language, arcade & grade quests.`}
            </p>
          </div>
          {activeNative && (
            <Button variant="outline" onClick={() => setActiveNative(null)} className="rounded-xl shrink-0">
              <ArrowLeft className="w-4 h-4 mr-2" /> All Games
            </Button>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeNative ? (
          <motion.div
            key={activeNative}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
          >
            {selectedNative && <selectedNative.component />}
          </motion.div>
        ) : (
          <motion.div
            key="hub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-8"
          >
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-5 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center shrink-0">
                    <Brain className="w-5 h-5 text-violet-400" />
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm">Quick Puzzles</p>
                    <p className="text-slate-400 text-xs">{NATIVE_GAMES.length} built-in brain trainers</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm">Game Lab</p>
                    <p className="text-slate-400 text-xs">{featuredCatalog.length} subject arcade games</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
                    <Target className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm">Grade Quests</p>
                    <p className="text-slate-400 text-xs">{catalogGames.length - featuredCatalog.length} curriculum SVG quests</p>
                  </div>
                </div>
              </div>
            </div>

            <section className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Quick Brain Trainers</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                {NATIVE_GAMES.map((game, i) => (
                  <NativeGameCard
                    key={game.id}
                    game={game}
                    index={i}
                    onClick={() => setActiveNative(game.id)}
                  />
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Teachers Pet Game Lab</h2>
                  <p className="text-sm text-slate-500">Subject games + Grade 1–12 SVG quests with adaptive levels</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: "featured", label: "Featured" },
                    { id: "quests", label: "Grade Quests" },
                    { id: "all", label: "All" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSection(tab.id)}
                      className={cn(
                        "px-3.5 py-2 rounded-full text-xs font-bold border transition-colors",
                        section === tab.id
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col lg:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input
                    className="pl-9 rounded-xl h-11"
                    placeholder="Search games, skills, subjects…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="rounded-xl h-11 w-full lg:w-44">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c === "All" ? "All categories" : c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={gradeFilter} onValueChange={setGradeFilter}>
                  <SelectTrigger className="rounded-xl h-11 w-full lg:w-40">
                    <SelectValue placeholder="Grade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All grades</SelectItem>
                    {Array.from({ length: 12 }, (_, i) => String(i + 1)).map((g) => (
                      <SelectItem key={g} value={g}>
                        Grade {g}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {filteredCatalog.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 p-10 text-center text-slate-500 text-sm">
                  No games match your filters. Try clearing search or switching section.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredCatalog.slice(0, section === "all" ? 60 : 36).map((game, i) => (
                    <CatalogGameCard
                      key={game.id}
                      game={game}
                      index={i}
                      onClick={() => setActiveHtml(game)}
                    />
                  ))}
                </div>
              )}

              {section === "all" && filteredCatalog.length > 60 && (
                <p className="text-center text-xs text-slate-400">
                  Showing 60 of {filteredCatalog.length} — narrow with grade or category filters
                </p>
              )}
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
