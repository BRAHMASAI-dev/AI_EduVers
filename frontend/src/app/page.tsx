"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { 
  Zap, Atom, BrainCircuit, Activity, 
  Sparkles, Compass, Shield, ArrowRight
} from "lucide-react";

export default function LandingPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } }
  };

  const modules = [
    {
      title: "Biology 3D Cell Explorer",
      desc: "Dive inside a living eukaryotic cell. Click organelles (mitochondria, nucleus, ribosomes) to inspect atomic structures, facts, and unlock achievement badges.",
      color: "from-emerald-500/20 to-teal-500/20 border-emerald-500/30",
      textColor: "text-emerald-400",
      icon: Compass
    },
    {
      title: "Physics Simulation Lab",
      desc: "Slide mass, push forces, adjust friction, and review real-time Newton's Vector calculations. View animated paths and velocity graphs instantly.",
      color: "from-cyan-500/20 to-blue-500/20 border-cyan-500/30",
      textColor: "text-cyan-400",
      icon: Atom
    },
    {
      title: "Data Structures visualizer",
      desc: "Manipulate node memory states. Run visual insertions, deletions, and traversal flows for stacks, queues, linked lists, and binary search trees.",
      color: "from-purple-500/20 to-pink-500/20 border-purple-500/30",
      textColor: "text-purple-400",
      icon: BrainCircuit
    }
  ];

  return (
    <div className="relative w-full overflow-hidden">
      {/* Background Neon Glows */}
      <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-40 right-1/4 w-[400px] h-[400px] bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none" />
      
      {/* Grid Overlay */}
      <div className="absolute inset-0 grid-bg opacity-[0.15] pointer-events-none" />

      {/* Hero Section */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="text-center relative z-10 max-w-4xl mx-auto flex flex-col items-center justify-center pt-8 pb-16"
      >
        <motion.div 
          variants={itemVariants}
          className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-6 text-sm font-semibold text-cyan-300"
        >
          <Sparkles className="w-4 h-4" />
          The Future of EdTech is Immersive
        </motion.div>

        <motion.h1 
          variants={itemVariants}
          className="text-5xl md:text-7xl font-extrabold tracking-tight text-white mb-6 leading-tight"
        >
          Master Science & Tech in{" "}
          <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-500 bg-clip-text text-transparent glow-text-purple">
            3D Realms
          </span>
        </motion.h1>

        <motion.p 
          variants={itemVariants}
          className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl leading-relaxed"
        >
          Explore interactive biological cells, customize classical physics physics vectors, animate data-structure nodes, and learn from an AI voice-guided tutor.
        </motion.p>

        <motion.div 
          variants={itemVariants}
          className="flex flex-col sm:flex-row items-center gap-4"
        >
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center gap-2 group"
          >
            Start Learning Free
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white font-bold border border-white/10 hover:border-white/20 transition-all duration-300 flex items-center justify-center"
          >
            Sandbox Preview
          </Link>
        </motion.div>
      </motion.div>

      {/* Highlights / Features Grid */}
      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 relative z-10"
      >
        {modules.map((mod, idx) => {
          const Icon = mod.icon;
          return (
            <div 
              key={idx}
              className={`p-6 rounded-2xl glass-card border bg-gradient-to-b ${mod.color} flex flex-col justify-between`}
            >
              <div>
                <div className={`w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 ${mod.textColor}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{mod.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">{mod.desc}</p>
              </div>
              <Link 
                href="/login" 
                className={`text-sm font-semibold flex items-center gap-1.5 hover:underline ${mod.textColor}`}
              >
                Inspect Module <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          );
        })}
      </motion.div>

      {/* Gamification / Stats Panel */}
      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="mt-20 p-8 rounded-2xl glass-panel border border-white/5 text-center max-w-4xl mx-auto relative z-10"
      >
        <h3 className="text-2xl font-bold text-white mb-8">Gamified Educational Success</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <div className="text-3xl font-extrabold text-cyan-400">98%</div>
            <div className="text-xs text-slate-500 font-bold uppercase mt-1">Quiz Accuracy</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-purple-400">3D Interactive</div>
            <div className="text-xs text-slate-500 font-bold uppercase mt-1">Cells & Engines</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-pink-400">Streak Hooks</div>
            <div className="text-xs text-slate-500 font-bold uppercase mt-1">XP Progression</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-yellow-400">Gemini 1.5</div>
            <div className="text-xs text-slate-500 font-bold uppercase mt-1">Voice AI Tutor</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
