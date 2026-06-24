import React, { useState, useRef, useEffect } from "react";
import { useGetConfig, useSendMessage } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Paperclip, Moon, Sun, X } from "lucide-react";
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
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { data: config } = useGetConfig();
  const sendMessage = useSendMessage();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, joke]);

  // Check for badges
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
        body: formData
      });
      
      if (!res.ok) throw new Error("Upload failed");
      
      const data = await res.json();
      setFileId(data.fileId);
    } catch (err) {
      toast({
        title: "Upload failed",
        variant: "destructive"
      });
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
    
    sendMessage.mutate({
      data: {
        message: text,
        previousResponseId,
        fileId
      }
    }, {
      onSuccess: (data) => {
        setMessages(prev => [...prev, {
          id: data.responseId,
          role: "assistant",
          text: data.text,
          citations: data.citations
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
        toast({
          title: "Error sending message",
          variant: "destructive"
        });
      }
    });
  };

  const stripCitations = (text: string) => {
    return text.replace(/【\d+†source】/g, "");
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-background starry-bg relative overflow-hidden">
      {/* Header */}
      <header className="flex-none p-4 flex items-center justify-between border-b border-border/50 bg-background/80 backdrop-blur-md z-10">
        <div>
          <h1 className="text-2xl font-bold font-serif text-primary tracking-tight">Art Teacher</h1>
          <p className="text-sm text-muted-foreground">with {config?.assistantName || "Van Gogh AI"} — creativity has no limits</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 mr-4">
            {badges.map(b => (
              <Badge key={b.id} variant={b.earned ? "default" : "outline"} className={`transition-all duration-300 ${!b.earned && 'opacity-40 grayscale'}`}>
                {b.icon} {b.name}
              </Badge>
            ))}
          </div>
          <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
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
                <h2 className="text-3xl font-serif mb-2 text-foreground">Welcome to the Studio</h2>
                <p className="text-muted-foreground max-w-md">I am your tough-love AI art teacher. Ready to paint? Choose a prompt or ask me anything.</p>
              </motion.div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8 w-full">
                {STARTER_PROMPTS.map((prompt, i) => (
                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + (i * 0.1) }}
                    key={prompt}
                    onClick={() => handleSend(prompt)}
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
                <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 shadow-sm ${
                  m.role === "user" 
                    ? "bg-secondary text-secondary-foreground rounded-tr-sm" 
                    : "bg-card border border-border shadow-md rounded-tl-sm prose dark:prose-invert prose-p:leading-relaxed"
                }`}>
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
              <button onClick={() => { setFile(null); setFileId(null); }} className="text-muted-foreground hover:text-destructive">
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
                  className={`p-2 flex items-center justify-center rounded-lg cursor-pointer transition-colors ${isUploading ? 'opacity-50' : 'hover:bg-muted text-muted-foreground hover:text-foreground'}`}
                >
                  <Paperclip className="h-4 w-4" />
                </label>
              </div>
            </div>
            <Button 
              onClick={() => handleSend(input)} 
              disabled={(!input.trim() && !file) || sendMessage.isPending || isUploading}
              size="icon"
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
