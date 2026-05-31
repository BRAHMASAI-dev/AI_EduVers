"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BrainCircuit, ArrowLeft, ArrowRight, Play, 
  Trash2, Search, PlusCircle, Database
} from "lucide-react";
import Link from "next/link";

interface NodeItem {
  id: string;
  value: number;
}

export default function DataStructuresVisualizer() {
  const { gainXP } = useAuth();
  
  const [selectedDS, setSelectedDS] = useState<string>("array"); // array, stack, queue, list, tree
  const [nodes, setNodes] = useState<NodeItem[]>([
    { id: "1", value: 15 },
    { id: "2", value: 32 },
    { id: "3", value: 45 }
  ]);
  const [inputValue, setInputValue] = useState<string>("");
  const [searchTarget, setSearchTarget] = useState<number | null>(null);
  const [highlightedNodeId, setHighlightedNodeId] = useState<string | null>(null);
  
  // AI Explanations
  const [aiExplanation, setAiExplanation] = useState<string>(
    "Choose an action to inspect memory structures and operational steps."
  );
  const [loadingAI, setLoadingAI] = useState<boolean>(false);

  // Big O Complexity table values
  const complexities: Record<string, { search: string; insert: string; delete: string; space: string }> = {
    array: { search: "O(n)", insert: "O(n) (shifting needed)", delete: "O(n)", space: "O(n)" },
    stack: { search: "O(n)", insert: "O(1) (Push)", delete: "O(1) (Pop)", space: "O(n)" },
    queue: { search: "O(n)", insert: "O(1) (Enqueue)", delete: "O(1) (Dequeue)", space: "O(n)" },
    list: { search: "O(n)", insert: "O(1) (at head)", delete: "O(1) (if node known)", space: "O(n)" },
    tree: { search: "O(log n) (avg)", insert: "O(log n)", delete: "O(log n)", space: "O(n)" }
  };

  const currentComplexity = complexities[selectedDS];

  const handleAIExplain = async (operationText: string) => {
    setLoadingAI(true);
    try {
      const response = await api.ai.explain(operationText, "intermediate");
      setAiExplanation(response.text);
    } catch (err) {
      setAiExplanation("AI explanation failed to load.");
    } finally {
      setLoadingAI(false);
    }
  };

  const handleInsert = async () => {
    const val = parseInt(inputValue);
    if (isNaN(val)) return;

    const newId = Math.random().toString(36).substring(2, 9);
    const newNode = { id: newId, value: val };

    let nextNodes = [...nodes];
    let explText = "";

    if (selectedDS === "array") {
      nextNodes.push(newNode);
      explText = `Explain what happens when we insert node value ${val} at index ${nextNodes.length - 1} inside an Array. Include details about contiguous memory allocations.`;
    } else if (selectedDS === "stack") {
      // Push to top (index 0)
      nextNodes = [newNode, ...nextNodes];
      explText = `Explain Stack Push operation for value ${val}. Highlight LIFO (Last In First Out) mechanics.`;
    } else if (selectedDS === "queue") {
      // Enqueue to back
      nextNodes.push(newNode);
      explText = `Explain Queue Enqueue operation for value ${val} at the tail. Highlight FIFO (First In First Out).`;
    } else if (selectedDS === "list") {
      nextNodes.push(newNode);
      explText = `Explain Linked List Node Insertion for value ${val}. Highlight pointer routing.`;
    } else if (selectedDS === "tree") {
      nextNodes.push(newNode);
      explText = `Explain Binary Search Tree Insertion for node value ${val}. Highlight comparing values recursively.`;
    }

    setNodes(nextNodes);
    setInputValue("");
    gainXP(15);
    await handleAIExplain(explText);
  };

  const handleDelete = async () => {
    if (nodes.length === 0) return;
    
    let nextNodes = [...nodes];
    let deletedVal = 0;
    let explText = "";

    if (selectedDS === "array") {
      const popped = nextNodes.pop();
      deletedVal = popped?.value || 0;
      explText = `Explain deleting index ${nextNodes.length} inside an Array, and how remaining items shift index space.`;
    } else if (selectedDS === "stack") {
      // Pop from top (first item)
      const popped = nextNodes.shift();
      deletedVal = popped?.value || 0;
      explText = `Explain Stack Pop operation. The top node containing ${deletedVal} was popped. Highlight LIFO.`;
    } else if (selectedDS === "queue") {
      // Dequeue from front (first item)
      const popped = nextNodes.shift();
      deletedVal = popped?.value || 0;
      explText = `Explain Queue Dequeue operation. The head node containing ${deletedVal} was removed. Highlight FIFO.`;
    } else if (selectedDS === "list" || selectedDS === "tree") {
      const popped = nextNodes.pop();
      deletedVal = popped?.value || 0;
      explText = `Explain deleting node value ${deletedVal} in a ${selectedDS}. Mention pointer updates.`;
    }

    setNodes(nextNodes);
    gainXP(10);
    await handleAIExplain(explText);
  };

  const handleSearch = async () => {
    const val = parseInt(inputValue);
    if (isNaN(val)) return;

    setSearchTarget(val);
    let foundNode = nodes.find(n => n.value === val);
    
    if (foundNode) {
      setHighlightedNodeId(foundNode.id);
      await handleAIExplain(`Explain how we search for value ${val} in a ${selectedDS} structure, and discuss target lookup time.`);
      gainXP(20);
    } else {
      setHighlightedNodeId(null);
      await handleAIExplain(`Explain a search failure for value ${val} in a ${selectedDS} structure.`);
    }
    
    // Clear highlight after 3 seconds
    setTimeout(() => {
      setHighlightedNodeId(null);
      setSearchTarget(null);
    }, 3000);
  };

  const handleDSChange = (ds: string) => {
    setSelectedDS(ds);
    setNodes([
      { id: "1", value: 15 },
      { id: "2", value: 32 },
      { id: "3", value: 45 }
    ]);
    setAiExplanation(`Switched layout to ${ds.toUpperCase()}. Insert or delete nodes to inspect visual memory states.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-purple-400" />
          <span className="text-sm font-bold text-slate-300">Data Structures Visualizer</span>
        </div>
      </div>

      {/* Structure selectors */}
      <div className="flex flex-wrap gap-2 bg-white/5 p-1 rounded-2xl border border-white/5">
        {["array", "stack", "queue", "list", "tree"].map((ds) => (
          <button
            key={ds}
            onClick={() => handleDSChange(ds)}
            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
              selectedDS === ds 
                ? "bg-purple-500/20 text-purple-300 border border-purple-500/30 shadow-md"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {ds}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Node animation screen - 2 Columns */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-8 rounded-3xl glass-panel border border-white/5 min-h-[300px] flex items-center justify-center relative overflow-hidden bg-quantum-deep">
            {/* HUD */}
            <div className="absolute top-4 left-4 text-xs font-bold text-slate-400 flex items-center gap-1.5 uppercase">
              <PlusCircle className="w-3.5 h-3.5 text-purple-400" />
              Interactive Memory Layout
            </div>

            <div className={`flex gap-6 items-center flex-wrap justify-center ${selectedDS === "stack" ? "flex-col" : ""}`}>
              <AnimatePresence mode="popLayout">
                {nodes.map((node, index) => {
                  const isHighlighted = highlightedNodeId === node.id;
                  
                  return (
                    <React.Fragment key={node.id}>
                      <motion.div
                        layout
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ 
                          scale: 1, 
                          opacity: 1,
                          borderColor: isHighlighted ? "#06b6d4" : "#8b5cf6",
                          boxShadow: isHighlighted ? "0 0 20px rgba(6, 182, 212, 0.4)" : "none"
                        }}
                        exit={{ scale: 0.6, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center font-bold text-sm bg-quantum-panel relative`}
                      >
                        <span className="text-white">{node.value}</span>
                        {/* Index Label */}
                        <span className="absolute -bottom-5 text-[9px] text-slate-500 font-bold uppercase">
                          {selectedDS === "array" ? `idx ${index}` : selectedDS === "stack" && index === 0 ? "Top" : selectedDS === "queue" && index === 0 ? "Front" : selectedDS === "queue" && index === nodes.length - 1 ? "Tail" : ""}
                        </span>
                      </motion.div>
                      
                      {/* Arrow Connector for Link List */}
                      {selectedDS === "list" && index < nodes.length - 1 && (
                        <motion.div layout className="text-purple-400 flex items-center">
                          <ArrowRight className="w-5 h-5" />
                        </motion.div>
                      )}
                    </React.Fragment>
                  );
                })}
              </AnimatePresence>

              {nodes.length === 0 && (
                <div className="text-slate-500 font-semibold italic text-sm py-12">
                  Memory Empty. Insert a node to begin allocation.
                </div>
              )}
            </div>
          </div>

          {/* Action controllers */}
          <div className="p-6 rounded-2xl glass-panel border border-white/5 flex flex-wrap gap-4 items-center justify-between">
            <div className="flex items-center gap-3">
              <input
                type="number"
                placeholder="Value"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="w-24 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500"
              />
              <button
                onClick={handleInsert}
                className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <PlusCircle className="w-4 h-4" /> Insert
              </button>
              <button
                onClick={handleSearch}
                className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <Search className="w-4 h-4" /> Search
              </button>
            </div>
            
            <button
              onClick={handleDelete}
              className="px-4 py-2.5 bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/20 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" />
              {selectedDS === "stack" ? "Pop" : selectedDS === "queue" ? "Dequeue" : "Delete"}
            </button>
          </div>
        </div>

        {/* Complexity stats and AI Explainers */}
        <div className="space-y-6">
          {/* Big O table */}
          <div className="p-6 rounded-2xl glass-panel border border-white/5 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Big O Complexity</h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-slate-400">Search:</span>
                <span className="text-cyan-400 font-bold">{currentComplexity.search}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-slate-400">Insertion:</span>
                <span className="text-purple-400 font-bold">{currentComplexity.insert}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-slate-400">Deletion:</span>
                <span className="text-pink-400 font-bold">{currentComplexity.delete}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-400">Space Complexity:</span>
                <span className="text-slate-200 font-bold">{currentComplexity.space}</span>
              </div>
            </div>
          </div>

          {/* AI explainer */}
          <div className="p-6 rounded-2xl glass-panel border border-white/5 bg-quantum-deep flex-1 space-y-4">
            <div className="flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-purple-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-widest">AI Heap Debugger</h3>
            </div>

            {loadingAI ? (
              <div className="space-y-2.5 py-4">
                <div className="h-4 bg-white/5 rounded-full animate-pulse w-full" />
                <div className="h-4 bg-white/5 rounded-full animate-pulse w-[95%]" />
                <div className="h-4 bg-white/5 rounded-full animate-pulse w-[80%]" />
              </div>
            ) : (
              <div className="text-slate-300 text-xs leading-relaxed whitespace-pre-line max-h-[22vh] overflow-y-auto pr-1">
                {aiExplanation}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
