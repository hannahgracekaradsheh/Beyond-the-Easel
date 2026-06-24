import React, { useState, useRef, useEffect } from "react";
import { useGetConfig, useSendMessage } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Paperclip, Moon, Sun, X, Palette } from "lucide-react";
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

type PaletteId = "pink" | "lavender" | "mint" | "sky";

type PaletteVars = {
  background: string;
  border: string;
  input: string;
  ring: string;
  primary: string;
  "primary-foreground": string;
  secondary: string;
  "secondary-foreground": string;
  muted: string;
  "sidebar": string;
  "sidebar-border": string;
  "sidebar-primary": string;
  "sidebar-ring": string;
  "sidebar-accent": string;
  gradients: string[];
};

type PaletteEntry = {
  id: PaletteId;
  label: string;
  swatch: string;
  vars: PaletteVars;
};

const PALETTES: PaletteEntry[] = [
  {
    id: "pink",
    label: "Rose",
    swatch: "#f472b6",
    vars: {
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
      gradients: [
        "radial-gradient(circle at 10% 40%, rgba(255,100,180,0.22), transparent 30%)",
        "radial-gradient(circle at 90% 20%, rgba(220,60,140,0.15), transparent 28%)",
        "radial-gradient(circle at 50% 80%, rgba(255,180,210,0.18), transparent 30%)",
      ],
    },
  },
  {
    id: "lavender",
    label: "Lavender",
    swatch: "#a78bfa",
    vars: {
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
      gradients: [
        "radial-gradient(circle at 10% 40%, rgba(167,139,250,0.25), transparent 30%)",
        "radial-gradient(circle at 90% 20%, rgba(124,58,237,0.15), transparent 28%)",
        "radial-gradient(circle at 50% 80%, rgba(196,181,253,0.2), transparent 30%)",
      ],
    },
  },
  {
    id: "mint",
    label: "Mint",
    swatch: "#34d399",
    vars: {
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
      gradients: [
        "radial-gradient(circle at 10% 40%, rgba(52,211,153,0.22), transparent 30%)",
        "radial-gradient(circle at 90% 20%, rgba(16,185,129,0.15), transparent 28%)",
        "radial-gradient(circle at 50% 80%, rgba(167,243,208,0.2), transparent 30%)",
      ],
    },
  },
  {
    id: "sky",
    label: "Sky",
    swatch: "#38bdf8",
    vars: {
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
      gradients: [
        "radial-gradient(circle at 10% 40%, rgba(56,189,248,0.22), transparent 30%)",
        "radial-gradient(circle at 90% 20%, rgba(14,165,233,0.15), transparent 28%)",
        "radial-gradient(circle at 50% 80%, rgba(186,230,253,0.2), transparent 30%)",
      ],
    },
  },
];

function applyPalette(palette: PaletteEntry) {
  const root = document.documentElement;
  const { vars } = palette;
  root.style.setProperty("--background", vars.background);
  root.style.setProperty("--border", vars.border);
  root.style.setProperty("--input", vars.input);
  root.style.setProperty("--ring", vars.ring);
  root.style.setProperty("--primary", vars.primary);
  root.style.setProperty("--primary-foreground", vars["primary-foreground"]);
  root.style.setProperty("--secondary", vars.secondary);
  root.style.setProperty("--secondary-foreground", vars["secondary-foreground"]);
  root.style.setProperty("--muted", vars.muted);
  root.style.setProperty("--sidebar", vars.sidebar);
  root.style.setProperty("--sidebar-border", vars["sidebar-border"]);
  root.style.setProperty("--sidebar-primary", vars["sidebar-primary"]);
  root.style.setProperty("--sidebar-ring", vars["sidebar-ring"]);
  root.style.setProperty("--sidebar-accent", vars["sidebar-accent"]);
  root.style.setProperty("--card-border", vars.border);
  root.style.setProperty("--popover-border", vars.border);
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
  const [activePaletteId, setActivePaletteId] = useState<PaletteId>(() => {
    return (localStorage.getItem("art-teacher-palette") as PaletteId) ?? "pink";
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const paletteRef = useRef<HTMLDivElement>(null);

  const { data: config } = useGetConfig();
  const sendMessage = useSendMessage();

  useEffect(() => {
    const palette = PALETTES.find(p => p.id === activePaletteId) ?? PALETTES[0];
    applyPalette(palette);
    localStorage.setItem("art-teacher-palette", activePaletteId);
  }, [activePaletteId]);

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
      newBadges[0].earned = true;
      changed = true;
      showBadgeToast(newBadges[0]);
    }

    const userMessages = messages.filter(m => m.role === "user");

    if (userMessages.length >= 5 && !newBadges[3].earned) {
      newBadges[3].earned = true;
      changed = true;
      showBadgeToast(newBadges[3]);
    }

    const textStr = userMessages.map(m => m.text.toLowerCase()).join(" ");
    if (textStr.includes("challenge") && !newBadges[1].earned) {
      newBadges[1].earned = true;
      changed = true;
      showBadgeToast(newBadges[1]);
    }

    if ((textStr.includes("style") || textStr.includes("impressionism")) && !newBadges[2].earned) {
      newBadges[2].earned = true;
      changed = true;
      showBadgeToast(newBadges[2]);
    }

    if (changed) setBadges(newBadges);
  }, [messages]);

  const showBadgeToast = (badge: BadgeItem) => {
    toast({
      title: "Badge Earned!",
      description: `${badge.icon} ${badge.name}`,
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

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
            id: data.responseId,
            role: "assistant",
            text: data.text,
            citations: data.citations,
          }]);
          setPreviousResponseId(data.responseId);
          if (data.joke) {
            setJoke(data.joke);
            setTimeout(() => setJoke(null), 8000);
          }
          setFile(null);
          setFileId(null);
        },
        onError: () => {
          toast({ title: "Error sending message", variant: "destructive" });
        },
      }
    );
  };

  const stripCitations = (text: string) => text.replace(/【\d+†source】/g, "");

  const activePalette = PALETTES.find(p => p.id === activePaletteId) ?? PALETTES[0];

  return (
    <div
      className="flex flex-col h-[100dvh] w-full bg-background relative overflow-hidden"
      style={{
        backgroundImage: activePalette.vars.gradients.join(", "),
        backgroundSize: "200% 200%",
        animation: "swirl 20s ease infinite",
      }}
    >
      {/* Header */}
      <header className="flex-none p-4 flex items-center justify-between border-b border-border/50 bg-background/80 backdrop-blur-md z-10">
        <div>
          <h1 className="text-2xl font-bold font-serif text-primary tracking-tight">Beyond the Easel</h1>
          <p className="text-sm text-muted-foreground">
            with {config?.assistantName || "Van Gogh AI"} — creativity has no limits, ask away!
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 mr-2">
            {badges.map(b => (
              <Badge
                key={b.id}
                variant={b.earned ? "default" : "outline"}
                className={`transition-all duration-300 ${!b.earned && "opacity-40 grayscale"}`}
              >
                {b.icon} {b.name}
              </Badge>
            ))}
          </div>

          {/* Palette Picker */}
          <div ref={paletteRef} className="relative">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowPalettePicker(v => !v)}
              data-testid="button-palette-picker"
              title="Change color theme"
            >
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
                    <button
                      key={p.id}
                      data-testid={`button-palette-${p.id}`}
                      onClick={() => { setActivePaletteId(p.id); setShowPalettePicker(false); }}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-all hover:bg-muted ${
                        activePaletteId === p.id ? "bg-primary/10 text-primary ring-1 ring-primary/30" : "text-foreground"
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full shrink-0 shadow-sm ring-1 ring-black/10"
                        style={{ backgroundColor: p.swatch }}
                      />
                      {p.label}
                      {activePaletteId === p.id && (
                        <span className="ml-auto text-primary text-xs">✓</span>
                      )}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            data-testid="button-theme-toggle"
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        </div>
      </header>

      {/* Main Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 z-0">
        <div className="max-w-3xl mx-auto flex flex-col gap-6">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="w-32 h-32 rounded-full bg-primary/20 flex items-center justify-center border-4 border-primary/40 shadow-[0_0_40px_rgba(var(--primary),0.3)]"
              >
                <span className="text-6xl">🌻</span>
              </motion.div>
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <h2 className="text-3xl font-serif mb-2 text-foreground">Beyond the Easel</h2>
                <p className="text-muted-foreground max-w-md">
                  creativity has no limits, ask away! Choose a prompt or dive right in.
                </p>
              </motion.div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8 w-full">
                {STARTER_PROMPTS.map((prompt, i) => (
                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    key={prompt}
                    onClick={() => handleSend(prompt)}
                    data-testid={`button-starter-prompt-${i}`}
                    className="p-3 text-sm text-left border border-border/50 rounded-xl bg-card/50 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all shadow-sm"
                  >
                    {prompt}
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex w-full ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 shadow-sm ${
                    m.role === "user"
                      ? "bg-secondary text-secondary-foreground rounded-tr-sm"
                      : "bg-card border border-border shadow-md rounded-tl-sm prose dark:prose-invert prose-p:leading-relaxed"
                  }`}
                >
                  <p className="whitespace-pre-wrap font-sans text-sm md:text-base leading-relaxed">
                    {stripCitations(m.text)}
                  </p>

                  {m.citations && m.citations.length > 0 && (
                    <Accordion type="single" collapsible className="mt-4 border-t border-border/50 pt-2">
                      <AccordionItem value="citations" className="border-none">
                        <AccordionTrigger className="py-2 text-xs text-muted-foreground hover:text-primary hover:no-underline">
                          References
                        </AccordionTrigger>
                        <AccordionContent>
                          <ul className="list-disc pl-4 space-y-1 text-xs text-muted-foreground">
                            {m.citations.map((c, i) => (
                              <li key={i}>{c.filename}</li>
                            ))}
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
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="bg-card border border-border p-4 rounded-2xl rounded-tl-sm shadow-md flex gap-2 items-center">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse delay-150" />
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse delay-300" />
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} className="h-4" />
        </div>
      </div>

      {/* Joke Toast */}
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

      {/* Input Area */}
      <div className="flex-none p-4 bg-background/80 backdrop-blur-md border-t border-border z-10">
        <div className="max-w-3xl mx-auto">
          {file && (
            <div className="flex items-center gap-2 mb-2 px-3 py-1.5 bg-muted rounded-full w-fit">
              <Paperclip className="h-3 w-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground truncate max-w-[200px]">{file.name}</span>
              <button
                onClick={() => { setFile(null); setFileId(null); }}
                className="text-muted-foreground hover:text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          <div className="flex gap-2 items-end">
            <div className="relative flex-1 bg-card border border-border rounded-xl shadow-sm focus-within:ring-1 focus-within:ring-primary focus-within:border-primary transition-all">
              <Textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend(input);
                  }
                }}
                placeholder="Ask your art teacher..."
                data-testid="input-message"
                className="min-h-[52px] max-h-[200px] resize-none border-0 focus-visible:ring-0 rounded-xl bg-transparent py-3 pl-4 pr-12 text-sm"
                disabled={sendMessage.isPending}
              />
              <div className="absolute right-2 bottom-2">
                <input
                  type="file"
                  id="file-upload"
                  className="hidden"
                  accept=".pdf,.txt,.docx"
                  onChange={handleFileUpload}
                  disabled={isUploading || sendMessage.isPending}
                />
                <label
                  htmlFor="file-upload"
                  className={`p-2 flex items-center justify-center rounded-lg cursor-pointer transition-colors ${
                    isUploading ? "opacity-50" : "hover:bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Paperclip className="h-4 w-4" />
                </label>
              </div>
            </div>
            <Button
              onClick={() => handleSend(input)}
              disabled={(!input.trim() && !file) || sendMessage.isPending || isUploading}
              size="icon"
              data-testid="button-send"
              className="h-[52px] w-[52px] rounded-xl shrink-0 shadow-md shadow-primary/20"
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
