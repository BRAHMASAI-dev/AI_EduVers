"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/services/api";
import { 
  Compass, Zap, Volume2, VolumeX, RefreshCw, 
  HelpCircle, Award, CheckCircle, AlertTriangle, ArrowLeft
} from "lucide-react";
import Link from "next/link";
import canvasConfetti from "canvas-confetti";

// Dynamically import CellCanvas to bypass Server Side Rendering (SSR) failures
const CellCanvas = dynamic(() => import("@/components/CellCanvas"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-quantum-deep/80 text-slate-300">
      <div className="absolute inset-0 rounded-full border-4 border-cyan-500/20 border-t-cyan-500 animate-spin w-12 h-12 m-auto" />
      <span className="text-xs font-bold uppercase tracking-widest mt-16">Initializing 3D Space...</span>
    </div>
  ),
});

export default function BiologyCellExplorer() {
  const { gainXP } = useAuth();
  
  const [selectedOrganelle, setSelectedOrganelle] = useState<string | null>("Nucleus");
  const [learningMode, setLearningMode] = useState<string>("intermediate");
  const [aiData, setAiData] = useState<any>({
    text: "The nucleus is the cell's control center, housing DNA and coordinating activities like growth and reproduction.",
    summary: "The nucleus acts as the repository of genetic information.",
    visual: "",
    source: "default"
  });
  const [loadingAI, setLoadingAI] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);

  // Challenge game states
  const [gameState, setGameState] = useState<"idle" | "playing" | "success" | "failure">("idle");
  const [gameTarget, setGameTarget] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string>("");
  const [score, setScore] = useState<number>(0);

  const clues: Record<string, string> = {
    "Nucleus": "Locate the large violet control center where chromosomes are stored.",
    "Mitochondria": "Find the orange double-membraned organelle responsible for generating cellular ATP power.",
    "Golgi Apparatus": "Locate the pink folded membranes sorting and packaging macromolecules.",
    "Lysosome": "Find the red digestive recycling vesicle containing enzymes.",
    "Ribosome": "Locate the tiny golden dots synthesized for protein builder chains.",
    "Endoplasmic Reticulum": "Find the turquoise network envelope wrapping around the nucleus.",
    "Cell Membrane": "Click the outer semi-permeable glass protective shell defining cell borders."
  };

  const handleSelectOrganelle = async (name: string) => {
    setSelectedOrganelle(name);
    
    // In challenge mode, check user accuracy
    if (gameState === "playing" && gameTarget) {
      if (name === gameTarget) {
        setScore(prev => prev + 1);
        setFeedback("Correct! Excellent cellular inspection.");
        canvasConfetti({ particleCount: 80, spread: 60, origin: { y: 0.8 } });
        gainXP(25);
        await api.modules.submitProgress(1, 1, 30);
        
        // Pick a new random target
        const keys = Object.keys(clues);
        const randomTarget = keys[Math.floor(Math.random() * keys.length)];
        setGameTarget(randomTarget);
      } else {
        setFeedback(`Incorrect. That is the ${name}. Find the ${gameTarget}!`);
      }
      return;
    }

    // Standard explanation load
    setLoadingAI(true);
    // Stop current audio if playing
    if (audioElement) {
      audioElement.pause();
      setAudioPlaying(false);
    }
    try {
      const data = await api.ai.explain(name, learningMode);
      setAiData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAI(false);
    }
  };

  const handleModeChange = async (mode: string) => {
    setLearningMode(mode);
    if (!selectedOrganelle) return;
    
    setLoadingAI(true);
    try {
      const data = await api.ai.explain(selectedOrganelle, mode);
      setAiData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSpeech = () => {
    if (audioPlaying && audioElement) {
      audioElement.pause();
      setAudioPlaying(false);
      return;
    }

    // Speak the summary or text
    const textToSpeak = aiData.summary || aiData.text;
    const url = api.ai.getTTSUrl(textToSpeak);
    const audio = new Audio(url);
    
    audio.play();
    setAudioPlaying(true);
    setAudioElement(audio);

    audio.onended = () => {
      setAudioPlaying(false);
    };
  };

  const startChallenge = () => {
    setGameState("playing");
    setScore(0);
    setFeedback("");
    
    // Choose initial target
    const keys = Object.keys(clues);
    const randomTarget = keys[Math.floor(Math.random() * keys.length)];
    setGameTarget(randomTarget);
  };

  const stopChallenge = () => {
    setGameState("idle");
    setGameTarget(null);
    setFeedback("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-bold text-slate-300">Biology 3D Core Module</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* 3D Cell Display - 2 Columns */}
        <div className="lg:col-span-2 relative h-[50vh] lg:h-[70vh] rounded-3xl glass-panel border border-white/5 overflow-hidden">
          <CellCanvas 
            onSelectOrganelle={handleSelectOrganelle}
            targetOrganelle={gameTarget}
            activeOrganelle={selectedOrganelle}
          />
        </div>

        {/* Interactive Controls & AI Explanations */}
        <div className="space-y-6 flex flex-col justify-between">
          
          {gameState === "playing" ? (
            /* Challenge Mode Component */
            <div className="p-6 rounded-2xl bg-gradient-to-b from-yellow-500/10 to-transparent border border-yellow-500/20 space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-yellow-400">
                  <Award className="w-5 h-5" />
                  <h3 className="text-md font-bold text-white">Find the Organelle!</h3>
                </div>
                <button 
                  onClick={stopChallenge}
                  className="text-xs font-bold text-slate-400 hover:text-white bg-white/5 px-2.5 py-1 rounded"
                >
                  Exit Game
                </button>
              </div>
              
              <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2">
                <span className="text-[10px] text-yellow-400 font-bold uppercase tracking-widest">Active Clue</span>
                <p className="text-sm font-semibold text-slate-200">{clues[gameTarget || ""]}</p>
              </div>

              {feedback && (
                <div className={`p-3 rounded-xl text-xs font-bold border flex items-center gap-2 ${
                  feedback.startsWith("Correct") 
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
                    : "bg-red-500/10 border-red-500/20 text-red-300"
                }`}>
                  {feedback.startsWith("Correct") ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                  {feedback}
                </div>
              )}

              <div className="flex justify-between items-center text-xs font-bold text-slate-400">
                <span>XP Earned: {score * 25} XP</span>
                <span>Accuracy: {score > 0 ? "100%" : "0%"}</span>
              </div>
            </div>
          ) : (
            /* Standard Inspector Mode Component */
            <div className="p-6 rounded-2xl glass-panel border border-white/5 space-y-4 flex-1">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-black text-white">{selectedOrganelle || "Select an Organelle"}</h3>
                
                {/* Level toggles */}
                <div className="flex bg-white/5 rounded-lg p-0.5 border border-white/5">
                  {["beginner", "intermediate", "advanced"].map((m) => (
                    <button
                      key={m}
                      onClick={() => handleModeChange(m)}
                      className={`text-[9px] uppercase tracking-wider font-extrabold px-2 py-1 rounded transition-all ${
                        learningMode === m 
                          ? "bg-cyan-500/20 text-cyan-300"
                          : "text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      {m.substring(0, 3)}
                    </button>
                  ))}
                </div>
              </div>

              {loadingAI ? (
                <div className="space-y-3 py-6">
                  <div className="h-4 bg-white/5 rounded-full animate-pulse w-full" />
                  <div className="h-4 bg-white/5 rounded-full animate-pulse w-[90%]" />
                  <div className="h-4 bg-white/5 rounded-full animate-pulse w-[75%]" />
                </div>
              ) : (
                <div className="space-y-4 text-slate-300 text-sm leading-relaxed max-h-[35vh] overflow-y-auto pr-2">
                  <p className="whitespace-pre-line">{aiData.text}</p>
                </div>
              )}

              {/* TTS Voice buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                <button
                  onClick={handleSpeech}
                  disabled={loadingAI}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    audioPlaying 
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30 animate-pulse"
                      : "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10"
                  }`}
                >
                  {audioPlaying ? <VolumeX className="w-3.5 h-3.5 text-purple-400" /> : <Volume2 className="w-3.5 h-3.5" />}
                  {audioPlaying ? "Mute Explainer" : "Listen to Audio"}
                </button>
              </div>
            </div>
          )}

          {/* Mode Switch / Minigame launcher */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex gap-4 items-center justify-between">
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-white">Interactive Cell Practice</h4>
              <p className="text-[10px] text-slate-400">Answer dynamic visual queries to score points.</p>
            </div>
            {gameState !== "playing" ? (
              <button
                onClick={startChallenge}
                className="px-4 py-2 text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl shadow shadow-emerald-500/10 hover:scale-105 transition-transform"
              >
                Launch Game
              </button>
            ) : (
              <button
                onClick={stopChallenge}
                className="px-4 py-2 text-xs font-bold bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl"
              >
                Stop Game
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
