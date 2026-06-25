import React, { useState, useRef, useEffect, useCallback } from "react";
import { useGetConfig, useSendMessage } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send, Paperclip, Moon, Sun, X, Palette,
  BookOpen, Bookmark, Trash2, Sparkles, ChevronRight, Flame, ArrowRight,
  ImagePlus, UploadCloud, ChevronLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useTheme } from "@/components/theme-provider";
import { useToast } from "@/hooks/use-toast";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import SwirlBackground from "@/components/swirl-background";

// ─── Hero icons ───────────────────────────────────────────────────────────────

function SwirlSunIcon({ className }: { className?: string }) {
  const rays = 8;
  const swirl = (35 * Math.PI) / 180;
  return (
    <svg viewBox="0 0 80 80" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      {Array.from({ length: rays }).map((_, i) => {
        const angle = (i * 360 / rays * Math.PI) / 180;
        const x1 = (40 + 13 * Math.cos(angle - swirl)).toFixed(1);
        const y1 = (40 + 13 * Math.sin(angle - swirl)).toFixed(1);
        const cx = (40 + 22 * Math.cos(angle + swirl)).toFixed(1);
        const cy = (40 + 22 * Math.sin(angle + swirl)).toFixed(1);
        const x2 = (40 + 30 * Math.cos(angle)).toFixed(1);
        const y2 = (40 + 30 * Math.sin(angle)).toFixed(1);
        return (
          <path key={i} d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
            stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity={0.7 + i * 0.04} />
        );
      })}
      <circle cx="40" cy="40" r="11" fill="currentColor" opacity="0.9" />
      <circle cx="40" cy="40" r="6" fill="currentColor" opacity="0.5" />
    </svg>
  );
}

function CrescentMoonIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Crescent body */}
      <path d="M 44 12 A 28 28 0 1 0 44 68 A 20 20 0 1 1 44 12 Z"
        fill="currentColor" opacity="0.85" />
      {/* Swirl detail on moon surface */}
      <path d="M 28 30 Q 32 34 28 38" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
      <path d="M 22 44 Q 27 48 22 52" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.25" />
      {/* Stars */}
      <circle cx="60" cy="20" r="2.5" fill="currentColor" opacity="0.7" />
      <circle cx="66" cy="36" r="1.5" fill="currentColor" opacity="0.5" />
      <circle cx="62" cy="50" r="2" fill="currentColor" opacity="0.55" />
      <circle cx="54" cy="10" r="1.5" fill="currentColor" opacity="0.45" />
    </svg>
  );
}

// ─── Types ────────────────────────────────────────────────────────────────────

type Message = {
  id: string; role: "user" | "assistant";
  text: string; citations?: { filename: string; index: number }[];
  imageBase64?: string;
};
type BadgeItem = { id: string; icon: string; name: string; earned: boolean };
type JournalEntry = { id: string; text: string; savedAt: string };
type PaletteId = "pink" | "lavender" | "mint" | "sky" | "peach" | "sunset" | "amber" | "forest" | "ocean" | "slate";

type PaletteMode = {
  background: string; border: string; input: string; ring: string;
  primary: string; "primary-foreground": string;
  secondary: string; "secondary-foreground": string;
  muted: string; sidebar: string; "sidebar-border": string;
  "sidebar-primary": string; "sidebar-ring": string; "sidebar-accent": string;
  swirl1: string; swirl2: string; swirl3: string;
};
type PaletteEntry = {
  id: PaletteId; label: string; swatch: string;
  light: PaletteMode; dark: PaletteMode;
};

// ─── Palettes ─────────────────────────────────────────────────────────────────

const PALETTES: PaletteEntry[] = [
  {
    id: "pink", label: "Rose", swatch: "#f472b6",
    light: { background:"340 80% 94%", border:"340 30% 82%", input:"340 20% 88%", ring:"340 80% 55%", primary:"340 80% 55%", "primary-foreground":"0 0% 100%", secondary:"55 100% 78%", "secondary-foreground":"220 45% 12%", muted:"340 30% 90%", sidebar:"340 50% 92%", "sidebar-border":"340 30% 82%", "sidebar-primary":"340 80% 55%", "sidebar-ring":"340 80% 55%", "sidebar-accent":"340 20% 88%", swirl1:"#f472b6", swirl2:"#e879a0", swirl3:"#fbcfe8" },
    dark:  { background:"340 55% 7%", border:"340 35% 18%", input:"340 30% 14%", ring:"340 80% 60%", primary:"340 80% 60%", "primary-foreground":"0 0% 100%", secondary:"340 45% 28%", "secondary-foreground":"340 15% 90%", muted:"340 35% 13%", sidebar:"340 50% 6%", "sidebar-border":"340 35% 18%", "sidebar-primary":"340 80% 60%", "sidebar-ring":"340 80% 60%", "sidebar-accent":"340 30% 14%", swirl1:"#be185d", swirl2:"#9d174d", swirl3:"#4c0519" },
  },
  {
    id: "lavender", label: "Lavender", swatch: "#a78bfa",
    light: { background:"265 60% 94%", border:"265 25% 82%", input:"265 20% 88%", ring:"265 70% 58%", primary:"265 70% 58%", "primary-foreground":"0 0% 100%", secondary:"45 90% 76%", "secondary-foreground":"220 45% 12%", muted:"265 25% 90%", sidebar:"265 45% 92%", "sidebar-border":"265 25% 82%", "sidebar-primary":"265 70% 58%", "sidebar-ring":"265 70% 58%", "sidebar-accent":"265 20% 88%", swirl1:"#a78bfa", swirl2:"#7c3aed", swirl3:"#ddd6fe" },
    dark:  { background:"265 55% 6%", border:"265 35% 17%", input:"265 30% 13%", ring:"265 75% 65%", primary:"265 75% 65%", "primary-foreground":"0 0% 100%", secondary:"265 45% 27%", "secondary-foreground":"265 15% 90%", muted:"265 35% 12%", sidebar:"265 50% 5%", "sidebar-border":"265 35% 17%", "sidebar-primary":"265 75% 65%", "sidebar-ring":"265 75% 65%", "sidebar-accent":"265 30% 13%", swirl1:"#6d28d9", swirl2:"#4c1d95", swirl3:"#2e1065" },
  },
  {
    id: "mint", label: "Mint", swatch: "#34d399",
    light: { background:"158 55% 92%", border:"158 25% 80%", input:"158 20% 87%", ring:"158 65% 38%", primary:"158 65% 38%", "primary-foreground":"0 0% 100%", secondary:"355 80% 76%", "secondary-foreground":"220 45% 12%", muted:"158 25% 88%", sidebar:"158 45% 90%", "sidebar-border":"158 25% 80%", "sidebar-primary":"158 65% 38%", "sidebar-ring":"158 65% 38%", "sidebar-accent":"158 20% 87%", swirl1:"#34d399", swirl2:"#059669", swirl3:"#a7f3d0" },
    dark:  { background:"158 50% 5%", border:"158 35% 15%", input:"158 30% 11%", ring:"158 70% 45%", primary:"158 70% 45%", "primary-foreground":"0 0% 100%", secondary:"158 40% 22%", "secondary-foreground":"158 15% 88%", muted:"158 35% 10%", sidebar:"158 50% 4%", "sidebar-border":"158 35% 15%", "sidebar-primary":"158 70% 45%", "sidebar-ring":"158 70% 45%", "sidebar-accent":"158 30% 11%", swirl1:"#065f46", swirl2:"#064e3b", swirl3:"#022c22" },
  },
  {
    id: "sky", label: "Sky", swatch: "#38bdf8",
    light: { background:"200 80% 93%", border:"200 30% 80%", input:"200 20% 87%", ring:"200 85% 45%", primary:"200 85% 45%", "primary-foreground":"0 0% 100%", secondary:"38 90% 74%", "secondary-foreground":"220 45% 12%", muted:"200 25% 88%", sidebar:"200 55% 91%", "sidebar-border":"200 30% 80%", "sidebar-primary":"200 85% 45%", "sidebar-ring":"200 85% 45%", "sidebar-accent":"200 20% 87%", swirl1:"#38bdf8", swirl2:"#0ea5e9", swirl3:"#bae6fd" },
    dark:  { background:"210 70% 5%", border:"210 40% 15%", input:"210 35% 11%", ring:"200 85% 50%", primary:"200 85% 50%", "primary-foreground":"0 0% 100%", secondary:"200 50% 24%", "secondary-foreground":"200 15% 88%", muted:"210 40% 10%", sidebar:"210 65% 4%", "sidebar-border":"210 40% 15%", "sidebar-primary":"200 85% 50%", "sidebar-ring":"200 85% 50%", "sidebar-accent":"210 35% 11%", swirl1:"#0c4a6e", swirl2:"#082f49", swirl3:"#0a1628" },
  },
  {
    id: "peach", label: "Peach", swatch: "#fb923c",
    light: { background:"24 90% 94%", border:"24 35% 82%", input:"24 25% 88%", ring:"24 90% 55%", primary:"24 90% 55%", "primary-foreground":"0 0% 100%", secondary:"185 65% 70%", "secondary-foreground":"220 45% 12%", muted:"24 30% 90%", sidebar:"24 55% 92%", "sidebar-border":"24 35% 82%", "sidebar-primary":"24 90% 55%", "sidebar-ring":"24 90% 55%", "sidebar-accent":"24 25% 88%", swirl1:"#fb923c", swirl2:"#f97316", swirl3:"#fed7aa" },
    dark:  { background:"24 60% 7%", border:"24 40% 18%", input:"24 35% 13%", ring:"24 90% 60%", primary:"24 90% 60%", "primary-foreground":"0 0% 100%", secondary:"24 45% 26%", "secondary-foreground":"24 15% 88%", muted:"24 35% 12%", sidebar:"24 55% 6%", "sidebar-border":"24 40% 18%", "sidebar-primary":"24 90% 60%", "sidebar-ring":"24 90% 60%", "sidebar-accent":"24 35% 13%", swirl1:"#9a3412", swirl2:"#7c2d12", swirl3:"#431407" },
  },
  {
    id: "sunset", label: "Sunset", swatch: "#f43f5e",
    light: { background:"350 85% 94%", border:"350 35% 82%", input:"350 25% 88%", ring:"350 85% 52%", primary:"350 85% 52%", "primary-foreground":"0 0% 100%", secondary:"50 90% 78%", "secondary-foreground":"220 45% 12%", muted:"350 30% 90%", sidebar:"350 55% 92%", "sidebar-border":"350 35% 82%", "sidebar-primary":"350 85% 52%", "sidebar-ring":"350 85% 52%", "sidebar-accent":"350 25% 88%", swirl1:"#f43f5e", swirl2:"#fb923c", swirl3:"#fda4af" },
    dark:  { background:"350 60% 7%", border:"350 38% 18%", input:"350 32% 13%", ring:"350 85% 60%", primary:"350 85% 60%", "primary-foreground":"0 0% 100%", secondary:"350 48% 26%", "secondary-foreground":"350 15% 90%", muted:"350 35% 12%", sidebar:"350 55% 6%", "sidebar-border":"350 38% 18%", "sidebar-primary":"350 85% 60%", "sidebar-ring":"350 85% 60%", "sidebar-accent":"350 32% 13%", swirl1:"#9f1239", swirl2:"#881337", swirl3:"#4c0519" },
  },
  {
    id: "amber", label: "Amber", swatch: "#f59e0b",
    light: { background:"43 95% 92%", border:"43 40% 80%", input:"43 30% 87%", ring:"43 95% 45%", primary:"43 95% 45%", "primary-foreground":"220 45% 10%", secondary:"218 65% 70%", "secondary-foreground":"0 0% 100%", muted:"43 35% 88%", sidebar:"43 60% 90%", "sidebar-border":"43 40% 80%", "sidebar-primary":"43 95% 45%", "sidebar-ring":"43 95% 45%", "sidebar-accent":"43 30% 87%", swirl1:"#f59e0b", swirl2:"#d97706", swirl3:"#fde68a" },
    dark:  { background:"43 60% 6%", border:"43 40% 16%", input:"43 35% 12%", ring:"43 95% 55%", primary:"43 95% 55%", "primary-foreground":"220 45% 10%", secondary:"43 45% 24%", "secondary-foreground":"43 15% 88%", muted:"43 35% 11%", sidebar:"43 55% 5%", "sidebar-border":"43 40% 16%", "sidebar-primary":"43 95% 55%", "sidebar-ring":"43 95% 55%", "sidebar-accent":"43 35% 12%", swirl1:"#92400e", swirl2:"#78350f", swirl3:"#451a03" },
  },
  {
    id: "forest", label: "Forest", swatch: "#22c55e",
    light: { background:"142 50% 91%", border:"142 25% 79%", input:"142 18% 86%", ring:"142 60% 34%", primary:"142 60% 34%", "primary-foreground":"0 0% 100%", secondary:"5 80% 76%", "secondary-foreground":"220 45% 12%", muted:"142 22% 87%", sidebar:"142 40% 90%", "sidebar-border":"142 25% 79%", "sidebar-primary":"142 60% 34%", "sidebar-ring":"142 60% 34%", "sidebar-accent":"142 18% 86%", swirl1:"#22c55e", swirl2:"#16a34a", swirl3:"#bbf7d0" },
    dark:  { background:"142 55% 5%", border:"142 38% 14%", input:"142 30% 10%", ring:"142 65% 42%", primary:"142 65% 42%", "primary-foreground":"0 0% 100%", secondary:"142 40% 20%", "secondary-foreground":"142 15% 88%", muted:"142 35% 9%", sidebar:"142 52% 4%", "sidebar-border":"142 38% 14%", "sidebar-primary":"142 65% 42%", "sidebar-ring":"142 65% 42%", "sidebar-accent":"142 30% 10%", swirl1:"#14532d", swirl2:"#052e16", swirl3:"#011a0a" },
  },
  {
    id: "ocean", label: "Ocean", swatch: "#06b6d4",
    light: { background:"188 75% 92%", border:"188 28% 79%", input:"188 20% 86%", ring:"188 80% 38%", primary:"188 80% 38%", "primary-foreground":"0 0% 100%", secondary:"38 85% 73%", "secondary-foreground":"220 45% 12%", muted:"188 24% 87%", sidebar:"188 50% 90%", "sidebar-border":"188 28% 79%", "sidebar-primary":"188 80% 38%", "sidebar-ring":"188 80% 38%", "sidebar-accent":"188 20% 86%", swirl1:"#06b6d4", swirl2:"#0891b2", swirl3:"#a5f3fc" },
    dark:  { background:"188 65% 5%", border:"188 40% 14%", input:"188 32% 10%", ring:"188 80% 48%", primary:"188 80% 48%", "primary-foreground":"0 0% 100%", secondary:"188 45% 22%", "secondary-foreground":"188 15% 88%", muted:"188 35% 9%", sidebar:"188 60% 4%", "sidebar-border":"188 40% 14%", "sidebar-primary":"188 80% 48%", "sidebar-ring":"188 80% 48%", "sidebar-accent":"188 32% 10%", swirl1:"#155e75", swirl2:"#164e63", swirl3:"#042f45" },
  },
  {
    id: "slate", label: "Slate", swatch: "#94a3b8",
    light: { background:"215 25% 92%", border:"215 18% 78%", input:"215 14% 86%", ring:"215 60% 48%", primary:"215 60% 48%", "primary-foreground":"0 0% 100%", secondary:"15 75% 76%", "secondary-foreground":"220 45% 12%", muted:"215 16% 87%", sidebar:"215 22% 90%", "sidebar-border":"215 18% 78%", "sidebar-primary":"215 60% 48%", "sidebar-ring":"215 60% 48%", "sidebar-accent":"215 14% 86%", swirl1:"#94a3b8", swirl2:"#64748b", swirl3:"#cbd5e1" },
    dark:  { background:"215 30% 7%", border:"215 22% 17%", input:"215 20% 13%", ring:"215 65% 55%", primary:"215 65% 55%", "primary-foreground":"0 0% 100%", secondary:"215 35% 26%", "secondary-foreground":"215 15% 88%", muted:"215 22% 12%", sidebar:"215 30% 6%", "sidebar-border":"215 22% 17%", "sidebar-primary":"215 65% 55%", "sidebar-ring":"215 65% 55%", "sidebar-accent":"215 20% 13%", swirl1:"#334155", swirl2:"#1e293b", swirl3:"#0f172a" },
  },
];

const CSS_VARS = [
  "background","border","input","ring","primary","primary-foreground",
  "secondary","secondary-foreground","muted","sidebar","sidebar-border",
  "sidebar-primary","sidebar-ring","sidebar-accent",
] as const;

function applyPalette(palette: PaletteEntry, isDark: boolean) {
  const root = document.documentElement;
  const mode = isDark ? palette.dark : palette.light;
  CSS_VARS.forEach(k => root.style.setProperty(`--${k}`, mode[k]));
  root.style.setProperty("--card-border", mode.border);
  root.style.setProperty("--popover-border", mode.border);
}

// ─── Markdown renderer ────────────────────────────────────────────────────────

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i} className="font-semibold">{part.slice(2,-2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*")) return <em key={i}>{part.slice(1,-1)}</em>;
    return part;
  });
}

function AssistantMessage({ text }: { text: string }) {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];
  let ulItems: string[] = [];
  let olItems: string[] = [];
  let key = 0;
  const flushUl = () => {
    if (!ulItems.length) return;
    elements.push(<ul key={key++} className="list-disc pl-5 space-y-1 my-1.5 text-sm">{ulItems.map((item, i) => <li key={i}>{renderInline(item)}</li>)}</ul>);
    ulItems = [];
  };
  const flushOl = () => {
    if (!olItems.length) return;
    elements.push(<ol key={key++} className="list-decimal pl-5 space-y-1 my-1.5 text-sm">{olItems.map((item, i) => <li key={i}>{renderInline(item)}</li>)}</ol>);
    olItems = [];
  };
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) { flushUl(); flushOl(); continue; }
    if (/^#{1,3}\s/.test(line)) {
      flushUl(); flushOl();
      elements.push(<p key={key++} className="font-bold text-primary text-xs mt-3 mb-0.5 tracking-widest uppercase">{renderInline(line.replace(/^#+\s*/, ""))}</p>);
    } else if (/^[-*•]\s/.test(line)) {
      flushOl(); ulItems.push(line.replace(/^[-*•]\s+/, ""));
    } else if (/^\d+[.)]\s/.test(line)) {
      flushUl(); olItems.push(line.replace(/^\d+[.)]\s+/, ""));
    } else {
      flushUl(); flushOl();
      elements.push(<p key={key++} className="text-sm leading-relaxed">{renderInline(line)}</p>);
    }
  }
  flushUl(); flushOl();
  return <div className="space-y-1.5">{elements}</div>;
}

// ─── Streak ───────────────────────────────────────────────────────────────────

function todayStr() { return new Date().toISOString().slice(0, 10); }
function loadStreakDates(): string[] {
  try { return JSON.parse(localStorage.getItem("art-teacher-streak") ?? "[]"); } catch { return []; }
}
function saveStreakDate() {
  const dates = loadStreakDates(); const today = todayStr();
  if (!dates.includes(today)) { const u = [...dates, today]; localStorage.setItem("art-teacher-streak", JSON.stringify(u)); return u; }
  return dates;
}
function calcStreak(dates: string[]): number {
  if (!dates.length) return 0;
  const sorted = [...new Set(dates)].sort().reverse();
  let streak = 0; let cursor = new Date(); cursor.setHours(0,0,0,0);
  for (const d of sorted) {
    const diff = Math.round((cursor.getTime() - new Date(d).getTime()) / 86400000);
    if (diff > 1) break; streak++; cursor = new Date(d);
  }
  return streak;
}

// ─── Style of the Week ────────────────────────────────────────────────────────

const STYLES_OF_WEEK = [
  { name: "Impressionism", period: "1860s–1880s", tag: "Light & atmosphere", quote: "Mon ami, do not paint what you see — paint what the light makes you FEEL. Loose strokes. Vibrating color. This is where I was born as a painter." },
  { name: "Post-Impressionism", period: "1880s–1900s", tag: "Emotion & structure", quote: "Thick impasto, violent color, lines that writhe with life — this was my language. Every brushstroke a confession from the soul." },
  { name: "Expressionism", period: "1900s–1930s", tag: "Inner feeling", quote: "Distort! Exaggerate! The canvas is not a mirror — it is a window into the turmoil within. Paint your anguish and your joy equally." },
  { name: "Fauvism", period: "Early 1900s", tag: "Wild color", quote: "Color freed from nature — imagine! Matisse and his companions used color as pure emotion. A tree can be violet if the heart demands it." },
  { name: "Cubism", period: "1907–1920s", tag: "Multiple perspectives", quote: "Picasso shattered the world and rebuilt it from pieces. See the subject from all angles at once — time itself painted on a flat surface." },
  { name: "Pointillism", period: "1880s–1890s", tag: "Dots of pure color", quote: "My friend Seurat covered his canvas in tiny dots of pure color — the eye mixes them itself! Scientific and yet so alive. I was both jealous and amazed." },
  { name: "Realism", period: "1840s–1880s", tag: "Truth without idealism", quote: "Millet painted peasants in the fields — honest, muddy, exhausted — with such dignity. To paint what is real and find the sacred within it. That is the highest calling." },
  { name: "Abstract Expressionism", period: "1940s–1950s", tag: "Pure gesture", quote: "No subject — only the act of painting itself! Pollock dripped, de Kooning slashed. The energy of the hand made permanent. I understand this madness deeply." },
  { name: "Baroque", period: "1600s–1750s", tag: "Drama & chiaroscuro", quote: "Caravaggio — the master of darkness and sudden light! Drama pouring from shadow. Every Baroque painting is a stage, every figure an actor caught mid-breath." },
  { name: "Surrealism", period: "1920s–1940s", tag: "Dreams made visible", quote: "Dalí painted what the sleeping mind sees — clocks melting, elephants on stilts. The unconscious has its own logic. Do not be afraid of your strangest visions." },
  { name: "Art Nouveau", period: "1890s–1910s", tag: "Nature's flowing lines", quote: "Sinuous lines, organic forms — the world as if seen through a dream of nature. Every doorknob, every poster, a work of art. Beauty in the everyday." },
  { name: "Minimalism", period: "1960s–1970s", tag: "Less is everything", quote: "Strip away everything that is not essential — what remains? That remainder is art. I confess I could never do it — my hand always wanted more." },
];

function getStyleOfWeek() {
  const week = Math.floor(Date.now() / (86400000 * 7));
  return STYLES_OF_WEEK[week % STYLES_OF_WEEK.length];
}

// ─── Challenge & prompts ──────────────────────────────────────────────────────

const DAILY_CHALLENGES = [
  "Paint a self-portrait using only 3 colors — no more, no less.",
  "Sketch something mundane in your home as if Van Gogh himself were painting it.",
  "Draw a landscape entirely from memory — do not look at a reference.",
  "Create a piece inspired by a sound you heard today.",
  "Make a portrait of someone you admire using only geometric shapes.",
  "Paint the same subject twice — once realistically, once abstractly.",
  "Sketch 10 hands in 10 minutes. Go.",
  "Create a composition using only circles and lines.",
  "Draw the view outside your nearest window as an impressionist painting.",
  "Make a piece that expresses how you feel right now, without using any faces.",
  "Choose a master artwork and reinterpret it in your own style.",
  "Sketch a scene from your earliest childhood memory.",
  "Create a still life from 3 objects in the room, then paint it.",
  "Draw something that made you smile this week.",
  "Create a landscape using only shades of one color.",
];
function getDailyChallenge() { return DAILY_CHALLENGES[Math.floor(Date.now() / 86400000) % DAILY_CHALLENGES.length]; }

const STARTER_PROMPTS = [
  "What art supplies do I need to start painting?",
  "Teach me about impressionism",
  "I'm blocked — challenge me with something new",
  "How do I improve my portrait drawing?",
];

const INITIAL_BADGES: BadgeItem[] = [
  { id: "first_stroke", icon: "🎨", name: "First Stroke", earned: false },
  { id: "challenge",    icon: "🌟", name: "Challenge Accepted", earned: false },
  { id: "style",        icon: "🖌️", name: "Style Explorer", earned: false },
  { id: "fan",          icon: "🌻", name: "Van Gogh Fan", earned: false },
];

function loadJournal(): JournalEntry[] {
  try { return JSON.parse(localStorage.getItem("art-teacher-journal") ?? "[]"); } catch { return []; }
}
function challengeDismissedToday() { return sessionStorage.getItem("challenge-dismissed") === "true"; }
function styleOfWeekDismissed() { return sessionStorage.getItem("style-dismissed") === "true"; }

// ─── Main component ───────────────────────────────────────────────────────────

export default function Chat() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileId, setFileId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>("");
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [previousResponseId, setPreviousResponseId] = useState<string | null>(null);
  const [joke, setJoke] = useState<string | null>(null);
  const [badges, setBadges] = useState<BadgeItem[]>(INITIAL_BADGES);
  const [showPalettePicker, setShowPalettePicker] = useState(false);
  const [showJournal, setShowJournal] = useState(false);
  const [journal, setJournal] = useState<JournalEntry[]>(loadJournal);
  const [showArtworkTab, setShowArtworkTab] = useState(false);
  const [showChallenge, setShowChallenge] = useState(!challengeDismissedToday());
  const [showStyleCard, setShowStyleCard] = useState(!styleOfWeekDismissed());
  const [streakDates, setStreakDates] = useState<string[]>(loadStreakDates);
  const [activePaletteId, setActivePaletteId] = useState<PaletteId>(() =>
    (localStorage.getItem("art-teacher-palette") as PaletteId) ?? "pink"
  );

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const paletteRef = useRef<HTMLDivElement>(null);
  const { data: config } = useGetConfig();
  const sendMessage = useSendMessage();

  const isDark = theme === "dark";
  const activePalette = PALETTES.find(p => p.id === activePaletteId) ?? PALETTES[0];
  const activeSwirlColors = isDark ? activePalette.dark : activePalette.light;
  const dailyChallenge = getDailyChallenge();
  const styleOfWeek = getStyleOfWeek();
  const streak = calcStreak(streakDates);

  useEffect(() => { applyPalette(activePalette, isDark); localStorage.setItem("art-teacher-palette", activePaletteId); }, [activePaletteId, isDark]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, joke]);
  useEffect(() => {
    const handler = (e: MouseEvent) => { if (paletteRef.current && !paletteRef.current.contains(e.target as Node)) setShowPalettePicker(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);
  useEffect(() => {
    let nb = [...badges]; let changed = false;
    if (messages.length > 0 && !nb[0].earned) { nb[0].earned = true; changed = true; showBadgeToast(nb[0]); }
    const uMsgs = messages.filter(m => m.role === "user");
    if (uMsgs.length >= 5 && !nb[3].earned) { nb[3].earned = true; changed = true; showBadgeToast(nb[3]); }
    const txt = uMsgs.map(m => m.text.toLowerCase()).join(" ");
    if (txt.includes("challenge") && !nb[1].earned) { nb[1].earned = true; changed = true; showBadgeToast(nb[1]); }
    if ((txt.includes("style") || txt.includes("impressionism")) && !nb[2].earned) { nb[2].earned = true; changed = true; showBadgeToast(nb[2]); }
    if (changed) setBadges(nb);
  }, [messages]);

  const showBadgeToast = (b: BadgeItem) => toast({ title: "Badge Earned!", description: `${b.icon} ${b.name}` });
  const dismissChallenge = () => { sessionStorage.setItem("challenge-dismissed","true"); setShowChallenge(false); };
  const acceptChallenge = () => { const u = saveStreakDate(); setStreakDates(u); dismissChallenge(); handleSend(`I accept today's challenge: "${dailyChallenge}" — help me get started!`); };
  const dismissStyle = () => { sessionStorage.setItem("style-dismissed","true"); setShowStyleCard(false); };
  const learnStyle = () => { dismissStyle(); handleSend(`Tell me all about ${styleOfWeek.name} — as Vincent van Gogh would describe it!`); };

  const saveToJournal = (text: string) => {
    const entry: JournalEntry = { id: Math.random().toString(36).substring(7), text: text.slice(0,600), savedAt: new Date().toLocaleString() };
    const u = [entry, ...journal]; setJournal(u); localStorage.setItem("art-teacher-journal", JSON.stringify(u));
    toast({ title: "Saved to journal" });
  };
  const removeFromJournal = (id: string) => { const u = journal.filter(e => e.id !== id); setJournal(u); localStorage.setItem("art-teacher-journal", JSON.stringify(u)); };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    setFile(f); setIsUploading(true);
    try {
      const fd = new FormData(); fd.append("file", f);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      if (!res.ok) throw new Error();
      setFileId((await res.json()).fileId);
    } catch { toast({ title: "Upload failed", variant: "destructive" }); setFile(null); }
    finally { setIsUploading(false); }
  };

  const handleImageFile = useCallback((f: File) => {
    if (!f.type.startsWith("image/")) { toast({ title: "Please upload an image file", variant: "destructive" }); return; }
    setImageName(f.name);
    const reader = new FileReader();
    reader.onload = (ev) => { if (ev.target?.result) setImageBase64(ev.target.result as string); };
    reader.readAsDataURL(f);
  }, [toast]);

  const handleSend = (text: string, overrideImageBase64?: string) => {
    const img = overrideImageBase64 ?? imageBase64;
    if (!text.trim() && !file && !img) return;
    const finalText = text.trim() || "Here is my artwork — please give me your thoughts!";
    const uid = Math.random().toString(36).substring(7);
    setMessages(prev => [...prev, { id: uid, role: "user", text: finalText, imageBase64: img ?? undefined }]);
    setInput("");
    sendMessage.mutate({ data: { message: finalText, previousResponseId, fileId, imageBase64: img ?? null } }, {
      onSuccess: (data) => {
        setMessages(prev => [...prev, { id: data.responseId, role: "assistant", text: data.text, citations: data.citations }]);
        setPreviousResponseId(data.responseId);
        if (data.joke) { setJoke(data.joke); setTimeout(() => setJoke(null), 8000); }
        setFile(null); setFileId(null); setImageBase64(null); setImageName("");
      },
      onError: () => toast({ title: "Error sending message", variant: "destructive" }),
    });
  };

  const stripCitations = (t: string) => t.replace(/【\d+†source】/g, "");

  return (
    <div className="flex h-[100dvh] w-full relative overflow-hidden bg-background transition-colors duration-500">
      <SwirlBackground color1={activeSwirlColors.swirl1} color2={activeSwirlColors.swirl2} color3={activeSwirlColors.swirl3} />

      <div className="relative flex flex-col flex-1 min-w-0 z-10">

        {/* ── Header ── */}
        <header className="flex-none px-4 py-3 flex items-center justify-between border-b border-border/50 bg-background/70 backdrop-blur-md transition-colors duration-500">
          <div>
            <h1 className="text-2xl font-bold font-serif text-primary tracking-tight">Beyond the Easel</h1>
            <p className="text-xs text-muted-foreground">with {config?.assistantName || "Vincent van Gogh"} — creativity has no limits!</p>
          </div>
          <div className="flex items-center gap-2">
            {streak > 0 && (
              <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                <Flame className="h-3.5 w-3.5" /> {streak} day{streak !== 1 ? "s" : ""}
              </div>
            )}
            <div className="hidden sm:flex items-center gap-1.5 mr-1">
              {badges.map(b => (
                <Badge key={b.id} variant={b.earned ? "default" : "outline"} className={`text-xs transition-all duration-300 ${!b.earned && "opacity-35 grayscale"}`}>{b.icon}</Badge>
              ))}
            </div>
            <Button variant="ghost" size="icon" onClick={() => setShowJournal(v => !v)} data-testid="button-journal" className={showJournal ? "bg-primary/10 text-primary" : ""}><BookOpen className="h-5 w-5" /></Button>
            <div ref={paletteRef} className="relative">
              <Button variant="ghost" size="icon" onClick={() => setShowPalettePicker(v => !v)} data-testid="button-palette-picker"><Palette className="h-5 w-5" /></Button>
              <AnimatePresence>
                {showPalettePicker && (
                  <motion.div initial={{ opacity:0, scale:0.9, y:-4 }} animate={{ opacity:1, scale:1, y:0 }} exit={{ opacity:0, scale:0.9, y:-4 }} transition={{ duration:0.15 }}
                    className="absolute right-0 top-11 z-50 bg-card border border-border rounded-2xl shadow-xl p-4 min-w-[220px]">
                    <p className="text-xs font-semibold text-muted-foreground mb-3">Color theme</p>
                    <div className="grid grid-cols-5 gap-2">
                      {PALETTES.map(p => (
                        <button key={p.id} onClick={() => { setActivePaletteId(p.id); setShowPalettePicker(false); }} title={p.label} className="flex flex-col items-center gap-1 group">
                          <span className={`w-8 h-8 rounded-full shadow-sm ring-2 transition-all ${activePaletteId === p.id ? "ring-foreground scale-110" : "ring-transparent group-hover:ring-foreground/40 group-hover:scale-105"}`} style={{ backgroundColor: p.swatch }} />
                          <span className="text-[9px] text-muted-foreground leading-none">{p.label}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setTheme(isDark ? "light" : "dark")} data-testid="button-theme-toggle">
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
          </div>
        </header>

        {/* ── Challenge Banner ── */}
        <AnimatePresence>
          {showChallenge && (
            <motion.div initial={{ height:0, opacity:0 }} animate={{ height:"auto", opacity:1 }} exit={{ height:0, opacity:0 }} transition={{ duration:0.25 }} className="overflow-hidden shrink-0">
              <div className="flex items-center gap-3 px-4 py-2.5 bg-primary/10 border-b border-primary/20">
                <Sparkles className="h-4 w-4 text-primary shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-bold text-primary uppercase tracking-wide mr-2">Today's Challenge</span>
                  <span className="text-sm text-foreground">{dailyChallenge}</span>
                </div>
                <Button size="sm" onClick={acceptChallenge} className="h-7 text-xs gap-1 rounded-lg shrink-0">Accept <ChevronRight className="h-3 w-3" /></Button>
                <button onClick={dismissChallenge} className="text-xs text-muted-foreground hover:text-foreground transition-colors px-1 shrink-0">Skip</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Chat Area ── */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-3xl mx-auto flex flex-col gap-6">

            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center py-10 text-center space-y-5">
                {/* Hero icon — sun or moon */}
                <motion.div initial={{ scale:0.8, opacity:0 }} animate={{ scale:1, opacity:1 }} transition={{ duration:0.8 }}
                  className="w-28 h-28 rounded-full bg-primary/15 flex items-center justify-center border-4 border-primary/30 shadow-lg text-primary">
                  {isDark
                    ? <CrescentMoonIcon className="w-16 h-16" />
                    : <SwirlSunIcon className="w-16 h-16" />
                  }
                </motion.div>
                <motion.div initial={{ y:20, opacity:0 }} animate={{ y:0, opacity:1 }} transition={{ delay:0.3 }}>
                  <h2 className="text-3xl font-serif mb-1.5 text-foreground">Beyond the Easel</h2>
                  <p className="text-muted-foreground max-w-md text-sm">creativity has no limits — choose a prompt or dive right in.</p>
                </motion.div>

                {/* Style of the Week card */}
                <AnimatePresence>
                  {showStyleCard && (
                    <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, scale:0.95 }} transition={{ delay:0.4 }}
                      className="w-full max-w-lg bg-card/80 backdrop-blur-sm border border-border rounded-2xl p-4 text-left shadow-md relative">
                      <button onClick={dismissStyle} className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors"><X className="h-4 w-4" /></button>
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center shrink-0 text-primary mt-0.5">
                          <span className="text-lg">🎨</span>
                        </div>
                        <div className="flex-1 min-w-0 pr-4">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Style of the Week</span>
                            <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">{styleOfWeek.period}</span>
                          </div>
                          <h3 className="font-serif font-bold text-lg text-foreground leading-none mb-1">{styleOfWeek.name}</h3>
                          <p className="text-xs text-muted-foreground italic mb-2 leading-relaxed">"{styleOfWeek.quote}"</p>
                          <button onClick={learnStyle} className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline underline-offset-2 transition-colors">
                            Explore with Van Gogh <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                  {STARTER_PROMPTS.map((prompt, i) => (
                    <motion.button key={prompt} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.55 + i*0.1 }}
                      onClick={() => handleSend(prompt)} data-testid={`button-starter-prompt-${i}`}
                      className="p-3 text-sm text-left border border-border/50 rounded-xl bg-card/60 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all shadow-sm backdrop-blur-sm">
                      {prompt}
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            <AnimatePresence initial={false}>
              {messages.map((m) => (
                <motion.div key={m.id} initial={{ opacity:0, y:10, scale:0.98 }} animate={{ opacity:1, y:0, scale:1 }}
                  className={`flex w-full ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  {m.role === "user" ? (
                    <div className="max-w-[82%] sm:max-w-[72%] rounded-2xl rounded-tr-sm overflow-hidden bg-primary text-primary-foreground shadow-sm">
                      {m.imageBase64 && (
                        <img src={m.imageBase64} alt="Shared artwork" className="w-full max-h-52 object-contain bg-black/20" />
                      )}
                      {m.text && <p className="text-sm leading-relaxed whitespace-pre-wrap px-4 py-3">{m.text}</p>}
                    </div>
                  ) : (
                    <div className="max-w-[88%] sm:max-w-[80%] rounded-2xl rounded-tl-sm bg-card/85 backdrop-blur-sm border border-border shadow-md">
                      <div className="flex items-center gap-2 px-4 pt-3 pb-2 border-b border-border/40">
                        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0 text-primary">
                          {isDark
                            ? <CrescentMoonIcon className="w-4 h-4" />
                            : <SwirlSunIcon className="w-4 h-4" />
                          }
                        </div>
                        <span className="text-xs font-semibold text-primary">{config?.assistantName || "Vincent van Gogh"}</span>
                      </div>
                      <div className="px-4 py-3"><AssistantMessage text={stripCitations(m.text)} /></div>
                      <div className="px-4 pb-3 flex items-center gap-3 border-t border-border/30 pt-2">
                        <button onClick={() => saveToJournal(stripCitations(m.text))} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
                          <Bookmark className="h-3.5 w-3.5" /> Save to journal
                        </button>
                        {m.citations && m.citations.length > 0 && (
                          <Accordion type="single" collapsible className="flex-1">
                            <AccordionItem value="c" className="border-none">
                              <AccordionTrigger className="py-0 text-xs text-muted-foreground hover:text-primary hover:no-underline">
                                {m.citations.length} reference{m.citations.length !== 1 ? "s" : ""}
                              </AccordionTrigger>
                              <AccordionContent className="pt-2">
                                <ul className="list-disc pl-4 space-y-0.5 text-xs text-muted-foreground">
                                  {m.citations.map((c, i) => <li key={i}>{c.filename}</li>)}
                                </ul>
                              </AccordionContent>
                            </AccordionItem>
                          </Accordion>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {sendMessage.isPending && (
              <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} className="flex justify-start">
                <div className="rounded-2xl rounded-tl-sm bg-card/85 backdrop-blur-sm border border-border shadow-md">
                  <div className="flex items-center gap-2 px-4 pt-3 pb-2 border-b border-border/40">
                    <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                      {isDark ? <CrescentMoonIcon className="w-4 h-4" /> : <SwirlSunIcon className="w-4 h-4" />}
                    </div>
                    <span className="text-xs font-semibold text-primary">{config?.assistantName || "Vincent van Gogh"}</span>
                  </div>
                  <div className="px-4 py-3 flex gap-1.5 items-center">
                    <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay:"0ms" }} />
                    <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay:"150ms" }} />
                    <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay:"300ms" }} />
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} className="h-4" />
          </div>
        </div>

        {/* ── Joke callout ── */}
        <AnimatePresence>
          {joke && (
            <motion.div initial={{ opacity:0, y:50, rotate:-2 }} animate={{ opacity:1, y:0, rotate:0 }} exit={{ opacity:0, y:20, scale:0.9 }}
              className="absolute bottom-24 right-4 sm:right-8 max-w-sm bg-accent text-accent-foreground p-4 rounded-2xl shadow-xl border-2 border-accent-foreground/20 z-50 rounded-br-sm">
              <div className="flex justify-between items-start gap-2 mb-1">
                <span className="font-serif font-bold italic">Vincent says...</span>
                <button onClick={() => setJoke(null)}><X className="h-4 w-4" /></button>
              </div>
              <p className="text-sm">{joke}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Input ── */}
        <div className="flex-none p-4 bg-background/70 backdrop-blur-md border-t border-border transition-colors duration-500">
          <div className="max-w-3xl mx-auto">
            {/* Attachment chips */}
            <div className="flex flex-wrap gap-2 mb-2">
              {file && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-full">
                  <Paperclip className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground truncate max-w-[180px]">{file.name}</span>
                  <button onClick={() => { setFile(null); setFileId(null); }} className="text-muted-foreground hover:text-destructive"><X className="h-3 w-3" /></button>
                </div>
              )}
              {imageBase64 && (
                <div className="flex items-center gap-2 px-2 py-1 bg-primary/10 border border-primary/30 rounded-full">
                  <img src={imageBase64} alt="" className="h-5 w-5 rounded object-cover" />
                  <span className="text-xs text-primary font-medium truncate max-w-[150px]">{imageName}</span>
                  <button onClick={() => { setImageBase64(null); setImageName(""); }} className="text-primary/60 hover:text-destructive"><X className="h-3 w-3" /></button>
                </div>
              )}
            </div>
            <div className="flex gap-2 items-end">
              <div className="relative flex-1 bg-card/80 backdrop-blur-sm border border-border rounded-xl shadow-sm focus-within:ring-1 focus-within:ring-primary focus-within:border-primary transition-all">
                <Textarea value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(input); } }}
                  placeholder={imageBase64 ? "Add a note about your artwork, or send as-is…" : "Ask Vincent..."}
                  data-testid="input-message"
                  className="min-h-[52px] max-h-[200px] resize-none border-0 focus-visible:ring-0 rounded-xl bg-transparent py-3 pl-4 pr-24 text-sm"
                  disabled={sendMessage.isPending} />
                <div className="absolute right-2 bottom-2 flex items-center gap-1">
                  {/* Image upload button */}
                  <input type="file" id="image-upload-bar" className="hidden" accept="image/*" disabled={sendMessage.isPending}
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageFile(f); e.target.value = ""; }} />
                  <label htmlFor="image-upload-bar" className={`p-2 flex items-center justify-center rounded-lg cursor-pointer transition-colors ${imageBase64 ? "text-primary" : "hover:bg-muted text-muted-foreground hover:text-foreground"}`} title="Share artwork">
                    <ImagePlus className="h-4 w-4" />
                  </label>
                  {/* Doc upload button */}
                  <input type="file" id="file-upload" className="hidden" accept=".pdf,.txt,.docx" onChange={handleFileUpload} disabled={isUploading || sendMessage.isPending} />
                  <label htmlFor="file-upload" className={`p-2 flex items-center justify-center rounded-lg cursor-pointer transition-colors ${isUploading ? "opacity-50" : "hover:bg-muted text-muted-foreground hover:text-foreground"}`} title="Attach document">
                    <Paperclip className="h-4 w-4" />
                  </label>
                </div>
              </div>
              <Button onClick={() => handleSend(input)} disabled={(!input.trim() && !file && !imageBase64) || sendMessage.isPending || isUploading}
                size="icon" data-testid="button-send" className="h-[52px] w-[52px] rounded-xl shrink-0 shadow-md shadow-primary/20">
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Artwork Side Tab ── */}
      <div className="absolute left-0 top-1/2 -translate-y-1/2 z-30 flex items-stretch">
        <AnimatePresence>
          {showArtworkTab && (
            <motion.div initial={{ width:0, opacity:0 }} animate={{ width:288, opacity:1 }} exit={{ width:0, opacity:0 }}
              transition={{ type:"spring", damping:28, stiffness:260 }}
              className="flex flex-col overflow-hidden bg-background/95 backdrop-blur-lg border-r border-t border-b border-border shadow-2xl rounded-r-2xl"
              style={{ height:"auto", maxHeight:"80vh" }}
              onDragOver={(e) => { e.preventDefault(); setIsDraggingImage(true); }}
              onDragLeave={() => setIsDraggingImage(false)}
              onDrop={(e) => { e.preventDefault(); setIsDraggingImage(false); const f = e.dataTransfer.files[0]; if (f) handleImageFile(f); }}>
              <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
                <div className="flex items-center gap-2">
                  <UploadCloud className="h-4 w-4 text-primary" />
                  <span className="font-semibold text-sm">Share Artwork</span>
                </div>
                <button onClick={() => setShowArtworkTab(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-4 overflow-y-auto">
                {imageBase64 ? (
                  <div className="flex flex-col gap-3">
                    <div className="relative rounded-xl overflow-hidden border-2 border-primary shadow-md">
                      <img src={imageBase64} alt="Your artwork" className="w-full max-h-48 object-contain bg-muted" />
                      <button onClick={() => { setImageBase64(null); setImageName(""); }}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/50 flex items-center justify-center text-white hover:bg-black/70 transition-colors">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground truncate font-medium">{imageName}</p>
                    <Button size="sm" onClick={() => { setShowArtworkTab(false); handleSend(""); }}
                      className="w-full gap-1.5 text-xs rounded-lg">
                      <Send className="h-3.5 w-3.5" /> Get Van Gogh's Feedback
                    </Button>
                    <p className="text-[10px] text-muted-foreground text-center">Or type a note below before sending</p>
                  </div>
                ) : (
                  <label htmlFor="artwork-upload-tab"
                    className={`flex flex-col items-center justify-center gap-3 border-2 border-dashed rounded-xl py-8 px-4 cursor-pointer transition-all ${isDraggingImage ? "border-primary bg-primary/10 scale-[1.01]" : "border-border/60 bg-card/40 hover:border-primary/50 hover:bg-card/60"}`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${isDraggingImage ? "bg-primary/20 text-primary" : "bg-primary/10 text-primary"}`}>
                      <UploadCloud className="h-5 w-5" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold text-foreground">Drop your artwork</p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">or click to browse<br />Van Gogh will critique it</p>
                    </div>
                    <input id="artwork-upload-tab" type="file" accept="image/*" className="hidden"
                      onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageFile(f); e.target.value = ""; }} />
                  </label>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* The pull tab handle */}
        <button onClick={() => setShowArtworkTab(v => !v)}
          className={`flex flex-col items-center justify-center gap-1.5 w-8 py-5 rounded-r-xl border-y border-r border-border shadow-lg transition-all duration-200 ${showArtworkTab ? "bg-primary text-primary-foreground border-primary" : "bg-background/90 backdrop-blur-sm hover:bg-primary/10 text-muted-foreground hover:text-primary"}`}
          title="Share artwork">
          <ImagePlus className="h-4 w-4" />
          <span className="text-[9px] font-semibold tracking-wide" style={{ writingMode:"vertical-rl", textOrientation:"mixed", transform:"rotate(180deg)" }}>
            ARTWORK
          </span>
          {showArtworkTab ? <ChevronLeft className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        </button>
      </div>

      {/* ── Journal Panel ── */}
      <AnimatePresence>
        {showJournal && (
          <motion.aside initial={{ x:"100%" }} animate={{ x:0 }} exit={{ x:"100%" }} transition={{ type:"spring", damping:28, stiffness:260 }}
            className="relative z-20 flex flex-col w-full max-w-xs border-l border-border bg-background/90 backdrop-blur-lg shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-primary" /><h2 className="font-semibold text-sm">My Artwork Journal</h2></div>
              <button onClick={() => setShowJournal(false)} className="text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {journal.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-center gap-2">
                  <Bookmark className="h-8 w-8 text-muted-foreground/40" />
                  <p className="text-xs text-muted-foreground">No entries yet. Click "Save to journal" on any response.</p>
                </div>
              ) : journal.map(entry => (
                <motion.div key={entry.id} initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }} className="bg-card border border-border rounded-xl p-3 shadow-sm group">
                  <p className="text-xs text-foreground leading-relaxed line-clamp-5">{entry.text}</p>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/50">
                    <span className="text-[10px] text-muted-foreground">{entry.savedAt}</span>
                    <button onClick={() => removeFromJournal(entry.id)} className="text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="p-4 border-t border-border">
              <p className="text-[10px] text-muted-foreground text-center">{journal.length} saved {journal.length === 1 ? "entry" : "entries"} · stored locally</p>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
