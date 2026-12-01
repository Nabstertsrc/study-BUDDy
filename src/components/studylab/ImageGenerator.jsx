import React, { useState } from "react";
import { Loader2, Image as ImageIcon, Sparkles, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { studyBuddyAI } from "@/lib/ai";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import AILoadingState from "@/components/ui/AILoadingState";
import AdGate from "@/components/common/AdGate";

const PRESETS = [
  "Labeled diagram of the water cycle for Grade 9 science",
  "Cross-section of a plant cell with organelles labeled",
  "Human heart anatomy with chambers and blood flow labeled",
  "Simple flowchart of photosynthesis inputs and outputs",
  "Timeline of World War II major events for history revision",
];

export default function ImageGenerator() {
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [imageUrl, setImageUrl] = useState("");

  const generateImage = async () => {
    if (!prompt.trim()) return;
    
    setGenerating(true);
    setImageUrl("");
    
    try {
      const url = await studyBuddyAI.generateImage(prompt);
      // Warm-load Pollinations / remote URLs so we fail early if broken
      await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = resolve;
        img.onerror = () => reject(new Error("Image failed to load. Try a simpler description."));
        img.src = url;
      });
      setImageUrl(url);
      toast.success("Image generated successfully!");
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to generate image.");
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!imageUrl) return;
    try {
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `StudyBuddy_Image_${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
    } catch (err) {
        toast.error("Failed to download image");
    }
  };

  if (generating) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <AILoadingState
          title="Visualizing Concept"
          message={`Generating an educational illustration for "${prompt.substring(0, 30)}..."`}
        />
      </motion.div>
    );
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 via-rose-500/5 to-orange-500/10" />
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl animate-pulse" />
        
        <div className="relative bg-white/40 backdrop-blur-xl rounded-[2.5rem] border-2 border-white/60 shadow-2xl shadow-pink-500/10 p-10">
          <div className="flex items-center gap-5 mb-10">
            <div className="w-16 h-16 rounded-[2rem] bg-gradient-to-br from-pink-600 to-orange-500 flex items-center justify-center shadow-2xl shadow-pink-500/40 transform -rotate-3 hover:rotate-0 transition-transform duration-500">
              <ImageIcon className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="font-black text-3xl tracking-tight bg-gradient-to-r from-pink-700 via-rose-700 to-orange-700 bg-clip-text text-transparent">
                Educational Illustrator
              </h3>
              <p className="text-slate-500 font-medium text-lg">Generate diagrams and images for visual learning</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-3 h-full flex flex-col">
              <label className="text-sm font-bold uppercase tracking-widest text-slate-400 ml-1">Image Description</label>
              <Textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the educational image, diagram, or illustration you need (e.g. 'A clear diagram of the water cycle for a 9th grade science class')"
                className="flex-1 min-h-[8rem] rounded-[2rem] border-slate-200 bg-white/50 focus:ring-pink-500 shadow-inner p-6 text-lg font-medium resize-none leading-relaxed"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPrompt(p)}
                    className="text-left text-xs px-3 py-1.5 rounded-full border border-pink-200 bg-pink-50 text-pink-800 hover:bg-pink-100 transition-colors"
                  >
                    {p.length > 48 ? `${p.slice(0, 48)}…` : p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className="mt-10"
          >
          <AdGate
            featureName="Image Generator"
            onProceed={generateImage}
            trigger={
              <Button
                disabled={generating || !prompt.trim()}
                size="lg"
                className="w-full bg-gradient-to-r from-pink-600 via-rose-600 to-orange-500 hover:from-pink-700 hover:via-rose-700 hover:to-orange-600 shadow-[0_20px_50px_rgba(244,63,94,0.3)] text-white font-black rounded-[2rem] h-20 text-xl tracking-tight group"
              >
                <Sparkles className="w-6 h-6 mr-3 group-hover:animate-spin" />
                Generate Illustration
              </Button>
            }
          />
          </motion.div>
        </div>
      </motion.div>

      <AnimatePresence>
        {imageUrl && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", damping: 20 }}
            className="relative"
          >
            <div className="absolute -inset-4 bg-gradient-to-r from-pink-500/10 via-rose-500/10 to-orange-500/10 blur-3xl opacity-50" />
            <div className="relative bg-white/60 backdrop-blur-2xl rounded-[3rem] border-2 border-white/60 shadow-3xl shadow-pink-900/10 overflow-hidden">
              <div className="bg-slate-900 p-8 flex items-center justify-between">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-lg shadow-pink-500/30">
                    <ImageIcon className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h4 className="font-black text-2xl text-white tracking-tight uppercase">Generated Illustration</h4>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={handleDownload}
                  className="text-white hover:bg-white/10 rounded-2xl px-6 border border-white/10"
                >
                  <Download className="w-5 h-5 mr-2" />
                  Download
                </Button>
              </div>
              <div className="p-10 flex justify-center bg-slate-50/50">
                <img 
                    src={imageUrl} 
                    alt="Generated educational illustration" 
                    className="max-w-full rounded-2xl shadow-xl border border-slate-200" 
                    style={{ maxHeight: '600px' }}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
