"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/services/api";
import { motion } from "framer-motion";
import { 
  Flame, Zap, Award, Target, BookOpen, 
  ChevronRight, BrainCircuit, Activity, CheckCircle, HelpCircle
} from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  const { user } = useAuth();
  const [progressData, setProgressData] = useState<any>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const prog = await api.modules.getUserProgress();
        setProgressData(prog);
        const ldb = await api.modules.getLeaderboard();
        setLeaderboard(ldb);
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }
    if (user) {
      loadData();
    }
  }, [user]);

  if (!user) {
    return (
      <div className="text-center py-16">
        <h2 className="text-xl font-bold text-white mb-4">Please log in to access the Dashboard</h2>
        <Link href="/login" className="px-6 py-2.5 rounded-xl bg-cyan-500 text-white font-bold">
          Sign In
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-cyan-500/20 border-t-cyan-500 animate-spin" />
        </div>
      </div>
    );
  }

  // Calculate XP progress bar
  const xpNeededForLevel = 500;
  const currentXpInLevel = user.xp % xpNeededForLevel;
  const progressPercent = Math.min(100, Math.floor((currentXpInLevel / xpNeededForLevel) * 100));

  const courses = [
    { id: 1, title: "Biology 3D Cell Explorer", count: "2 Lessons", category: "biology", href: "/modules/biology", gradient: "from-emerald-500 to-teal-600" },
    { id: 2, title: "Physics Simulation Lab", count: "2 Lessons", category: "physics", href: "/modules/physics", gradient: "from-cyan-500 to-blue-600" },
    { id: 3, title: "Data Structures Visualizer", count: "2 Lessons", category: "dsa", href: "/modules/dsa", gradient: "from-purple-500 to-pink-600" }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome / Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-purple-900/40 via-cyan-900/20 to-transparent p-8 rounded-3xl border border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
        <div>
          <h1 className="text-3xl font-extrabold text-white">Welcome back, {user.full_name}!</h1>
          <p className="text-slate-400 mt-1">Ready to inspect visual science realms today?</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/tutor"
            className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-300 font-bold border border-cyan-500/30 text-sm transition-all duration-300 flex items-center gap-2"
          >
            <BrainCircuit className="w-4 h-4 text-cyan-400" />
            Talk to AI Tutor
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Stats and Recommendations */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Level Progress Card */}
          <div className="p-6 rounded-2xl glass-panel border border-white/5 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Level Progress</span>
              <span className="text-sm font-bold text-slate-200">{currentXpInLevel} / {xpNeededForLevel} XP</span>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center font-black text-white text-lg">
                {user.level}
              </div>
              <div className="flex-1">
                <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 1 }}
                    className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full"
                  />
                </div>
                <p className="text-xs text-slate-400 mt-1.5">Earn {xpNeededForLevel - currentXpInLevel} more XP to reach Level {user.level + 1}</p>
              </div>
            </div>
          </div>

          {/* AI Tutor Insights & Recommendations */}
          <div className="p-6 rounded-2xl glass-panel border border-white/5 space-y-4">
            <div className="flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-cyan-400" />
              <h2 className="text-lg font-bold text-white">AI Personalized Path Suggestions</h2>
            </div>
            <div className="space-y-3">
              {progressData?.recommendations?.map((rec: string, idx: number) => (
                <div key={idx} className="p-4 rounded-xl bg-cyan-900/10 border border-cyan-500/20 text-cyan-200 text-sm flex gap-3">
                  <span className="text-lg">✨</span>
                  <p>{rec}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Main Course Modules List */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white">Course Modules</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {courses.map((course) => (
                <Link
                  key={course.id}
                  href={course.href}
                  className="p-5 rounded-2xl glass-card border border-white/5 bg-gradient-to-br from-white/[0.01] to-white/[0.04] flex flex-col justify-between h-44 group"
                >
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{course.count}</span>
                    <h3 className="text-md font-bold text-white group-hover:text-cyan-300 transition-colors">{course.title}</h3>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-semibold px-2.5 py-1 rounded-md bg-white/5 text-slate-400">
                      Explore
                    </div>
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-tr ${course.gradient} flex items-center justify-center text-white`}>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Strength and Weakness Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl glass-panel border border-white/5 space-y-4">
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle className="w-5 h-5" />
                <h3 className="text-md font-bold text-white">Strong Concepts</h3>
              </div>
              <div className="space-y-2">
                {progressData?.strong_areas?.map((area: string, idx: number) => (
                  <div key={idx} className="text-sm font-semibold text-slate-300 bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-xl">
                    {area}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl glass-panel border border-white/5 space-y-4">
              <div className="flex items-center gap-2 text-pink-400">
                <HelpCircle className="w-5 h-5" />
                <h3 className="text-md font-bold text-white">Areas to Review</h3>
              </div>
              <div className="space-y-2">
                {progressData?.weak_areas?.map((area: string, idx: number) => (
                  <div key={idx} className="text-sm font-semibold text-slate-300 bg-pink-500/10 border border-pink-500/20 px-3 py-2 rounded-xl">
                    {area}
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* Right Side: Streaks, Achievements & Leaderboard */}
        <div className="space-y-8">
          
          {/* Streak Indicator Widget */}
          <div className="bg-gradient-to-br from-orange-500/20 to-pink-500/20 border border-orange-500/30 p-6 rounded-2xl text-center space-y-2 relative overflow-hidden">
            <div className="absolute top-[-30px] left-[-30px] w-24 h-24 bg-orange-500/10 rounded-full blur-xl pointer-events-none" />
            <Flame className="w-10 h-10 text-orange-500 fill-orange-500/10 mx-auto animate-bounce" />
            <h3 className="text-2xl font-black text-white">{user.streak} Day Streak!</h3>
            <p className="text-xs text-orange-200">Keep exploring modules daily to preserve your streak multiplier!</p>
          </div>

          {/* Leaderboard Rankings */}
          <div className="p-6 rounded-2xl glass-panel border border-white/5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-yellow-400" />
                <h2 className="text-md font-bold text-white">Leaderboard</h2>
              </div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Top 10 Global</span>
            </div>
            
            <div className="space-y-3">
              {leaderboard.map((student, idx) => {
                const isMe = student.full_name === user.full_name;
                return (
                  <div 
                    key={idx}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                      isMe 
                        ? "bg-cyan-500/10 border-cyan-500/30" 
                        : "bg-white/5 border-white/5"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-black w-5 text-center ${
                        idx === 0 ? "text-yellow-400" : idx === 1 ? "text-slate-300" : idx === 2 ? "text-amber-600" : "text-slate-500"
                      }`}>
                        #{idx + 1}
                      </span>
                      <div>
                        <div className="text-xs font-bold text-white">{student.full_name}</div>
                        <div className="text-[10px] text-slate-400">Lvl {student.level}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-yellow-400" />
                      <span className="text-xs font-bold text-slate-200">{student.xp} XP</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Badges / Unlocked Achievements */}
          <div className="p-6 rounded-2xl glass-panel border border-white/5 space-y-4">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-purple-400" />
              <h2 className="text-md font-bold text-white">Unlocked Badges</h2>
            </div>
            {progressData?.achievements?.length > 0 ? (
              <div className="grid grid-cols-4 gap-3">
                {progressData.achievements.map((ach: any) => (
                  <div key={ach.id} className="group relative flex flex-col items-center">
                    <img 
                      src={ach.badge_url} 
                      alt={ach.title}
                      className="w-10 h-10 rounded-full border border-purple-500/40 p-0.5 group-hover:scale-110 transition-all duration-300 shadow-md shadow-purple-500/20 cursor-pointer"
                    />
                    <div className="absolute bottom-12 hidden group-hover:block w-36 p-2 rounded-lg bg-black/90 border border-white/10 text-[10px] text-slate-300 text-center z-10">
                      <div className="font-bold text-white">{ach.title}</div>
                      <div>{ach.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-slate-500 font-semibold italic text-center py-4">
                No badges earned yet. Complete biology/physics quizzes to unlock!
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
