import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ExternalLink,
  Maximize2,
  ThumbsUp,
  HelpCircle,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getRecommendedGameSession, recordGameResult } from "@/lib/gameAdaptive";
import { cn } from "@/lib/utils";

export default function HtmlGamePlayer({ game, onBack }) {
  const adaptive = useMemo(() => getRecommendedGameSession(game), [game]);
  const [level, setLevel] = useState(adaptive.recommendedLevel.toLowerCase());
  const [mode, setMode] = useState(adaptive.recommendedMode.toLowerCase());
  const [tick, setTick] = useState(0);
  const session = useMemo(() => getRecommendedGameSession(game), [game, tick]);

  const iframeSrc = `${game.path}${game.path.includes("?") ? "&" : "?"}level=${level}&mode=${mode}`;

  const record = (outcome) => {
    recordGameResult(game.id, outcome, mode);
    setTick((t) => t + 1);
  };

  return (
    <div className="fixed inset-0 z-[80] bg-slate-950/95 flex flex-col lg:flex-row gap-0 lg:gap-4 p-0 lg:p-4">
      <aside className="w-full lg:w-[340px] shrink-0 bg-white lg:rounded-3xl border-b lg:border border-slate-200 overflow-y-auto max-h-[42vh] lg:max-h-none p-5 space-y-4">
        <div className="flex items-start gap-3">
          <Button variant="outline" size="sm" className="rounded-xl shrink-0" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </Button>
          <div className="min-w-0">
            <div className="text-3xl leading-none mb-1">{game.icon}</div>
            <h2 className="font-black text-lg text-slate-900 leading-tight">{game.title}</h2>
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">{game.description}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <span
            className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full"
            style={{ background: `${game.accent}22`, color: game.accent }}
          >
            {game.category}
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
            {game.difficulty}
          </span>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">Objective</h3>
          <p className="text-sm text-slate-600">{game.objective}</p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">Controls</h3>
          <p className="text-sm text-slate-600">{game.controls}</p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Level</h3>
          <div className="flex flex-wrap gap-2">
            {(game.levels || ["Support", "Core", "Advanced"]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setLevel(item.toLowerCase())}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-bold border transition-colors",
                  level === item.toLowerCase()
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Mode</h3>
          <div className="flex flex-wrap gap-2">
            {(game.modes || ["Practice"]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setMode(item.toLowerCase())}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-bold border transition-colors",
                  mode === item.toLowerCase()
                    ? "bg-violet-600 text-white border-violet-600"
                    : "bg-white text-slate-600 border-slate-200 hover:border-violet-300"
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3 text-xs text-slate-600 space-y-1">
          <p>
            Recommended: <strong>{session.recommendedLevel}</strong> · <strong>{session.recommendedMode}</strong>
          </p>
          <p>{session.challenge}</p>
          <p className="text-slate-400">
            Attempts {session.state.attempts} · Mastery {session.state.mastery}%
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" className="rounded-xl" onClick={() => record("solved")}>
            <ThumbsUp className="w-3.5 h-3.5 mr-1" /> Solved
          </Button>
          <Button size="sm" variant="outline" className="rounded-xl" onClick={() => record("support")}>
            <HelpCircle className="w-3.5 h-3.5 mr-1" /> Need help
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="rounded-xl"
            onClick={() => {
              record("solved");
              setLevel("advanced");
              setMode("mastery");
            }}
          >
            <Zap className="w-3.5 h-3.5 mr-1" /> Too easy
          </Button>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <Button
            variant="secondary"
            className="rounded-xl justify-start"
            onClick={() => window.open(game.path, "_blank", "noopener,noreferrer")}
          >
            <ExternalLink className="w-4 h-4 mr-2" /> Open standalone
          </Button>
          <Button
            variant="outline"
            className="rounded-xl justify-start"
            onClick={() => {
              const el = document.getElementById("html-game-iframe");
              if (el?.requestFullscreen) el.requestFullscreen();
            }}
          >
            <Maximize2 className="w-4 h-4 mr-2" /> Fullscreen game
          </Button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(game.skills || []).map((skill) => (
            <span key={skill} className="text-[10px] font-bold px-2 py-1 rounded-full bg-emerald-50 text-emerald-700">
              {skill}
            </span>
          ))}
        </div>
      </aside>

      <main className="flex-1 min-h-0 min-w-0 bg-slate-900 lg:rounded-3xl overflow-hidden border-0 lg:border border-slate-700">
        <iframe
          id="html-game-iframe"
          key={iframeSrc}
          src={iframeSrc}
          title={game.title}
          className="w-full h-full min-h-[58vh] lg:min-h-0 border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </main>
    </div>
  );
}
