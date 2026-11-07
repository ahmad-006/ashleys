"use client";

import { useState } from "react";

/**
 * ProvenanceMap
 * Interactive artisanal supply route diagram.
 * Alexandria (Giza 87) → Swat Valley (Cashmere) → Gujranwala (Solid Brass) → Lahore (Ashley's Atelier).
 */
export default function ProvenanceMap() {
  const [activeNode, setActiveNode] = useState(3); // Default to Lahore Atelier

  const nodes = [
    {
      id: 0,
      title: "Alexandria, Nile Delta",
      region: "Egypt · 31.2° N, 29.9° E",
      craft: "Giza 87 Extra-Long Staple Cotton",
      desc: "Cultivated along the fertile Nile basin. Extra-long staple fibers (36mm+) spun into 2-ply 120 count yarn for peerless drape and thermal cooling.",
      x: 70,
      y: 140,
    },
    {
      id: 1,
      title: "Swat Valley, KP",
      region: "Pakistan · 35.2° N, 72.4° E",
      craft: "Changthangi Cashmere & Pashmina",
      desc: "Raw high-altitude fleece hand-spun on wooden charkhas and woven on heritage pit looms by multigenerational family guilds.",
      x: 310,
      y: 65,
    },
    {
      id: 2,
      title: "Gujranwala, Punjab",
      region: "Pakistan · 32.1° N, 74.1° E",
      craft: "Sand-Cast Solid Brass Hardware",
      desc: "Hand-poured foundry brass buckles, rivets, and flacon caps. Antiqued with beeswax and unlacquered to develop a natural organic patina.",
      x: 430,
      y: 110,
    },
    {
      id: 3,
      title: "Lahore Atelier, Punjab",
      region: "Pakistan · 31.5° N, 74.3° E",
      craft: "Ashley's Master Guild & Finishing",
      desc: "The central sanctuary where raw fabrics are measured, attars compounded in small glass batches, and each piece hand-inspected with its archival wax seal.",
      x: 520,
      y: 165,
    },
  ];

  const active = nodes[activeNode];

  return (
    <div className="w-full bg-[#EFE9DE] border border-[#DDD5C5] p-6 sm:p-8 lg:p-10 my-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-6 border-b border-[#DDD5C5]">
        <div>
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#7F5F33] font-semibold block mb-1">
            Artisanal Axis · Documented Route
          </span>
          <h4 className="font-serif text-2xl sm:text-3xl text-[#16130F] font-normal tracking-tight">
            The Provenance Route
          </h4>
        </div>
        <span className="text-xs font-mono text-[#675F54]">
          Four Guilds · Zero Intermediaries
        </span>
      </div>

      {/* Interactive Visual Map SVG */}
      <div className="relative w-full aspect-[21/9] min-h-[220px] max-h-[300px] my-6 bg-[#F7F3EC] border border-[#DDD5C5]/70 overflow-hidden flex items-center justify-center">
        {/* Subtle Map Coordinate Grid */}
        <svg
          viewBox="0 0 600 240"
          className="w-full h-full object-contain select-none"
          aria-label="Artisanal trade route map"
        >
          <defs>
            {/* Latitude Longitude Grid Pattern */}
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#DDD5C5" strokeWidth="0.5" strokeDasharray="2 2" />
            </pattern>
            {/* Pulsing Glow Filter */}
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Grid Background */}
          <rect width="600" height="240" fill="url(#grid)" />

          {/* Compass Rose Accent Top-Right */}
          <g transform="translate(550, 40)" opacity="0.4">
            <circle cx="0" cy="0" r="18" fill="none" stroke="#B08D4F" strokeWidth="0.75" />
            <path d="M 0 -18 L 4 0 L -4 0 Z" fill="#B08D4F" />
            <path d="M 0 18 L 4 0 L -4 0 Z" fill="#DDD5C5" />
            <path d="M -18 0 L 0 4 L 0 -4 Z" fill="#DDD5C5" />
            <path d="M 18 0 L 0 4 L 0 -4 Z" fill="#DDD5C5" />
            <text x="0" y="-22" textAnchor="middle" fontSize="8" fill="#16130F" fontFamily="sans-serif">N</text>
          </g>

          {/* Trade Route Path (Connecting Alexandria -> Swat -> Gujranwala -> Lahore) */}
          <path
            d="M 70 140 C 160 100, 240 70, 310 65 C 360 62, 395 85, 430 110 C 470 138, 495 152, 520 165"
            fill="none"
            stroke="#B08D4F"
            strokeWidth="2"
            strokeDasharray="6 4"
            className="opacity-80"
          />

          {/* Waypoint Nodes */}
          {nodes.map((node) => {
            const isSelected = activeNode === node.id;
            return (
              <g
                key={node.id}
                onClick={() => setActiveNode(node.id)}
                className="cursor-pointer transition-transform duration-300"
              >
                {/* Selection Pulse Ring */}
                {isSelected && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="14"
                    fill="none"
                    stroke="#B08D4F"
                    strokeWidth="1.5"
                    className="animate-pulse"
                  />
                )}
                {/* Node Outer Circle */}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="7"
                  fill={isSelected ? "#16130F" : "#F7F3EC"}
                  stroke={isSelected ? "#B08D4F" : "#16130F"}
                  strokeWidth="2"
                />
                {/* Inner Core */}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="3"
                  fill={isSelected ? "#B08D4F" : "#16130F"}
                />
                {/* Label text */}
                <text
                  x={node.x}
                  y={node.y > 120 ? node.y + 20 : node.y - 14}
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily="serif"
                  fontWeight={isSelected ? "600" : "400"}
                  fill={isSelected ? "#16130F" : "#675F54"}
                >
                  {node.title.split(",")[0]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive Waypoint Cards (Tab Buttons) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {nodes.map((node) => (
          <button
            key={node.id}
            type="button"
            onClick={() => setActiveNode(node.id)}
            className={`text-left p-3 sm:p-4 border transition-all ${
              activeNode === node.id
                ? "bg-[#16130F] text-[#F7F3EC] border-[#16130F] shadow-sm"
                : "bg-[#F7F3EC] text-[#16130F] border-[#DDD5C5] hover:border-[#16130F]"
            }`}
          >
            <span
              className={`text-[10px] font-mono uppercase block mb-1 ${
                activeNode === node.id ? "text-[#D4AF37]" : "text-[#7F5F33]"
              }`}
            >
              Stop 0{node.id + 1}
            </span>
            <span className="font-serif text-sm sm:text-base font-normal block leading-tight truncate">
              {node.title}
            </span>
          </button>
        ))}
      </div>

      {/* Selected Waypoint Detail Box */}
      <div className="bg-[#F7F3EC] border border-[#DDD5C5] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-mono uppercase tracking-[0.16em] text-[#7F5F33] font-semibold">
              {active.region}
            </span>
            <span className="text-stone-300">·</span>
            <span className="text-xs font-sans font-medium text-[#16130F]">
              {active.craft}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-sans text-[#4F4A42] font-light leading-relaxed max-w-3xl">
            {active.desc}
          </p>
        </div>
        <div className="shrink-0 self-start md:self-center">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#16130F] bg-white border border-[#DDD5C5] px-3 py-1.5">
            <span>Verified Source</span>
            <span className="text-[#1F6B4A]">✓</span>
          </span>
        </div>
      </div>
    </div>
  );
}
