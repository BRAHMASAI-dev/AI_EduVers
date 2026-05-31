"use client";

import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/services/api";
import { 
  BrainCircuit, Send, Mic, MicOff, Volume2, 
  VolumeX, ArrowLeft, RefreshCw, Compass
} from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  visual?: string; // Contains SVG diagram string if available
  summary?: string;
  timestamp: Date;
}

export default function AITutorChat() {
  const { user } = useAuth();
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      sender: "ai",
      text: "Hello! I am your interactive AI Tutor. Ask me any question, adjust my mode, or hold the mic to ask via voice. What would you like to explore?",
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [learningMode, setLearningMode] = useState<string>("intermediate");
  const [voiceActive, setVoiceActive] = useState<boolean>(true); // Audio playback enabled
  const [loading, setLoading] = useState(false);

  // Audio Recording States
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    if (!textToSend) setInputText("");
    
    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: "user",
      text: text,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const response = await api.ai.explain(text, learningMode);
      
      const aiMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: "ai",
        text: response.text,
        visual: response.visual,
        summary: response.summary,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMsg]);

      // If voice answers are enabled, play TTS
      if (voiceActive) {
        if (audioElement) audioElement.pause();
        const url = api.ai.getTTSUrl(response.summary || response.text);
        const newAudio = new Audio(url);
        newAudio.play();
        setAudioElement(newAudio);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          sender: "ai",
          text: "I encountered a minor data connection drop, but I'm here. Could you repeat the educational topic?",
          timestamp: new Date()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Web Audio Recording Methods
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        setIsRecording(false);
        setLoading(true);
        try {
          // Send to speech to text API
          const response = await api.ai.uploadSpeech(audioBlob);
          if (response.text) {
            handleSend(response.text);
          }
        } catch (err) {
          console.error("STT Error:", err);
        } finally {
          setLoading(false);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      alert("Microphone capture failed. Enable access permissions in settings.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      // Stop all tracks on the stream to release mic lock
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <div className="flex items-center gap-4">
          {/* Mode Selector */}
          <div className="flex bg-white/5 rounded-lg p-0.5 border border-white/5">
            {["beginner", "intermediate", "advanced"].map((m) => (
              <button
                key={m}
                onClick={() => setLearningMode(m)}
                className={`text-[9px] uppercase tracking-wider font-extrabold px-3 py-1.5 rounded transition-all ${
                  learningMode === m 
                    ? "bg-purple-500/20 text-purple-300 border border-purple-500/20"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <button
            onClick={() => setVoiceActive(!voiceActive)}
            className={`p-2 rounded-xl border transition-all ${
              voiceActive 
                ? "bg-cyan-500/10 text-cyan-300 border-cyan-500/30"
                : "bg-white/5 text-slate-500 border-white/5"
            }`}
            title="Toggle Voice Tutor Feedbacks"
          >
            {voiceActive ? <Volume2 className="w-4.5 h-4.5" /> : <VolumeX className="w-4.5 h-4.5" />}
          </button>
        </div>
      </div>

      {/* Main chat window container */}
      <div className="rounded-3xl glass-panel border border-white/5 flex flex-col h-[65vh] relative overflow-hidden bg-quantum-deep">
        
        {/* Messages list */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
          {messages.map((msg) => {
            const isAI = msg.sender === "ai";
            return (
              <div 
                key={msg.id}
                className={`flex gap-3 max-w-[80%] ${
                  isAI ? "mr-auto" : "ml-auto flex-row-reverse"
                }`}
              >
                {/* Avatar Icon */}
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  isAI ? "bg-purple-600 text-white" : "bg-cyan-600 text-white"
                }`}>
                  {isAI ? <BrainCircuit className="w-4.5 h-4.5" /> : <Compass className="w-4.5 h-4.5" />}
                </div>

                <div className="space-y-3">
                  <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                    isAI 
                      ? "bg-white/[0.03] border border-white/5 text-slate-200" 
                      : "bg-gradient-to-tr from-cyan-600 to-cyan-500 text-white shadow shadow-cyan-500/10"
                  }`}>
                    <p className="whitespace-pre-line">{msg.text}</p>
                  </div>
                  
                  {/* Inline visual diagrams if generated */}
                  {isAI && msg.visual && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="p-3 rounded-2xl bg-black/40 border border-white/5 w-[320px] max-w-full overflow-hidden"
                      dangerouslySetInnerHTML={{ __html: msg.visual }}
                    />
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3 mr-auto items-center">
              <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center">
                <BrainCircuit className="w-4.5 h-4.5" />
              </div>
              <div className="flex gap-1 bg-white/[0.03] p-3.5 rounded-xl border border-white/5">
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" />
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Floating Voice Indicator Wave */}
        {isRecording && (
          <div className="absolute inset-0 bg-purple-950/80 backdrop-blur flex flex-col items-center justify-center gap-4 z-20">
            <div className="flex gap-1">
              <div className="w-1.5 h-8 bg-cyan-400 rounded-full animate-pulse-glow" />
              <div className="w-1.5 h-14 bg-purple-400 rounded-full animate-pulse-glow [animation-delay:0.1s]" />
              <div className="w-1.5 h-10 bg-pink-400 rounded-full animate-pulse-glow [animation-delay:0.2s]" />
              <div className="w-1.5 h-16 bg-cyan-400 rounded-full animate-pulse-glow [animation-delay:0.3s]" />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-slate-300">Listening to Speech...</span>
            <button
              onClick={stopRecording}
              className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-xl"
            >
              Stop Recording
            </button>
          </div>
        )}

        {/* Input box */}
        <div className="p-4 border-t border-white/5 bg-white/[0.01] flex items-center gap-3">
          {/* Audio Recorder Button */}
          <button
            onMouseDown={startRecording}
            onMouseUp={stopRecording}
            onTouchStart={startRecording}
            onTouchEnd={stopRecording}
            className={`p-3 rounded-xl border flex-shrink-0 transition-all ${
              isRecording 
                ? "bg-red-600 border-red-500 text-white animate-ping"
                : "bg-white/5 hover:bg-white/10 text-slate-300 border-white/10"
            }`}
            title="Hold mic to record voice"
          >
            <Mic className="w-5 h-5" />
          </button>

          <input
            type="text"
            placeholder="Ask AI Tutor about mitosis, arrays, velocity..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleSend(); }}
            className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500"
          />

          <button
            onClick={() => handleSend()}
            disabled={!inputText.trim()}
            className="p-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl disabled:opacity-40 transition-all"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>

      </div>
    </div>
  );
}
