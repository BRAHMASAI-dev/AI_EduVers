"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/services/api";
import { 
  Award, Zap, Clock, CheckCircle, XCircle, 
  HelpCircle, ChevronRight, RefreshCw, ArrowLeft, Trophy
} from "lucide-react";
import Link from "next/link";
import canvasConfetti from "canvas-confetti";

interface Question {
  id: number;
  type: string;
  question_text: string;
  options: string[];
  correct_answer: string;
  explanation: string;
  difficulty: string;
}

export default function SmartQuizzes() {
  const { user, gainXP } = useAuth();
  
  // Selection
  const [selectedModuleId, setSelectedModuleId] = useState<number | null>(null);
  const [difficulty, setDifficulty] = useState<string>("easy");
  
  // States
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [timeElapsed, setTimeElapsed] = useState<number>(0);
  
  // Phase states
  const [quizState, setQuizState] = useState<"setup" | "loading" | "playing" | "results">("setup");
  const [xpEarnedTotal, setXpEarnedTotal] = useState<number>(0);
  const [levelUpOccurred, setLevelUpOccurred] = useState<boolean>(false);
  const [newLevel, setNewLevel] = useState<number>(1);

  // Timer interval hook
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (quizState === "playing") {
      timer = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [quizState]);

  const quizOptions = [
    { id: 1, title: "Biology: Eukaryotic Cell", desc: "Test your organelle placements and metabolic functions.", category: "biology" },
    { id: 2, title: "Physics: Newton's Vectors", desc: "Review normal, push, and frictional vector calculations.", category: "physics" },
    { id: 3, title: "DSA: Memory Node Alignments", desc: "Test BST balancing, linked listings, stacks and FIFO queues.", category: "dsa" }
  ];

  const startQuiz = async (moduleId: number) => {
    setSelectedModuleId(moduleId);
    setQuizState("loading");
    setTimeElapsed(0);
    setScore(0);
    setCurrentIdx(0);
    setIsAnswered(false);
    setSelectedAnswer(null);

    try {
      // Pull either live generated AI questions or seeded ones
      // We first check the lesson details for the module, or generate a custom AI quiz
      const seedData = await api.modules.getLessonDetails(moduleId === 1 ? 1 : moduleId === 2 ? 4 : 5);
      const filtered = seedData.questions.filter((q: any) => q.difficulty === difficulty || q.difficulty === "easy");
      
      // Fallback if none found
      if (filtered.length === 0) {
        setQuestions(seedData.questions);
      } else {
        setQuestions(filtered);
      }
      setQuizState("playing");
    } catch (err) {
      console.error(err);
      setQuizState("setup");
    }
  };

  const handleSelectOption = (opt: string) => {
    if (isAnswered) return;
    setSelectedAnswer(opt);
    setIsAnswered(true);

    const isCorrect = opt.toLowerCase() === questions[currentIdx].correct_answer.toLowerCase();
    if (isCorrect) {
      setScore(prev => prev + 1);
      canvasConfetti({ particleCount: 30, spread: 40 });
    }
  };

  const handleNext = async () => {
    setIsAnswered(false);
    setSelectedAnswer(null);

    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
    } else {
      // Quiz finished, upload metrics
      setQuizState("loading");
      const accuracy = score / questions.length;
      
      try {
        const attemptResult = await api.modules.submitAttempt({
          module_id: selectedModuleId || 1,
          score: score,
          total_questions: questions.length,
          xp_earned: score * 15,
          accuracy: accuracy,
          time_taken: timeElapsed
        });

        setXpEarnedTotal(attemptResult.xp_earned);
        setLevelUpOccurred(attemptResult.level_up);
        setNewLevel(attemptResult.level);
        
        // Local XP state update
        gainXP(attemptResult.xp_earned, attemptResult.level);
        
        if (accuracy === 1.0) {
          canvasConfetti({ particleCount: 150, spread: 80 });
        }
        setQuizState("results");
      } catch (err) {
        console.error(err);
        setQuizState("results");
      }
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-purple-400" />
          <span className="text-sm font-bold text-slate-300">Adaptive Smart Quiz Engine</span>
        </div>
      </div>

      {quizState === "setup" && (
        /* Quiz Selection Interface */
        <div className="space-y-8">
          <div className="bg-gradient-to-r from-purple-900/30 to-cyan-900/20 p-8 rounded-3xl border border-white/5 space-y-4">
            <h1 className="text-2xl font-black text-white">Gamified Evaluation Center</h1>
            <p className="text-slate-400 text-sm leading-relaxed max-w-2xl">
              Quizzes automatically adapt questions based on difficulty filters. Correct speed answers award multiplier XP marks.
            </p>
            
            {/* Difficulty Toggle */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Choose Difficulty</span>
              <div className="flex bg-white/5 rounded-lg p-0.5 border border-white/5 w-60">
                {["easy", "medium", "hard"].map((diff) => (
                  <button
                    key={diff}
                    onClick={() => setDifficulty(diff)}
                    className={`flex-1 text-[10px] uppercase font-extrabold py-2 rounded transition-all ${
                      difficulty === diff 
                        ? "bg-purple-500/20 text-purple-300 border border-purple-500/20"
                        : "text-slate-500 hover:text-slate-300"
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {quizOptions.map((opt) => (
              <div 
                key={opt.id}
                className="p-6 rounded-2xl glass-card border border-white/5 flex flex-col justify-between h-56"
              >
                <div>
                  <span className="text-[9px] font-black text-purple-400 uppercase tracking-widest block mb-2">{opt.category}</span>
                  <h3 className="text-md font-bold text-white mb-2">{opt.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{opt.desc}</p>
                </div>
                <button
                  onClick={() => startQuiz(opt.id)}
                  className="w-full py-2.5 bg-white/5 hover:bg-purple-500/10 hover:text-purple-300 border border-white/10 hover:border-purple-500/30 rounded-xl text-xs font-bold transition-all text-slate-200"
                >
                  Start Exam
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {quizState === "playing" && questions.length > 0 && (
        /* Quiz Gameplay Interface */
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/5">
            <span className="text-xs font-bold text-slate-400 uppercase">Question {currentIdx + 1} of {questions.length}</span>
            <div className="flex items-center gap-1 text-cyan-300 text-xs font-bold">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>{timeElapsed}s</span>
            </div>
          </div>

          {/* Question Text */}
          <div className="p-8 rounded-3xl glass-panel border border-white/5 space-y-6">
            <h2 className="text-lg font-bold text-white leading-relaxed">{questions[currentIdx].question_text}</h2>
            
            {/* Options list */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {questions[currentIdx].options.length > 0 ? (
                /* MCQ Rendering */
                questions[currentIdx].options.map((opt, idx) => {
                  const isCorrectAnswer = opt.toLowerCase() === questions[currentIdx].correct_answer.toLowerCase();
                  const isSelected = selectedAnswer === opt;
                  
                  let optStyle = "bg-white/5 border-white/5 text-slate-200 hover:bg-white/10";
                  if (isAnswered) {
                    if (isCorrectAnswer) {
                      optStyle = "bg-emerald-500/15 border-emerald-500/40 text-emerald-300 shadow shadow-emerald-500/5";
                    } else if (isSelected) {
                      optStyle = "bg-red-500/15 border-red-500/40 text-red-300";
                    } else {
                      optStyle = "bg-white/5 border-white/5 text-slate-500 opacity-60";
                    }
                  }
                  
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(opt)}
                      disabled={isAnswered}
                      className={`p-4 rounded-2xl border text-left text-sm font-semibold transition-all duration-300 ${optStyle}`}
                    >
                      {opt}
                    </button>
                  );
                })
              ) : (
                /* Fill blank option (Simulated as dynamic prompt text) */
                <div className="col-span-2 space-y-4">
                  <input
                    type="text"
                    placeholder="Type your answer here..."
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleSelectOption((e.target as HTMLInputElement).value);
                      }
                    }}
                    disabled={isAnswered}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500"
                  />
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">Press Enter to submit answer</span>
                </div>
              )}
            </div>

            {/* Answer feedback and AI Explanations */}
            {isAnswered && (
              <div className="p-6 rounded-2xl bg-black/40 border border-white/5 space-y-3">
                <div className="flex items-center gap-2">
                  {selectedAnswer?.toLowerCase() === questions[currentIdx].correct_answer.toLowerCase() ? (
                    <>
                      <CheckCircle className="w-5 h-5 text-emerald-400" />
                      <span className="text-sm font-bold text-emerald-300">Correct!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-red-400" />
                      <span className="text-sm font-bold text-red-300">
                        Incorrect. Correct was: {questions[currentIdx].correct_answer}
                      </span>
                    </>
                  )}
                </div>
                
                <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                  {questions[currentIdx].explanation}
                </p>
              </div>
            )}
          </div>

          {/* Next Button */}
          {isAnswered && (
            <button
              onClick={handleNext}
              className="w-full py-4 bg-gradient-to-r from-purple-500 to-cyan-500 text-white text-sm font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg hover:brightness-110 transition-all"
            >
              Continue <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {quizState === "results" && (
        /* Results / XP levelups congratulations screen */
        <div className="p-8 rounded-3xl glass-panel border border-white/5 text-center space-y-6 max-w-md mx-auto">
          <Trophy className="w-16 h-16 text-yellow-400 fill-yellow-400/10 mx-auto animate-pulse" />
          <h2 className="text-2xl font-black text-white">Quiz Completed!</h2>
          
          <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400 font-semibold">Questions Correct:</span>
              <span className="text-slate-200 font-bold">{score} / {questions.length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400 font-semibold">Total XP Earned:</span>
              <span className="text-yellow-400 font-bold flex items-center gap-1">
                <Zap className="w-4 h-4 text-yellow-400" />
                +{xpEarnedTotal} XP
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400 font-semibold">Time Elapsed:</span>
              <span className="text-slate-200 font-bold">{timeElapsed} seconds</span>
            </div>
          </div>

          {levelUpOccurred && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/40 text-center">
              <span className="text-lg">🎉</span>
              <h3 className="text-md font-extrabold text-white mt-1">Level Up!</h3>
              <p className="text-xs text-purple-200">Congratulations! You advanced to Level {newLevel}!</p>
            </div>
          )}

          <div className="flex gap-4">
            <button
              onClick={() => setQuizState("setup")}
              className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-slate-300 font-bold rounded-xl border border-white/10 transition-all text-sm"
            >
              Exit Center
            </button>
            <button
              onClick={() => startQuiz(selectedModuleId || 1)}
              className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 hover:brightness-110 text-white font-bold rounded-xl transition-all text-sm"
            >
              Retry Quiz
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
