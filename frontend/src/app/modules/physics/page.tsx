"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/services/api";
import { 
  Atom, Zap, Play, RotateCcw, HelpCircle, 
  ArrowLeft, BrainCircuit, Activity, BarChart2
} from "lucide-react";
import Link from "next/link";

export default function PhysicsSimulationLab() {
  const { gainXP } = useAuth();
  
  // Simulation Controls
  const [mass, setMass] = useState<number>(20); // in kg
  const [appliedForce, setAppliedForce] = useState<number>(100); // in N
  const [frictionCoeff, setFrictionCoeff] = useState<number>(0.2); // coefficient mu
  
  // Real-time calculated properties
  const g = 9.81; // m/s^2 gravity
  const normalForce = mass * g;
  const maxStaticFriction = frictionCoeff * normalForce;
  
  const netForce = Math.max(0, appliedForce - maxStaticFriction);
  const acceleration = appliedForce > maxStaticFriction ? netForce / mass : 0;

  // Animation values
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [position, setPosition] = useState<number>(50); // block left position in px
  const [velocity, setVelocity] = useState<number>(0);
  const [time, setTime] = useState<number>(0);
  const [trail, setTrail] = useState<number[]>([]);
  const [velocityHistory, setVelocityHistory] = useState<number[]>([]);

  // AI explanation state
  const [aiText, setAiText] = useState<string>("");
  const [loadingAI, setLoadingAI] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const graphCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);

  // Trigger AI text description when parameters change
  useEffect(() => {
    async function fetchPhysicsExplanation() {
      setLoadingAI(true);
      try {
        const prompt = `Explain why an object of mass ${mass}kg moves under applied force ${appliedForce}N and friction coefficient ${frictionCoeff}. The calculated gravity normal force is ${normalForce.toFixed(1)}N, max static friction is ${maxStaticFriction.toFixed(1)}N, net force is ${netForce.toFixed(1)}N, and acceleration is ${acceleration.toFixed(2)}m/s^2. Provide mathematical steps.`;
        const response = await api.ai.explain(prompt, "intermediate");
        setAiText(response.text);
      } catch (err) {
        setAiText("Failed to load AI description.");
      } finally {
        setLoadingAI(false);
      }
    }
    fetchPhysicsExplanation();
  }, [mass, appliedForce, frictionCoeff]);

  // Main physics loop
  useEffect(() => {
    if (isPlaying) {
      const step = () => {
        setTime(prev => prev + 0.016); // ~60fps
        
        setVelocity(prev => {
          const nextVal = prev + acceleration * 0.016;
          setVelocityHistory(h => [...h.slice(-100), nextVal]);
          return nextVal;
        });

        setPosition(prev => {
          const nextVal = prev + velocity * 1.5;
          setTrail(t => [...t.slice(-15), nextVal]);
          // Boundary collision check
          if (nextVal > 480) {
            setIsPlaying(false);
            gainXP(15);
            return 480;
          }
          return nextVal;
        });
        
        animationRef.current = requestAnimationFrame(step);
      };
      animationRef.current = requestAnimationFrame(step);
    } else {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    }

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying, acceleration, velocity]);

  // Drawing simulation scene
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Floor base
    ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(20, 180);
    ctx.lineTo(580, 180);
    ctx.stroke();

    // Draw Motion Trails
    trail.forEach((tPos, index) => {
      ctx.fillStyle = `rgba(6, 182, 212, ${index / 30})`;
      ctx.fillRect(tPos, 100, 60, 60);
    });

    // Draw mass box
    ctx.fillStyle = "#1e1b4b";
    ctx.strokeStyle = "#8b5cf6";
    ctx.lineWidth = 3;
    ctx.fillRect(position, 100, 60, 60);
    ctx.strokeRect(position, 100, 60, 60);

    // Label inside mass box
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${mass} kg`, position + 30, 135);

    // Vector Forces drawing (arrows centered around the block)
    const centerX = position + 30;
    const centerY = 130;

    // Applied Force (Right) - Cyan
    if (appliedForce > 0) {
      const forceLength = Math.min(100, appliedForce * 0.5);
      drawVector(ctx, centerX, centerY, centerX + forceLength, centerY, "#06b6d4", "Push");
    }

    // Friction Force (Left) - Pink
    if (maxStaticFriction > 0) {
      const fricLength = Math.min(100, maxStaticFriction * 0.5);
      drawVector(ctx, centerX, centerY, centerX - fricLength, centerY, "#ec4899", "Friction");
    }

    // Normal Force (Up) - Purple
    drawVector(ctx, centerX, centerY, centerX, centerY - 50, "#8b5cf6", "Normal");

    // Gravity Force (Down) - Gray
    drawVector(ctx, centerX, centerY, centerX, centerY + 50, "#94a3b8", "Gravity");

  }, [position, mass, appliedForce, frictionCoeff, trail]);

  // Drawing dynamic VT graph
  useEffect(() => {
    const canvas = graphCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw Axis
    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(30, 10);
    ctx.lineTo(30, 110);
    ctx.lineTo(280, 110);
    ctx.stroke();

    // Plot velocity path
    ctx.strokeStyle = "#06b6d4";
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (velocityHistory.length > 0) {
      velocityHistory.forEach((v, index) => {
        const x = 30 + (index / 100) * 240;
        const y = 110 - Math.min(90, v * 3);
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // Labels
    ctx.fillStyle = "#94a3b8";
    ctx.font = "9px sans-serif";
    ctx.fillText("Vel", 8, 20);
    ctx.fillText("Time", 250, 122);
  }, [velocityHistory]);

  const drawVector = (ctx: CanvasRenderingContext2D, fromx: number, fromy: number, tox: number, toy: number, color: string, label: string) => {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.5;
    
    // Line
    ctx.beginPath();
    ctx.moveTo(fromx, fromy);
    ctx.lineTo(tox, toy);
    ctx.stroke();
    
    // Arrowhead
    const angle = Math.atan2(toy - fromy, tox - fromx);
    ctx.beginPath();
    ctx.moveTo(tox, toy);
    ctx.lineTo(tox - 8 * Math.cos(angle - Math.PI / 6), toy - 8 * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(tox - 8 * Math.cos(angle + Math.PI / 6), toy - 8 * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();

    // Label
    ctx.font = "9px sans-serif";
    ctx.fillText(label, tox, toy - 8);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setPosition(50);
    setVelocity(0);
    setTime(0);
    setTrail([]);
    setVelocityHistory([]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <div className="flex items-center gap-2">
          <Atom className="w-5 h-5 text-cyan-400" />
          <span className="text-sm font-bold text-slate-300">Newton's Laws Lab</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Sliders and Configuration controls */}
        <div className="p-6 rounded-2xl glass-panel border border-white/5 space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            Simulation Parameters
          </h2>

          {/* Mass */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-400">
              <span>Object Mass (m)</span>
              <span className="text-cyan-300">{mass} kg</span>
            </div>
            <input 
              type="range" 
              min="5" 
              max="50" 
              value={mass}
              onChange={(e) => { setMass(Number(e.target.value)); handleReset(); }}
              className="w-full accent-cyan-500"
            />
          </div>

          {/* Applied Push Force */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-400">
              <span>Applied Force (F)</span>
              <span className="text-purple-300">{appliedForce} N</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="200" 
              value={appliedForce}
              onChange={(e) => { setAppliedForce(Number(e.target.value)); handleReset(); }}
              className="w-full accent-purple-500"
            />
          </div>

          {/* Friction Coefficient */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-400">
              <span>Friction Coeff (&mu;)</span>
              <span className="text-pink-300">{frictionCoeff.toFixed(2)}</span>
            </div>
            <input 
              type="range" 
              min="0.0" 
              max="0.80" 
              step="0.05"
              value={frictionCoeff}
              onChange={(e) => { setFrictionCoeff(Number(e.target.value)); handleReset(); }}
              className="w-full accent-pink-500"
            />
          </div>

          {/* Readout calculations */}
          <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400 font-semibold">Normal Force:</span>
              <span className="text-slate-200 font-bold">{normalForce.toFixed(1)} N</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-semibold">Static Friction Limit:</span>
              <span className="text-pink-400 font-bold">{maxStaticFriction.toFixed(1)} N</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-semibold">Net Applied Force:</span>
              <span className="text-cyan-400 font-bold">{netForce.toFixed(1)} N</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-semibold">Acceleration:</span>
              <span className="text-yellow-400 font-bold">{acceleration.toFixed(2)} m/s<sup>2</sup></span>
            </div>
          </div>

          {/* Start controls */}
          <div className="flex gap-4">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-bold transition-all text-sm flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4" />
              {isPlaying ? "Pause" : "Apply Force"}
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-all text-sm"
              title="Reset Object"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Animation view - 2 Columns */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Main simulation screen */}
          <div className="p-6 rounded-2xl glass-panel border border-white/5 relative overflow-hidden bg-quantum-deep">
            <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold text-slate-300">Live Mechanics Canvas</span>
            </div>
            <canvas 
              ref={canvasRef} 
              width={600} 
              height={200}
              className="w-full h-[250px] bg-black/20 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Velocity graph screen */}
            <div className="p-6 rounded-2xl glass-panel border border-white/5 bg-quantum-deep md:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <BarChart2 className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold text-slate-300">Velocity-Time Graph</span>
              </div>
              <canvas 
                ref={graphCanvasRef} 
                width={300} 
                height={130}
                className="w-full h-[100px] bg-black/10 rounded-lg"
              />
              <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase mt-2">
                <span>Speed: {velocity.toFixed(1)} m/s</span>
                <span>Time: {time.toFixed(1)}s</span>
              </div>
            </div>

            {/* AI Mechanics explanations */}
            <div className="p-6 rounded-2xl glass-panel border border-white/5 bg-quantum-deep md:col-span-2 space-y-3">
              <div className="flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-purple-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-widest">AI Forces Breakdown</h3>
              </div>
              
              {loadingAI ? (
                <div className="space-y-2">
                  <div className="h-3.5 bg-white/5 rounded-full animate-pulse w-full" />
                  <div className="h-3.5 bg-white/5 rounded-full animate-pulse w-[95%]" />
                  <div className="h-3.5 bg-white/5 rounded-full animate-pulse w-[70%]" />
                </div>
              ) : (
                <div className="text-slate-300 text-xs leading-relaxed max-h-[14vh] overflow-y-auto pr-1 select-none">
                  {appliedForce <= maxStaticFriction ? (
                    <p className="text-pink-300 font-bold bg-pink-500/5 p-3 rounded-lg border border-pink-500/20">
                      Static Friction Lock! Applied Force ({appliedForce}N) does not exceed the static friction threshold of {maxStaticFriction.toFixed(1)}N. The block remains stationary.
                    </p>
                  ) : (
                    <p className="whitespace-pre-line">{aiText}</p>
                  )}
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
