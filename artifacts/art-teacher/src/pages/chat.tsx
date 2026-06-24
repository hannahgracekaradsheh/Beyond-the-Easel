import React, { useState, useRef, useEffect } from "react";
import { useGetConfig, useSendMessage } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Paperclip, Moon, Sun, X, Palette, BookOpen, Bookmark, Trash2, Sparkles, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useTheme } from "@/components/theme-provider";
import { useToast } from "@/hooks/use-toast";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import SwirlBackground from "@/components/swirl-background";

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
  citations?: { filename: string; index: number }[];
};

type BadgeItem = {
  id: string;
  icon: string;
  name: string;
  earned: boolean;
};

type JournalEntry = {
  id: string;
  text: string;
  savedAt: string;
};

type PaletteId = "pink" | "lavender" | "mint" | "sky";

type PaletteMode = {
  background: string;
  border: string;
  input: string;
  ring: string;
  primary: string;
  "primary-foreground": string;
  secondary: string;
  "secondary-foreground": string;
  muted: string;
  sidebar: string;
  "sidebar-border": string;
  "sidebar-primary": string;
  "sidebar-ring": string;
  "sidebar-accent": string;
  swirl1: string;
  swirl2: string;
  swirl3: string;
};

type PaletteEntry = {
  id: PaletteId;
  label: string;
  swatch: string;
  light: PaletteMode;
  dark: PaletteMode;
};

const PALETTES: PaletteEntry[] = [
  {
    id: "pink",
    label: "Rose",
    swatch: "#f472b6",
    light: {
      background: "340 80% 94%",
      border: "340 30% 82%",
      input: "340 20% 88%",
      ring: "340 80% 55%",
      primary: "340 80% 55%",
      "primary-foreground": "0 0% 100%",
      secondary: "55 100% 78%",
      "secondary-foreground": "220 45% 15%",
      muted: "340 30% 90%",
      sidebar: "340 50% 92%",
      "sidebar-border": "340 30% 82%",
      "sidebar-primary": "340 80% 55%",
      "sidebar-ring": "340 80% 55%",
      "sidebar-accent": "340 20% 88%",
      swirl1: "#f472b6",
      swirl2: "#e879a0",
      swirl3: "#fbcfe8",
    },
    dark: {
      background: "340 55% 7%",
      border: "340 35% 18%",
      input: "340 30% 14%",
      ring: "340 80% 60%",
      primary: "340 80% 60%",
      "primary-foreground": "0 0% 100%",
      secondary: "340 40% 18%",
      "secondary-foreground": "340 20% 85%",
      muted: "340 35% 13%",
      sidebar: "340 50% 6%",
      "sidebar-border": "340 35% 18%",
      "sidebar-primary": "340 80% 60%",
      "sidebar-ring": "340 80% 60%",
      "sidebar-accent": "340 30% 14%",
      swirl1: "#be185d",
      swirl2: "#9d174d",
      swirl3: "#4c0519",
    },
  },
  {
    id: "lavender",
    label: "Lavender",
    swatch: "#a78bfa",
    light: {
      background: "265 60% 94%",
      border: "265 25% 82%",
      input: "265 20% 88%",
      ring: "265 70% 58%",
      primary: "265 70% 58%",
      "primary-foreground": "0 0% 100%",
      secondary: "55 100% 78%",
      "secondary-foreground": "220 45% 15%",
      muted: "265 25% 90%",
      sidebar: "265 45% 92%",
      "sidebar-border": "265 25% 82%",
      "sidebar-primary": "265 70% 58%",
      "sidebar-ring": "265 70% 58%",
      "sidebar-accent": "265 20% 88%",
      swirl1: "#a78bfa",
      swirl2: "#7c3aed",
      swirl3: "#ddd6fe",
    },
    dark: {
      background: "265 55% 6%",
      border: "265 35% 17%",
      input: "265 30% 13%",
      ring: "265 75% 65%",
      primary: "265 75% 65%",
      "primary-foreground": "0 0% 100%",
      secondary: "265 35% 17%",
      "secondary-foreground": "265 20% 85%",
      muted: "265 35% 12%",
      sidebar: "265 50% 5%",
      "sidebar-border": "265 35% 17%",
      "sidebar-primary": "265 75% 65%",
      "sidebar-ring": "265 75% 65%",
      "sidebar-accent": "265 30% 13%",
      swirl1: "#6d28d9",
      swirl2: "#4c1d95",
      swirl3: "#2e1065",
    },
  },
  {
    id: "mint",
    label: "Mint",
    swatch: "#34d399",
    light: {
      background: "158 55% 92%",
      border: "158 25% 80%",
      input: "158 20% 87%",
      ring: "158 65% 38%",
      primary: "158 65% 38%",
      "primary-foreground": "0 0% 100%",
      secondary: "55 100% 78%",
      "secondary-foreground": "220 45% 15%",
      muted: "158 25% 88%",
      sidebar: "158 45% 90%",
      "sidebar-border": "158 25% 80%",
      "sidebar-primary": "158 65% 38%",
      "sidebar-ring": "158 65% 38%",
      "sidebar-accent": "158 20% 87%",
      swirl1: "#34d399",
      swirl2: "#059669",
      swirl3: "#a7f3d0",
    },
    dark: {
      background: "158 50% 5%",
      border: "158 35% 15%",
      input: "158 30% 11%",
      ring: "158 70% 45%",
      primary: "158 70% 45%",
      "primary-foreground": "0 0% 100%",
      secondary: "158 35% 14%",
      "secondary-foreground": "158 20% 80%",
      muted: "158 35% 10%",
      sidebar: "158 50% 4%",
      "sidebar-border": "158 35% 15%",
      "sidebar-primary": "158 70% 45%",
      "sidebar-ring": "158 70% 45%",
      "sidebar-accent": "158 30% 11%",
      swirl1: "#065f46",
      swirl2: "#064e3b",
      swirl3: "#022c22",
    },
  },
  {
    id: "sky",
    label: "Sky",
    swatch: "#38bdf8",
    light: {
      background: "200 80% 93%",
      border: "200 30% 80%",
      input: "200 20% 87%",
      ring: "200 85% 45%",
      primary: "200 85% 45%",
      "primary-foreground": "0 0% 100%",
      secondary: "55 100% 78%",
      "secondary-foreground": "220 45% 15%",
      muted: "200 25% 88%",
      sidebar: "200 55% 91%",
      "sidebar-border": "200 30% 80%",
      "sidebar-primary": "200 85% 45%",
      "sidebar-ring": "200 85% 45%",
      "sidebar-accent": "200 20% 87%",
      swirl1: "#38bdf8",
      swirl2: "#0ea5e9",
      swirl3: "#bae6fd",
    },
    dark: {
      background: "210 70% 5%",
      border: "210 40% 15%",
      input: "210 35% 11%",
      ring: "200 85% 50%",
      primary: "200 85% 50%",
      "primary-foreground": "0 0% 100%",
      secondary: "210 40% 13%",
      "secondary-foreground": "200 20% 80%",
      muted: "210 40% 10%",
      sidebar: "210 65% 4%",
      "sidebar-border": "210 40% 15%",
      "sidebar-primary": "200 85% 50%",
      "sidebar-ring": "200 85% 50%",
      "sidebar-accent": "210 35% 11%",
      swirl1: "#0c4a6e",
      swirl2: "#082f49",
      swirl3: "#0a1628",
    },
  },
];

const CSS_VARS = [
  "background", "border", "input", "ring", "primary", "primary-foreground",
  "secondary", "secondary-foreground", "muted", "sidebar", "sidebar-border",
  "sidebar-primary", "sidebar-ring", "sidebar-accent",
] as const;

function applyPalette(palette: PaletteEntry, isDark: boolean) {
  const root = document.documentElement;
  const mode = isDark ? palette.dark : palette.light;
  CSS_VARS.forEach(k => root.style.setProperty(`--${k}`, mode[k]));
  root.style.setProperty("--card-border", mode.border);
  root.style.setProperty("--popover-border", mode.border);
}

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
  "Create a still life arrangement from 3 objects in the room, then paint it.",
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
  { id: "challenge", icon: "🌟", name: "Challenge Accepted", earned: false },
  { id: "style", icon: "🖌️", name: "Style Explorer", earned: false },
  { id: "fan", icon: "🌻", name: "Van Gogh Fan", earned: false },
];

function loadJournal(): JournalEntry[] {
  try { return JSON.parse(localStorage.getItem("art-teacher-journal") ?? "[]"); }
  catch { return []; }
}

function challengeDismissedToday() {
  return sessionStorage.getItem("challenge-dismissed") === "true";
}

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
  const [activePaletteId, setActivePaletteId] = useState<PaletteId>(() => {
    return (localStorage.getItem("art-teacher-palette") as PaletteId) ?? "pink";
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const paletteRef = useRef<HTMLDivElement>(null);

  const { data: config } = useGetConfig();
  const sendMessage = useSendMessage();

  const isDark = theme === "dark";
  const activePalette = PALETTES.find(p => p.id === activePaletteId) ?? PALETTES[0];
  const activeSwirlColors = isDark ? activePalette.dark : activePalette.light;
  const dailyChallenge = getDailyChallenge();

  // Apply palette whenever palette or theme changes
  useEffect(() => {
    applyPalette(activePalette, isDark);
    localStorage.setItem("art-teacher-palette", activePaletteId);
  }, [activePaletteId, isDark]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, joke]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (paletteRef.current && !paletteRef.current.contains(e.target as Node)) {
        setShowPalettePicker(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    let newBadges = [...badges];
    let changed = false;
    if (messages.length > 0 && !newBadges[0].earned) {
      newBadges[0].earned = true; changed = true; showBadgeToast(newBadges[0]);
    }
    const userMessages = messages.filter(m => m.role === "user");
    if (userMessages.length >= 5 && !newBadges[3].earned) {
      newBadges[3].earned = true; changed = true; showBadgeToast(newBadges[3]);
    }
    const textStr = userMessages.map(m => m.text.toLowerCase()).join(" ");
    if (textStr.includes("challenge") && !newBadges[1].earned) {
      newBadges[1].earned = true; changed = true; showBadgeToast(newBadges[1]);
    }
    if ((textStr.includes("style") || textStr.includes("impressionism")) && !newBadges[2].earned) {
      newBadges[2].earned = true; changed = true; showBadgeToast(newBadges[2]);
    }
    if (changed) setBadges(newBadges);
  }, [messages]);

  const showBadgeToast = (badge: BadgeItem) => {
    toast({ title: "Badge Earned!", description: `${badge.icon} ${badge.name}` });
  };

  const dismissChallenge = () => {
    sessionStorage.setItem("challenge-dismissed", "true");
    setShowChallenge(false);
  };

  const acceptChallenge = () => {
    dismissChallenge();
    handleSend(`I accept today's challenge: "${dailyChallenge}" — help me get started!`);
  };

  const saveToJournal = (text: string) => {
    const entry: JournalEntry = {
      id: Math.random().toString(36).substring(7),
      text: text.slice(0, 600),
      savedAt: new Date().toLocaleString(),
    };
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
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    setFile(selectedFile);
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setFileId(data.fileId);
    } catch {
      toast({ title: "Upload failed", variant: "destructive" });
      setFile(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSend = (text: string) => {
    if (!text.trim() && !file) return;
    const userMessageId = Math.random().toString(36).substring(7);
    setMessages(prev => [...prev, { id: userMessageId, role: "user", text }]);
    setInput("");
    sendMessage.mutate(
      { data: { message: text, previousResponseId, fileId } },
      {
        onSuccess: (data) => {
          setMessages(prev => [...prev, {
            id: data.responseId, role: "assistant", text: data.text, citations: data.citations,
          }]);
          setPreviousResponseId(data.responseId);
          if (data.joke) { setJoke(data.joke); setTimeout(() => setJoke(null), 8000); }
          setFile(null); setFileId(null);
        },
        onError: () => { toast({ title: "Error sending message", variant: "destructive" }); },
      }
    );
  };

  const stripCitations = (text: string) => text.replace(/【\d+†source】/g, "");

  return (
    <div className="flex h-[100dvh] w-full relative overflow-hidden bg-background transition-colors duration-500">

      {/* Animated swirl background */}
      <SwirlBackground
        color1={activeSwirlColors.swirl1}
        color2={activeSwirlColors.swirl2}
        color3={activeSwirlColors.swirl3}
      />

      {/* Main column */}
      <div className="relative flex flex-col flex-1 min-w-0 z-10">

        {/* Header */}
        <header className="flex-none p-4 flex items-center justify-between border-b border-border/50 bg-background/70 backdrop-blur-md transition-colors duration-500">
          <div>
            <h1 className="text-2xl font-bold font-serif text-primary tracking-tight">Beyond the Easel</h1>
            <p className="text-sm text-muted-foreground">
              with {config?.assistantName || "Van Gogh AI"} — creativity has no limits, ask away!
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 mr-2">
              {badges.map(b => (
                <Badge key={b.id} variant={b.earned ? "default" : "outline"}
                  className={`transition-all duration-300 ${!b.earned && "opacity-40 grayscale"}`}>
                  {b.icon} {b.name}
                </Badge>
              ))}
            </div>

            {/* Journal button */}
            <Button variant="ghost" size="icon" onClick={() => setShowJournal(v => !v)}
              data-testid="button-journal" title="My Artwork Journal"
              className={showJournal ? "bg-primary/10 text-primary" : ""}>
              <BookOpen className="h-5 w-5" />
            </Button>

            {/* Palette Picker */}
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
                    className="absolute right-0 top-11 z-50 bg-card border border-border rounded-2xl shadow-xl p-3 flex flex-col gap-2 min-w-[140px]"
                  >
                    <p className="text-xs font-semibold text-muted-foreground px-1 mb-1">Color theme</p>
                    {PALETTES.map(p => (
                      <button key={p.id} data-testid={`button-palette-${p.id}`}
                        onClick={() => { setActivePaletteId(p.id); setShowPalettePicker(false); }}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-all hover:bg-muted ${activePaletteId === p.id ? "bg-primary/10 text-primary ring-1 ring-primary/30" : "text-foreground"}`}
                      >
                        <span className="w-4 h-4 rounded-full shrink-0 shadow-sm ring-1 ring-black/10"
                          style={{ backgroundColor: p.swatch }} />
                        {p.label}
                        {activePaletteId === p.id && <span className="ml-auto text-primary text-xs">✓</span>}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dark mode toggle */}
            <Button variant="ghost" size="icon"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              data-testid="button-theme-toggle">
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
          </div>
        </header>

        {/* Daily Challenge Banner */}
        <AnimatePresence>
          {showChallenge && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="flex items-center gap-3 px-4 py-3 bg-primary/10 border-b border-primary/20 backdrop-blur-sm">
                <Sparkles className="h-4 w-4 text-primary shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-semibold text-primary uppercase tracking-wide mr-2">Today's Challenge</span>
                  <span className="text-sm text-foreground">{dailyChallenge}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button size="sm" onClick={acceptChallenge} data-testid="button-accept-challenge"
                    className="h-7 text-xs gap-1 rounded-lg">
                    Accept <ChevronRight className="h-3 w-3" />
                  </Button>
                  <button onClick={dismissChallenge} data-testid="button-skip-challenge"
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1">
                    Skip
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Chat area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-3xl mx-auto flex flex-col gap-6">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-center space-y-6">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="w-28 h-28 rounded-full bg-primary/20 flex items-center justify-center border-4 border-primary/40 shadow-[0_0_40px_rgba(0,0,0,0.08)]"
                >
                  <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M40 10 Q60 25 60 40 Q60 60 40 70 Q20 60 20 40 Q20 25 40 10Z"
                      fill="currentColor" className="text-primary/40" />
                    <path d="M40 18 Q55 30 55 40 Q55 55 40 63 Q25 55 25 40 Q25 30 40 18Z"
                      fill="currentColor" className="text-primary/25" />
                    <circle cx="40" cy="40" r="8" fill="currentColor" className="text-primary/60" />
                  </svg>
                </motion.div>
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
                  <h2 className="text-3xl font-serif mb-2 text-foreground">Beyond the Easel</h2>
                  <p className="text-muted-foreground max-w-md">
                    creativity has no limits, ask away! Choose a prompt or dive right in.
                  </p>
                </motion.div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 w-full">
                  {STARTER_PROMPTS.map((prompt, i) => (
                    <motion.button
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + i * 0.1 }}
                      key={prompt}
                      onClick={() => handleSend(prompt)}
                      data-testid={`button-starter-prompt-${i}`}
                      className="p-3 text-sm text-left border border-border/50 rounded-xl bg-card/60 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all shadow-sm backdrop-blur-sm"
                    >
                      {prompt}
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            <AnimatePresence initial={false}>
              {messages.map((m) => (
                <motion.div key={m.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex w-full ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 shadow-sm ${
                    m.role === "user"
                      ? "bg-secondary text-secondary-foreground rounded-tr-sm"
                      : "bg-card/80 backdrop-blur-sm border border-border shadow-md rounded-tl-sm"
                  }`}>
                    <p className="whitespace-pre-wrap font-sans text-sm md:text-base leading-relaxed">
                      {stripCitations(m.text)}
                    </p>
                    {m.role === "assistant" && (
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          onClick={() => saveToJournal(stripCitations(m.text))}
                          data-testid={`button-save-journal-${m.id}`}
                          title="Save to journal"
                          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                        >
                          <Bookmark className="h-3.5 w-3.5" />
                          Save to journal
                        </button>
                      </div>
                    )}
                    {m.citations && m.citations.length > 0 && (
                      <Accordion type="single" collapsible className="mt-3 border-t border-border/50 pt-2">
                        <AccordionItem value="citations" className="border-none">
                          <AccordionTrigger className="py-2 text-xs text-muted-foreground hover:text-primary hover:no-underline">
                            References
                          </AccordionTrigger>
                          <AccordionContent>
                            <ul className="list-disc pl-4 space-y-1 text-xs text-muted-foreground">
                              {m.citations.map((c, i) => <li key={i}>{c.filename}</li>)}
                            </ul>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {sendMessage.isPending && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                <div className="bg-card/80 backdrop-blur-sm border border-border p-4 rounded-2xl rounded-tl-sm shadow-md flex gap-2 items-center">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse delay-150" />
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse delay-300" />
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} className="h-4" />
          </div>
        </div>

        {/* Joke callout */}
        <AnimatePresence>
          {joke && (
            <motion.div
              initial={{ opacity: 0, y: 50, rotate: -2 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              className="absolute bottom-24 right-4 sm:right-8 max-w-sm bg-accent text-accent-foreground p-4 rounded-2xl shadow-xl border-2 border-accent-foreground/20 z-50 rounded-br-sm"
            >
              <div className="flex justify-between items-start gap-2 mb-1">
                <span className="font-serif font-bold italic">Vincent says...</span>
                <button onClick={() => setJoke(null)} className="text-accent-foreground/60 hover:text-accent-foreground">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm font-sans">{joke}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input area */}
        <div className="flex-none p-4 bg-background/70 backdrop-blur-md border-t border-border transition-colors duration-500">
          <div className="max-w-3xl mx-auto">
            {file && (
              <div className="flex items-center gap-2 mb-2 px-3 py-1.5 bg-muted rounded-full w-fit">
                <Paperclip className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground truncate max-w-[200px]">{file.name}</span>
                <button onClick={() => { setFile(null); setFileId(null); }} className="text-muted-foreground hover:text-destructive">
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
            <div className="flex gap-2 items-end">
              <div className="relative flex-1 bg-card/80 backdrop-blur-sm border border-border rounded-xl shadow-sm focus-within:ring-1 focus-within:ring-primary focus-within:border-primary transition-all">
                <Textarea
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(input); } }}
                  placeholder="Ask your art teacher..."
                  data-testid="input-message"
                  className="min-h-[52px] max-h-[200px] resize-none border-0 focus-visible:ring-0 rounded-xl bg-transparent py-3 pl-4 pr-12 text-sm"
                  disabled={sendMessage.isPending}
                />
                <div className="absolute right-2 bottom-2">
                  <input type="file" id="file-upload" className="hidden" accept=".pdf,.txt,.docx"
                    onChange={handleFileUpload} disabled={isUploading || sendMessage.isPending} />
                  <label htmlFor="file-upload"
                    className={`p-2 flex items-center justify-center rounded-lg cursor-pointer transition-colors ${isUploading ? "opacity-50" : "hover:bg-muted text-muted-foreground hover:text-foreground"}`}>
                    <Paperclip className="h-4 w-4" />
                  </label>
                </div>
              </div>
              <Button onClick={() => handleSend(input)}
                disabled={(!input.trim() && !file) || sendMessage.isPending || isUploading}
                size="icon" data-testid="button-send"
                className="h-[52px] w-[52px] rounded-xl shrink-0 shadow-md shadow-primary/20">
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Journal Panel */}
      <AnimatePresence>
        {showJournal && (
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
            className="relative z-20 flex flex-col w-full max-w-xs border-l border-border bg-background/90 backdrop-blur-lg shadow-2xl transition-colors duration-500"
            data-testid="panel-journal"
          >
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <h2 className="font-semibold text-sm">My Artwork Journal</h2>
              </div>
              <button onClick={() => setShowJournal(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {journal.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-center gap-2">
                  <Bookmark className="h-8 w-8 text-muted-foreground/40" />
                  <p className="text-xs text-muted-foreground">
                    No entries yet. Click "Save to journal" on any response to collect ideas here.
                  </p>
                </div>
              ) : (
                journal.map(entry => (
                  <motion.div key={entry.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-card border border-border rounded-xl p-3 shadow-sm group"
                    data-testid={`journal-entry-${entry.id}`}
                  >
                    <p className="text-xs text-foreground leading-relaxed line-clamp-5">{entry.text}</p>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/50">
                      <span className="text-[10px] text-muted-foreground">{entry.savedAt}</span>
                      <button onClick={() => removeFromJournal(entry.id)} data-testid={`button-delete-journal-${entry.id}`}
                        className="text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100" title="Remove entry">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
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
