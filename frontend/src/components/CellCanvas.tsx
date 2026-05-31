"use client";

import React, { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars, Html } from "@react-three/drei";
import * as THREE from "three";

interface CellCanvasProps {
  onSelectOrganelle: (name: string) => void;
  targetOrganelle: string | null;
  activeOrganelle: string | null;
}

// Inner Component to animate rotating elements
function CellGroup({ onSelectOrganelle, hoveredOrganelle, setHoveredOrganelle, targetOrganelle, activeOrganelle }: any) {
  const groupRef = useRef<THREE.Group>(null);

  // Slow continuous rotation
  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.1;
    }
  });

  const organelles = [
    { name: "Nucleus", pos: [0, 0, 0], scale: [1, 1, 1], color: "#a855f7", emissive: "#7e22ce" },
    { name: "Mitochondria", pos: [1.6, 0.4, 0.8], scale: [0.6, 0.35, 0.35], color: "#f97316", emissive: "#ea580c" },
    { name: "Mitochondria", pos: [-1.4, -0.6, -1.2], scale: [0.6, 0.35, 0.35], color: "#f97316", emissive: "#ea580c" },
    { name: "Golgi Apparatus", pos: [0, -1.2, 0.6], scale: [0.9, 0.2, 0.5], color: "#ec4899", emissive: "#db2777" },
    { name: "Lysosome", pos: [-1.2, 1.2, 0.5], scale: [0.25, 0.25, 0.25], color: "#ef4444", emissive: "#b91c1c" },
    { name: "Lysosome", pos: [0.8, -1.0, -1.4], scale: [0.25, 0.25, 0.25], color: "#ef4444", emissive: "#b91c1c" },
    { name: "Endoplasmic Reticulum", pos: [-0.6, -0.4, 0.8], scale: [1.2, 0.8, 0.3], color: "#06b6d4", emissive: "#0891b2" },
    { name: "Ribosome", pos: [0.6, 0.8, 1.2], scale: [0.1, 0.1, 0.1], color: "#eab308", emissive: "#ca8a04" },
    { name: "Ribosome", pos: [-0.4, 0.9, -1.0], scale: [0.1, 0.1, 0.1], color: "#eab308", emissive: "#ca8a04" },
    { name: "Ribosome", pos: [1.0, 1.0, -0.6], scale: [0.1, 0.1, 0.1], color: "#eab308", emissive: "#ca8a04" }
  ];

  return (
    <group ref={groupRef}>
      {/* Outer Cell Membrane - Semi-Translucent Glass Bubble */}
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelectOrganelle("Cell Membrane");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredOrganelle("Cell Membrane");
        }}
        onPointerOut={() => setHoveredOrganelle(null)}
      >
        <sphereGeometry args={[2.8, 32, 32]} />
        <meshPhysicalMaterial
          color={
            hoveredOrganelle === "Cell Membrane" || activeOrganelle === "Cell Membrane"
              ? "#06b6d4"
              : "#1e1b4b"
          }
          transmission={0.7}
          opacity={0.25}
          transparent
          roughness={0.2}
          metalness={0.1}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Internal Organelles */}
      {organelles.map((org, idx) => {
        const isHovered = hoveredOrganelle === org.name;
        const isActive = activeOrganelle === org.name;
        const isGameTarget = targetOrganelle === org.name;

        // Visual feedback for interactions
        const finalColor = isHovered 
          ? "#3b82f6" 
          : isGameTarget 
            ? "#eab308" 
            : isActive 
              ? "#a855f7" 
              : org.color;

        return (
          <mesh
            key={idx}
            position={org.pos as [number, number, number]}
            scale={org.scale as [number, number, number]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectOrganelle(org.name);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredOrganelle(org.name);
            }}
            onPointerOut={() => setHoveredOrganelle(null)}
          >
            <sphereGeometry args={[1, 32, 32]} />
            <meshStandardMaterial
              color={finalColor}
              emissive={org.emissive}
              emissiveIntensity={isHovered || isActive ? 0.9 : 0.4}
              roughness={0.3}
              metalness={0.2}
            />
            {isHovered && (
              <Html distanceFactor={6} position={[0, 1.2, 0]}>
                <div className="bg-black/90 text-white border border-cyan-500/40 text-[10px] font-bold px-2.5 py-1 rounded shadow-lg whitespace-nowrap">
                  {org.name}
                </div>
              </Html>
            )}
          </mesh>
        );
      })}
    </group>
  );
}

export default function CellCanvas({ onSelectOrganelle, targetOrganelle, activeOrganelle }: CellCanvasProps) {
  const [hoveredOrganelle, setHoveredOrganelle] = useState<string | null>(null);

  return (
    <div className="w-full h-full relative cursor-grab active:cursor-grabbing">
      {/* HUD Info */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none">
        <span className="text-[10px] font-bold text-cyan-400/80 uppercase tracking-widest bg-cyan-950/40 border border-cyan-500/20 px-3 py-1.5 rounded-lg backdrop-blur-md">
          Left Click + Drag to rotate | Scroll to zoom
        </span>
      </div>

      <Canvas camera={{ position: [0, 0, 6.5], fov: 60 }}>
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} intensity={1.5} />
        <pointLight position={[-10, -10, -10]} intensity={0.8} />
        <directionalLight position={[0, 5, 0]} intensity={1} />
        
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0.5} fade speed={1.5} />
        
        <CellGroup
          onSelectOrganelle={onSelectOrganelle}
          hoveredOrganelle={hoveredOrganelle}
          setHoveredOrganelle={setHoveredOrganelle}
          targetOrganelle={targetOrganelle}
          activeOrganelle={activeOrganelle}
        />
        
        <OrbitControls 
          enableDamping 
          dampingFactor={0.05} 
          minDistance={3.5} 
          maxDistance={12} 
        />
      </Canvas>
    </div>
  );
}
