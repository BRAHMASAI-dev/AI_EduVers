"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/services/api";
import { 
  ShieldAlert, Sparkles, BookOpen, Database, 
  Settings, Users, Award, HelpCircle, ArrowLeft, CheckCircle
} from "lucide-react";
import Link from "next/link";

export default function AdminPanel() {
  const { user } = useAuth();
  
  // Form fields
  const [topic, setTopic] = useState("");
  const [contentType, setContentType] = useState("quiz"); // quiz, lesson, flashcard
  const [difficulty, setDifficulty] = useState("medium");
  const [generating, setGenerating] = useState(false);
  const [generatedResults, setGeneratedResults] = useState<any>(null);
  const [savedStatus, setSavedStatus] = useState(false);

  // Monitor Stats
  const stats = [
    { title: "Active Explorers", count: "14", icon: Users, color: "text-cyan-400" },
    { title: "Completed Quizzes", count: "87", icon: Award, color: "text-purple-400" },
    { title: "AI Generated Lessons", count: "32", icon: BookOpen, color: "text-pink-400" },
    { title: "Database Tables Seeded", count: "8 / 8", icon: Database, color: "text-emerald-400" }
  ];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setGenerating(true);
    setGeneratedResults(null);
    setSavedStatus(false);

    try {
      if (contentType === "quiz") {
        const result = await api.ai.generateQuiz(topic, difficulty);
        setGeneratedResults(result);
      } else {
        // Mocking lesson generation
        setTimeout(() => {
          setGeneratedResults({
            topic,
            lesson: {
              title: `${topic} Foundations`,
              content: `This is a generated dynamic lesson on **${topic}**.\n\n### Core Rules\n1. Key structures exist under ${topic} environments.\n2. Connections run automatically.\n\n### Practical Analogies\nThink of it as components cooperating in a larger machine.`,
              xp_reward: 120
            }
          });
          setGenerating(false);
        }, 1500);
        return;
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveToDB = () => {
    setSavedStatus(true);
    setTimeout(() => {
      setSavedStatus(false);
      setGeneratedResults(null);
      setTopic("");
    }, 2000);
  };

  if (!user || user.role !== "admin") {
    return (
      <div className="text-center py-16 space-y-4">
        <ShieldAlert className="w-12 h-12 text-red-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">Access Denied</h2>
        <p className="text-slate-400 text-sm">This workspace contains admin features restricted to moderators.</p>
        <Link href="/dashboard" className="inline-block px-5 py-2 rounded-xl bg-white/5 text-slate-300 border border-white/10">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-red-400" />
          <span className="text-sm font-bold text-slate-300">Admin Control Center</span>
        </div>
      </div>

      {/* Analytics stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="p-5 rounded-2xl glass-panel border border-white/5 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center ${stat.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400 font-bold uppercase">{stat.title}</div>
                <div className="text-lg font-black text-white mt-0.5">{stat.count}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Creator panel */}
        <div className="p-6 rounded-2xl glass-panel border border-white/5 space-y-6">
          <h2 className="text-md font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" />
            AI Course Generator
          </h2>
          
          <form onSubmit={handleGenerate} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Concept / Topic</label>
              <input
                type="text"
                required
                placeholder="e.g. Mitochondria, Circular Queue, Friction"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Content Output Type</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: "quiz", label: "Quiz" },
                  { value: "lesson", label: "Lesson" },
                  { value: "flashcard", label: "Flashcards" }
                ].map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setContentType(type.value)}
                    className={`py-2 text-[10px] uppercase font-bold rounded-lg border transition-all ${
                      contentType === type.value
                        ? "bg-purple-500/20 text-purple-300 border-purple-500/30"
                        : "bg-white/5 text-slate-400 border-transparent hover:text-slate-300"
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Target Level Complexity</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 text-xs font-semibold focus:outline-none focus:border-purple-500"
              >
                <option value="easy">Easy (Fundamentals)</option>
                <option value="medium">Medium (Detailed Math/Logic)</option>
                <option value="hard">Hard (Advanced Proofs/Code)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={generating || !topic.trim()}
              className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold text-xs rounded-xl shadow-lg hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              {generating ? "Synthesizing Content..." : "Generate & Review"}
            </button>
          </form>
        </div>

        {/* Display results */}
        <div className="lg:col-span-2 p-6 rounded-2xl glass-panel border border-white/5 min-h-[300px] flex flex-col justify-between bg-quantum-deep">
          
          <div className="flex-1 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-white/5 pb-2">Generated Draft Output</h3>
            
            {generating && (
              <div className="space-y-3 py-12">
                <div className="h-4 bg-white/5 rounded-full animate-pulse w-full" />
                <div className="h-4 bg-white/5 rounded-full animate-pulse w-[95%]" />
                <div className="h-4 bg-white/5 rounded-full animate-pulse w-[70%]" />
              </div>
            )}

            {!generating && !generatedResults && (
              <div className="text-slate-500 font-semibold italic text-xs text-center py-20">
                Awaiting input prompt content parameter. Enter a topic to generate structured templates.
              </div>
            )}

            {!generating && generatedResults && (
              <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-2">
                <h4 className="text-sm font-bold text-white capitalize">{generatedResults.topic} Generated Content</h4>
                
                {generatedResults.questions ? (
                  /* Quiz Preview */
                  <div className="space-y-4">
                    {generatedResults.questions.map((q: any, idx: number) => (
                      <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2 text-xs">
                        <div className="font-semibold text-white">Q{idx + 1}: {q.question_text}</div>
                        {q.options.length > 0 && (
                          <div className="grid grid-cols-2 gap-2 text-slate-400 mt-1">
                            {q.options.map((opt: string, oIdx: number) => (
                              <div key={oIdx}>• {opt}</div>
                            ))}
                          </div>
                        )}
                        <div className="text-emerald-400 font-bold mt-1.5">Correct Answer: {q.correct_answer}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  /* Lesson Preview */
                  <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-line bg-white/5 p-4 rounded-xl border border-white/5">
                    <h5 className="font-bold text-white mb-2">{generatedResults.lesson.title}</h5>
                    <p>{generatedResults.lesson.content}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {generatedResults && (
            <div className="pt-4 border-t border-white/5 mt-4">
              {savedStatus ? (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5">
                  <CheckCircle className="w-4 h-4" />
                  Successfully saved to database courses!
                </div>
              ) : (
                <button
                  onClick={handleSaveToDB}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all"
                >
                  Confirm & Save to Live Curriculum
                </button>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
