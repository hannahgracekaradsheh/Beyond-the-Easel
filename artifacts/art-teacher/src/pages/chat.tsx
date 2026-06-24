import React, { useState, useRef, useEffect } from "react";
import { useGetConfig, useSendMessage } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send, Paperclip, Moon, Sun, X, Palette,
  BookOpen, Bookmark, Trash2, Sparkles, ChevronRight, Flame,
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

// ─── Types ────────────────────────────────────────────────────────────────────

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
  citations?: { filename: string; index: number }[];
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

const mk = (
  light: Omit<PaletteMode, "swirl1" | "swirl2" | "swirl3"> & { swirl1: string; swirl2: string; swirl3: string },
  dark: Omit<PaletteMode, "swirl1" | "swirl2" | "swirl3"> & { swirl1: string; swirl2: string; swirl3: string }
): { light: PaletteMode; dark: PaletteMode } => ({ light, dark });

const PALETTES: PaletteEntry[] = [
  {
    id: "pink", label: "Rose", swatch: "#f472b6",
    ...mk(
      { background:"340 80% 94%", border:"340 30% 82%", input:"340 20% 88%", ring:"340 80% 55%", primary:"340 80% 55%", "primary-foreground":"0 0% 100%", secondary:"55 100% 78%", "secondary-foreground":"220 45% 15%", muted:"340 30% 90%", sidebar:"340 50% 92%", "sidebar-border":"340 30% 82%", "sidebar-primary":"340 80% 55%", "sidebar-ring":"340 80% 55%", "sidebar-accent":"340 20% 88%", swirl1:"#f472b6", swirl2:"#e879a0", swirl3:"#fbcfe8" },
      { background:"340 55% 7%", border:"340 35% 18%", input:"340 30% 14%", ring:"340 80% 60%", primary:"340 80% 60%", "primary-foreground":"0 0% 100%", secondary:"340 40% 18%", "secondary-foreground":"340 20% 85%", muted:"340 35% 13%", sidebar:"340 50% 6%", "sidebar-border":"340 35% 18%", "sidebar-primary":"340 80% 60%", "sidebar-ring":"340 80% 60%", "sidebar-accent":"340 30% 14%", swirl1:"#be185d", swirl2:"#9d174d", swirl3:"#4c0519" }
    ),
  },
  {
    id: "lavender", label: "Lavender", swatch: "#a78bfa",
    ...mk(
      { background:"265 60% 94%", border:"265 25% 82%", input:"265 20% 88%", ring:"265 70% 58%", primary:"265 70% 58%", "primary-foreground":"0 0% 100%", secondary:"55 100% 78%", "secondary-foreground":"220 45% 15%", muted:"265 25% 90%", sidebar:"265 45% 92%", "sidebar-border":"265 25% 82%", "sidebar-primary":"265 70% 58%", "sidebar-ring":"265 70% 58%", "sidebar-accent":"265 20% 88%", swirl1:"#a78bfa", swirl2:"#7c3aed", swirl3:"#ddd6fe" },
      { background:"265 55% 6%", border:"265 35% 17%", input:"265 30% 13%", ring:"265 75% 65%", primary:"265 75% 65%", "primary-foreground":"0 0% 100%", secondary:"265 35% 17%", "secondary-foreground":"265 20% 85%", muted:"265 35% 12%", sidebar:"265 50% 5%", "sidebar-border":"265 35% 17%", "sidebar-primary":"265 75% 65%", "sidebar-ring":"265 75% 65%", "sidebar-accent":"265 30% 13%", swirl1:"#6d28d9", swirl2:"#4c1d95", swirl3:"#2e1065" }
    ),
  },
  {
    id: "mint", label: "Mint", swatch: "#34d399",
    ...mk(
      { background:"158 55% 92%", border:"158 25% 80%", input:"158 20% 87%", ring:"158 65% 38%", primary:"158 65% 38%", "primary-foreground":"0 0% 100%", secondary:"55 100% 78%", "secondary-foreground":"220 45% 15%", muted:"158 25% 88%", sidebar:"158 45% 90%", "sidebar-border":"158 25% 80%", "sidebar-primary":"158 65% 38%", "sidebar-ring":"158 65% 38%", "sidebar-accent":"158 20% 87%", swirl1:"#34d399", swirl2:"#059669", swirl3:"#a7f3d0" },
      { background:"158 50% 5%", border:"158 35% 15%", input:"158 30% 11%", ring:"158 70% 45%", primary:"158 70% 45%", "primary-foreground":"0 0% 100%", secondary:"158 35% 14%", "secondary-foreground":"158 20% 80%", muted:"158 35% 10%", sidebar:"158 50% 4%", "sidebar-border":"158 35% 15%", "sidebar-primary":"158 70% 45%", "sidebar-ring":"158 70% 45%", "sidebar-accent":"158 30% 11%", swirl1:"#065f46", swirl2:"#064e3b", swirl3:"#022c22" }
    ),
  },
  {
    id: "sky", label: "Sky", swatch: "#38bdf8",
    ...mk(
      { background:"200 80% 93%", border:"200 30% 80%", input:"200 20% 87%", ring:"200 85% 45%", primary:"200 85% 45%", "primary-foreground":"0 0% 100%", secondary:"55 100% 78%", "secondary-foreground":"220 45% 15%", muted:"200 25% 88%", sidebar:"200 55% 91%", "sidebar-border":"200 30% 80%", "sidebar-primary":"200 85% 45%", "sidebar-ring":"200 85% 45%", "sidebar-accent":"200 20% 87%", swirl1:"#38bdf8", swirl2:"#0ea5e9", swirl3:"#bae6fd" },
      { background:"210 70% 5%", border:"210 40% 15%", input:"210 35% 11%", ring:"200 85% 50%", primary:"200 85% 50%", "primary-foreground":"0 0% 100%", secondary:"210 40% 13%", "secondary-foreground":"200 20% 80%", muted:"210 40% 10%", sidebar:"210 65% 4%", "sidebar-border":"210 40% 15%", "sidebar-primary":"200 85% 50%", "sidebar-ring":"200 85% 50%", "sidebar-accent":"210 35% 11%", swirl1:"#0c4a6e", swirl2:"#082f49", swirl3:"#0a1628" }
    ),
  },
  {
    id: "peach", label: "Peach", swatch: "#fb923c",
    ...mk(
      { background:"24 90% 94%", border:"24 35% 82%", input:"24 25% 88%", ring:"24 90% 55%", primary:"24 90% 55%", "primary-foreground":"0 0% 100%", secondary:"55 100% 78%", "secondary-foreground":"220 45% 15%", muted:"24 30% 90%", sidebar:"24 55% 92%", "sidebar-border":"24 35% 82%", "sidebar-primary":"24 90% 55%", "sidebar-ring":"24 90% 55%", "sidebar-accent":"24 25% 88%", swirl1:"#fb923c", swirl2:"#f97316", swirl3:"#fed7aa" },
      { background:"24 60% 7%", border:"24 40% 18%", input:"24 35% 13%", ring:"24 90% 60%", primary:"24 90% 60%", "primary-foreground":"0 0% 100%", secondary:"24 40% 17%", "secondary-foreground":"24 20% 85%", muted:"24 35% 12%", sidebar:"24 55% 6%", "sidebar-border":"24 40% 18%", "sidebar-primary":"24 90% 60%", "sidebar-ring":"24 90% 60%", "sidebar-accent":"24 35% 13%", swirl1:"#9a3412", swirl2:"#7c2d12", swirl3:"#431407" }
    ),
  },
  {
    id: "sunset", label: "Sunset", swatch: "#f43f5e",
    ...mk(
      { background:"350 85% 94%", border:"350 35% 82%", input:"350 25% 88%", ring:"350 85% 52%", primary:"350 85% 52%", "primary-foreground":"0 0% 100%", secondary:"35 100% 72%", "secondary-foreground":"220 45% 15%", muted:"350 30% 90%", sidebar:"350 55% 92%", "sidebar-border":"350 35% 82%", "sidebar-primary":"350 85% 52%", "sidebar-ring":"350 85% 52%", "sidebar-accent":"350 25% 88%", swirl1:"#f43f5e", swirl2:"#fb923c", swirl3:"#fda4af" },
      { background:"350 60% 7%", border:"350 38% 18%", input:"350 32% 13%", ring:"350 85% 60%", primary:"350 85% 60%", "primary-foreground":"0 0% 100%", secondary:"350 38% 17%", "secondary-foreground":"350 20% 85%", muted:"350 35% 12%", sidebar:"350 55% 6%", "sidebar-border":"350 38% 18%", "sidebar-primary":"350 85% 60%", "sidebar-ring":"350 85% 60%", "sidebar-accent":"350 32% 13%", swirl1:"#9f1239", swirl2:"#881337", swirl3:"#4c0519" }
    ),
  },
  {
    id: "amber", label: "Amber", swatch: "#f59e0b",
    ...mk(
      { background:"43 95% 92%", border:"43 40% 80%", input:"43 30% 87%", ring:"43 95% 45%", primary:"43 95% 45%", "primary-foreground":"220 45% 10%", secondary:"55 100% 78%", "secondary-foreground":"220 45% 15%", muted:"43 35% 88%", sidebar:"43 60% 90%", "sidebar-border":"43 40% 80%", "sidebar-primary":"43 95% 45%", "sidebar-ring":"43 95% 45%", "sidebar-accent":"43 30% 87%", swirl1:"#f59e0b", swirl2:"#d97706", swirl3:"#fde68a" },
      { background:"43 60% 6%", border:"43 40% 16%", input:"43 35% 12%", ring:"43 95% 55%", primary:"43 95% 55%", "primary-foreground":"220 45% 10%", secondary:"43 38% 16%", "secondary-foreground":"43 25% 85%", muted:"43 35% 11%", sidebar:"43 55% 5%", "sidebar-border":"43 40% 16%", "sidebar-primary":"43 95% 55%", "sidebar-ring":"43 95% 55%", "sidebar-accent":"43 35% 12%", swirl1:"#92400e", swirl2:"#78350f", swirl3:"#451a03" }
    ),
  },
  {
    id: "forest", label: "Forest", swatch: "#22c55e",
    ...mk(
      { background:"142 50% 91%", border:"142 25% 79%", input:"142 18% 86%", ring:"142 60% 34%", primary:"142 60% 34%", "primary-foreground":"0 0% 100%", secondary:"55 100% 78%", "secondary-foreground":"220 45% 15%", muted:"142 22% 87%", sidebar:"142 40% 90%", "sidebar-border":"142 25% 79%", "sidebar-primary":"142 60% 34%", "sidebar-ring":"142 60% 34%", "sidebar-accent":"142 18% 86%", swirl1:"#22c55e", swirl2:"#16a34a", swirl3:"#bbf7d0" },
      { background:"142 55% 5%", border:"142 38% 14%", input:"142 30% 10%", ring:"142 65% 42%", primary:"142 65% 42%", "primary-foreground":"0 0% 100%", secondary:"142 35% 13%", "secondary-foreground":"142 20% 80%", muted:"142 35% 9%", sidebar:"142 52% 4%", "sidebar-border":"142 38% 14%", "sidebar-primary":"142 65% 42%", "sidebar-ring":"142 65% 42%", "sidebar-accent":"142 30% 10%", swirl1:"#14532d", swirl2:"#052e16", swirl3:"#011a0a" }
    ),
  },
  {
    id: "ocean", label: "Ocean", swatch: "#06b6d4",
    ...mk(
      { background:"188 75% 92%", border:"188 28% 79%", input:"188 20% 86%", ring:"188 80% 38%", primary:"188 80% 38%", "primary-foreground":"0 0% 100%", secondary:"55 100% 78%", "secondary-foreground":"220 45% 15%", muted:"188 24% 87%", sidebar:"188 50% 90%", "sidebar-border":"188 28% 79%", "sidebar-primary":"188 80% 38%", "sidebar-ring":"188 80% 38%", "sidebar-accent":"188 20% 86%", swirl1:"#06b6d4", swirl2:"#0891b2", swirl3:"#a5f3fc" },
      { background:"188 65% 5%", border:"188 40% 14%", input:"188 32% 10%", ring:"188 80% 48%", primary:"188 80% 48%", "primary-foreground":"0 0% 100%", secondary:"188 35% 13%", "secondary-foreground":"188 20% 80%", muted:"188 35% 9%", sidebar:"188 60% 4%", "sidebar-border":"188 40% 14%", "sidebar-primary":"188 80% 48%", "sidebar-ring":"188 80% 48%", "sidebar-accent":"188 32% 10%", swirl1:"#155e75", swirl2:"#164e63", swirl3:"#042f45" }
    ),
  },
  {
    id: "slate", label: "Slate", swatch: "#94a3b8",
    ...mk(
      { background:"215 25% 92%", border:"215 18% 78%", input:"215 14% 86%", ring:"215 60% 48%", primary:"215 60% 48%", "primary-foreground":"0 0% 100%", secondary:"55 100% 78%", "secondary-foreground":"220 45% 15%", muted:"215 16% 87%", sidebar:"215 22% 90%", "sidebar-border":"215 18% 78%", "sidebar-primary":"215 60% 48%", "sidebar-ring":"215 60% 48%", "sidebar-accent":"215 14% 86%", swirl1:"#94a3b8", swirl2:"#64748b", swirl3:"#cbd5e1" },
      { background:"215 30% 7%", border:"215 22% 17%", input:"215 20% 13%", ring:"215 65% 55%", primary:"215 65% 55%", "primary-foreground":"0 0% 100%", secondary:"215 25% 16%", "secondary-foreground":"215 15% 82%", muted:"215 22% 12%", sidebar:"215 30% 6%", "sidebar-border":"215 22% 17%", "sidebar-primary":"215 65% 55%", "sidebar-ring":"215 65% 55%", "sidebar-accent":"215 20% 13%", swirl1:"#334155", swirl2:"#1e293b", swirl3:"#0f172a" }
    ),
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
    elements.push(
      <ul key={key++} className="list-disc pl-5 space-y-1 my-2 text-sm">
        {ulItems.map((item, i) => <li key={i}>{renderInline(item)}</li>)}
      </ul>
    );
    ulItems = [];
  };
  const flushOl = () => {
    if (!olItems.length) return;
    elements.push(
      <ol key={key++} className="list-decimal pl-5 space-y-1 my-2 text-sm">
        {olItems.map((item, i) => <li key={i}>{renderInline(item)}</li>)}
      </ol>
    );
    olItems = [];
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) { flushUl(); flushOl(); continue; }

    if (/^#{1,3}\s/.test(line)) {
      flushUl(); flushOl();
      const headingText = line.replace(/^#+\s*/, "");
      elements.push(
        <p key={key++} className="font-bold text-primary text-sm mt-3 mb-0.5 tracking-wide uppercase">
          {renderInline(headingText)}
        </p>
      );
    } else if (/^[-*•]\s/.test(line)) {
      flushOl();
      ulItems.push(line.replace(/^[-*•]\s+/, ""));
    } else if (/^\d+[.)]\s/.test(line)) {
      flushUl();
      olItems.push(line.replace(/^\d+[.)]\s+/, ""));
    } else {
      flushUl(); flushOl();
      elements.push(
        <p key={key++} className="text-sm leading-relaxed">
          {renderInline(line)}
        </p>
      );
    }
  }
  flushUl(); flushOl();

  return <div className="space-y-1.5">{elements}</div>;
}

// ─── Streak helpers ───────────────────────────────────────────────────────────

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function loadStreakDates(): string[] {
  try { return JSON.parse(localStorage.getItem("art-teacher-streak") ?? "[]"); }
  catch { return []; }
}

function saveStreakDate() {
  const dates = loadStreakDates();
  const today = todayStr();
  if (!dates.includes(today)) {
    const updated = [...dates, today];
    localStorage.setItem("art-teacher-streak", JSON.stringify(updated));
    return updated;
  }
  return dates;
}

function calcStreak(dates: string[]): number {
  if (!dates.length) return 0;
  const sorted = [...new Set(dates)].sort().reverse();
  let streak = 0;
  let cursor = new Date();
  cursor.setHours(0,0,0,0);
  for (const d of sorted) {
    const diff = Math.round((cursor.getTime() - new Date(d).getTime()) / 86400000);
    if (diff > 1) break;
    streak++;
    cursor = new Date(d);
  }
  return streak;
}

// ─── Challenge & prompts ──────────────────────────────────────────────────────

const DAILY_CHALLENGES = [
  "Paint a self-portrait using only 3 colors — no more, no less. Start right now.",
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

function getDailyChallenge() {
  const day = Math.floor(Date.now() / 86400000);
  return DAILY_CHALLENGES[day % DAILY_CHALLENGES.length];
}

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
  try { return JSON.parse(localStorage.getItem("art-teacher-journal") ?? "[]"); }
  catch { return []; }
}

function challengeDismissedToday() {
  return sessionStorage.getItem("challenge-dismissed") === "true";
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Chat() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileId, setFileId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [previousResponseId, setPreviousResponseId] = useState<string | null>(null);
  const [joke, setJoke] = useState<string | null>(null);
  const [badges, setBadges] = useState<BadgeItem[]>(INITIAL_BADGES);
  const [showPalettePicker, setShowPalettePicker] = useState(false);
  const [showJournal, setShowJournal] = useState(false);
  const [journal, setJournal] = useState<JournalEntry[]>(loadJournal);
  const [showChallenge, setShowChallenge] = useState(!challengeDismissedToday());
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
  const streak = calcStreak(streakDates);

  useEffect(() => {
    applyPalette(activePalette, isDark);
    localStorage.setItem("art-teacher-palette", activePaletteId);
  }, [activePaletteId, isDark]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, joke]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (paletteRef.current && !paletteRef.current.contains(e.target as Node))
        setShowPalettePicker(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    let nb = [...badges]; let changed = false;
    if (messages.length > 0 && !nb[0].earned) { nb[0].earned = true; changed = true; showBadgeToast(nb[0]); }
    const userMsgs = messages.filter(m => m.role === "user");
    if (userMsgs.length >= 5 && !nb[3].earned) { nb[3].earned = true; changed = true; showBadgeToast(nb[3]); }
    const txt = userMsgs.map(m => m.text.toLowerCase()).join(" ");
    if (txt.includes("challenge") && !nb[1].earned) { nb[1].earned = true; changed = true; showBadgeToast(nb[1]); }
    if ((txt.includes("style") || txt.includes("impressionism")) && !nb[2].earned) { nb[2].earned = true; changed = true; showBadgeToast(nb[2]); }
    if (changed) setBadges(nb);
  }, [messages]);

  const showBadgeToast = (badge: BadgeItem) =>
    toast({ title: "Badge Earned!", description: `${badge.icon} ${badge.name}` });

  const dismissChallenge = () => { sessionStorage.setItem("challenge-dismissed","true"); setShowChallenge(false); };

  const acceptChallenge = () => {
    const updated = saveStreakDate();
    setStreakDates(updated);
    dismissChallenge();
    handleSend(`I accept today's challenge: "${dailyChallenge}" — help me get started!`);
  };

  const saveToJournal = (text: string) => {
    const entry: JournalEntry = { id: Math.random().toString(36).substring(7), text: text.slice(0,600), savedAt: new Date().toLocaleString() };
    const updated = [entry, ...journal];
    setJournal(updated);
    localStorage.setItem("art-teacher-journal", JSON.stringify(updated));
    toast({ title: "Saved to journal" });
  };

  const removeFromJournal = (id: string) => {
    const updated = journal.filter(e => e.id !== id);
    setJournal(updated);
    localStorage.setItem("art-teacher-journal", JSON.stringify(updated));
  };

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

  const handleSend = (text: string) => {
    if (!text.trim() && !file) return;
    const uid = Math.random().toString(36).substring(7);
    setMessages(prev => [...prev, { id: uid, role: "user", text }]);
    setInput("");
    sendMessage.mutate(
      { data: { message: text, previousResponseId, fileId } },
      {
        onSuccess: (data) => {
          setMessages(prev => [...prev, { id: data.responseId, role: "assistant", text: data.text, citations: data.citations }]);
          setPreviousResponseId(data.responseId);
          if (data.joke) { setJoke(data.joke); setTimeout(() => setJoke(null), 8000); }
          setFile(null); setFileId(null);
        },
        onError: () => toast({ title: "Error sending message", variant: "destructive" }),
      }
    );
  };

  const stripCitations = (text: string) => text.replace(/【\d+†source】/g, "");

  return (
    <div className="flex h-[100dvh] w-full relative overflow-hidden bg-background transition-colors duration-500">
      <SwirlBackground color1={activeSwirlColors.swirl1} color2={activeSwirlColors.swirl2} color3={activeSwirlColors.swirl3} />

      <div className="relative flex flex-col flex-1 min-w-0 z-10">

        {/* ── Header ── */}
        <header className="flex-none p-4 flex items-center justify-between border-b border-border/50 bg-background/70 backdrop-blur-md transition-colors duration-500">
          <div>
            <h1 className="text-2xl font-bold font-serif text-primary tracking-tight">Beyond the Easel</h1>
            <p className="text-sm text-muted-foreground">with {config?.assistantName || "Van Gogh AI"} — creativity has no limits!</p>
          </div>
          <div className="flex items-center gap-2">
            {/* Streak */}
            {streak > 0 && (
              <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                <Flame className="h-3.5 w-3.5" /> {streak} day{streak !== 1 ? "s" : ""} streak
              </div>
            )}
            {/* Badges */}
            <div className="hidden sm:flex items-center gap-1.5 mr-1">
              {badges.map(b => (
                <Badge key={b.id} variant={b.earned ? "default" : "outline"}
                  className={`text-xs transition-all duration-300 ${!b.earned && "opacity-35 grayscale"}`}>
                  {b.icon}
                </Badge>
              ))}
            </div>

            {/* Journal */}
            <Button variant="ghost" size="icon" onClick={() => setShowJournal(v => !v)}
              data-testid="button-journal" title="My Artwork Journal"
              className={showJournal ? "bg-primary/10 text-primary" : ""}>
              <BookOpen className="h-5 w-5" />
            </Button>

            {/* Palette picker */}
            <div ref={paletteRef} className="relative">
              <Button variant="ghost" size="icon" onClick={() => setShowPalettePicker(v => !v)}
                data-testid="button-palette-picker" title="Change color theme">
                <Palette className="h-5 w-5" />
              </Button>
              <AnimatePresence>
                {showPalettePicker && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: -4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-11 z-50 bg-card border border-border rounded-2xl shadow-xl p-4 min-w-[220px]"
                  >
                    <p className="text-xs font-semibold text-muted-foreground mb-3">Color theme</p>
                    <div className="grid grid-cols-5 gap-2">
                      {PALETTES.map(p => (
                        <button key={p.id} data-testid={`button-palette-${p.id}`}
                          onClick={() => { setActivePaletteId(p.id); setShowPalettePicker(false); }}
                          title={p.label}
                          className="flex flex-col items-center gap-1 group"
                        >
                          <span
                            className={`w-8 h-8 rounded-full shadow-sm ring-2 transition-all ${
                              activePaletteId === p.id
                                ? "ring-foreground scale-110"
                                : "ring-transparent group-hover:ring-foreground/40 group-hover:scale-105"
                            }`}
                            style={{ backgroundColor: p.swatch }}
                          />
                          <span className="text-[9px] text-muted-foreground leading-none">{p.label}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dark mode */}
            <Button variant="ghost" size="icon" onClick={() => setTheme(isDark ? "light" : "dark")} data-testid="button-theme-toggle">
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
          </div>
        </header>

        {/* ── Daily Challenge Banner ── */}
        <AnimatePresence>
          {showChallenge && (
            <motion.div initial={{ height:0, opacity:0 }} animate={{ height:"auto", opacity:1 }} exit={{ height:0, opacity:0 }} transition={{ duration:0.3 }} className="overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-2.5 bg-primary/10 border-b border-primary/20 backdrop-blur-sm">
                <Sparkles className="h-4 w-4 text-primary shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-semibold text-primary uppercase tracking-wide mr-2">Today's Challenge</span>
                  <span className="text-sm text-foreground">{dailyChallenge}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button size="sm" onClick={acceptChallenge} data-testid="button-accept-challenge" className="h-7 text-xs gap-1 rounded-lg">
                    Accept <ChevronRight className="h-3 w-3" />
                  </Button>
                  <button onClick={dismissChallenge} data-testid="button-skip-challenge" className="text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1">
                    Skip
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Chat Area ── */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-3xl mx-auto flex flex-col gap-6">

            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-center space-y-6">
                <motion.div initial={{ scale:0.8, opacity:0 }} animate={{ scale:1, opacity:1 }} transition={{ duration:0.8 }}
                  className="w-28 h-28 rounded-full bg-primary/20 flex items-center justify-center border-4 border-primary/40 shadow-lg">
                  <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
                    <path d="M40 10 Q60 25 60 40 Q60 60 40 70 Q20 60 20 40 Q20 25 40 10Z" fill="currentColor" className="text-primary/40" />
                    <path d="M40 18 Q55 30 55 40 Q55 55 40 63 Q25 55 25 40 Q25 30 40 18Z" fill="currentColor" className="text-primary/25" />
                    <circle cx="40" cy="40" r="8" fill="currentColor" className="text-primary/60" />
                  </svg>
                </motion.div>
                <motion.div initial={{ y:20, opacity:0 }} animate={{ y:0, opacity:1 }} transition={{ delay:0.3 }}>
                  <h2 className="text-3xl font-serif mb-2 text-foreground">Beyond the Easel</h2>
                  <p className="text-muted-foreground max-w-md">creativity has no limits — choose a prompt or dive right in.</p>
                </motion.div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 w-full">
                  {STARTER_PROMPTS.map((prompt, i) => (
                    <motion.button key={prompt} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.5 + i*0.1 }}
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
                    <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm bg-secondary text-secondary-foreground">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.text}</p>
                    </div>
                  ) : (
                    <div className="max-w-[85%] sm:max-w-[78%] rounded-2xl rounded-tl-sm bg-card/85 backdrop-blur-sm border border-border shadow-md">
                      {/* Response header */}
                      <div className="flex items-center gap-2 px-4 pt-3 pb-1 border-b border-border/40">
                        <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                          <svg viewBox="0 0 20 20" className="w-3 h-3" fill="none">
                            <path d="M10 2 Q15 6 15 10 Q15 15 10 18 Q5 15 5 10 Q5 6 10 2Z" fill="currentColor" className="text-primary" />
                          </svg>
                        </div>
                        <span className="text-xs font-semibold text-primary">{config?.assistantName || "Van Gogh AI"}</span>
                      </div>
                      {/* Body */}
                      <div className="px-4 py-3">
                        <AssistantMessage text={stripCitations(m.text)} />
                      </div>
                      {/* Footer */}
                      <div className="px-4 pb-3 flex items-center gap-3">
                        <button onClick={() => saveToJournal(stripCitations(m.text))}
                          data-testid={`button-save-journal-${m.id}`}
                          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
                          <Bookmark className="h-3.5 w-3.5" /> Save to journal
                        </button>
                        {m.citations && m.citations.length > 0 && (
                          <Accordion type="single" collapsible className="flex-1">
                            <AccordionItem value="citations" className="border-none">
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
                <div className="bg-card/80 backdrop-blur-sm border border-border rounded-2xl rounded-tl-sm shadow-md">
                  <div className="flex items-center gap-2 px-4 pt-3 pb-1 border-b border-border/40">
                    <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center">
                      <svg viewBox="0 0 20 20" className="w-3 h-3" fill="none">
                        <path d="M10 2 Q15 6 15 10 Q15 15 10 18 Q5 15 5 10 Q5 6 10 2Z" fill="currentColor" className="text-primary" />
                      </svg>
                    </div>
                    <span className="text-xs font-semibold text-primary">{config?.assistantName || "Van Gogh AI"}</span>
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
                <button onClick={() => setJoke(null)} className="text-accent-foreground/60 hover:text-accent-foreground"><X className="h-4 w-4" /></button>
              </div>
              <p className="text-sm">{joke}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Input Area ── */}
        <div className="flex-none p-4 bg-background/70 backdrop-blur-md border-t border-border transition-colors duration-500">
          <div className="max-w-3xl mx-auto">
            {file && (
              <div className="flex items-center gap-2 mb-2 px-3 py-1.5 bg-muted rounded-full w-fit">
                <Paperclip className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground truncate max-w-[200px]">{file.name}</span>
                <button onClick={() => { setFile(null); setFileId(null); }} className="text-muted-foreground hover:text-destructive"><X className="h-3 w-3" /></button>
              </div>
            )}
            <div className="flex gap-2 items-end">
              <div className="relative flex-1 bg-card/80 backdrop-blur-sm border border-border rounded-xl shadow-sm focus-within:ring-1 focus-within:ring-primary focus-within:border-primary transition-all">
                <Textarea value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(input); } }}
                  placeholder="Ask your art teacher..." data-testid="input-message"
                  className="min-h-[52px] max-h-[200px] resize-none border-0 focus-visible:ring-0 rounded-xl bg-transparent py-3 pl-4 pr-12 text-sm"
                  disabled={sendMessage.isPending} />
                <div className="absolute right-2 bottom-2">
                  <input type="file" id="file-upload" className="hidden" accept=".pdf,.txt,.docx" onChange={handleFileUpload} disabled={isUploading || sendMessage.isPending} />
                  <label htmlFor="file-upload" className={`p-2 flex items-center justify-center rounded-lg cursor-pointer transition-colors ${isUploading ? "opacity-50" : "hover:bg-muted text-muted-foreground hover:text-foreground"}`}>
                    <Paperclip className="h-4 w-4" />
                  </label>
                </div>
              </div>
              <Button onClick={() => handleSend(input)} disabled={(!input.trim() && !file) || sendMessage.isPending || isUploading}
                size="icon" data-testid="button-send" className="h-[52px] w-[52px] rounded-xl shrink-0 shadow-md shadow-primary/20">
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Journal Panel ── */}
      <AnimatePresence>
        {showJournal && (
          <motion.aside initial={{ x:"100%" }} animate={{ x:0 }} exit={{ x:"100%" }} transition={{ type:"spring", damping:28, stiffness:260 }}
            className="relative z-20 flex flex-col w-full max-w-xs border-l border-border bg-background/90 backdrop-blur-lg shadow-2xl transition-colors duration-500"
            data-testid="panel-journal">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <h2 className="font-semibold text-sm">My Artwork Journal</h2>
              </div>
              <button onClick={() => setShowJournal(false)} className="text-muted-foreground hover:text-foreground transition-colors"><X className="h-4 w-4" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {journal.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-center gap-2">
                  <Bookmark className="h-8 w-8 text-muted-foreground/40" />
                  <p className="text-xs text-muted-foreground">No entries yet. Click "Save to journal" on any response to collect ideas here.</p>
                </div>
              ) : journal.map(entry => (
                <motion.div key={entry.id} initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }}
                  className="bg-card border border-border rounded-xl p-3 shadow-sm group" data-testid={`journal-entry-${entry.id}`}>
                  <p className="text-xs text-foreground leading-relaxed line-clamp-5">{entry.text}</p>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/50">
                    <span className="text-[10px] text-muted-foreground">{entry.savedAt}</span>
                    <button onClick={() => removeFromJournal(entry.id)} data-testid={`button-delete-journal-${entry.id}`}
                      className="text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100" title="Remove entry">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="p-4 border-t border-border">
              <p className="text-[10px] text-muted-foreground text-center">
                {journal.length} saved {journal.length === 1 ? "entry" : "entries"} · stored locally
              </p>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
