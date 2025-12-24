import { useState } from "react";
import { useLocation } from "wouter";
import { Mic, FileText, Sparkles, ArrowRight, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { AudioUploader } from "@/components/AudioUploader";
import { useCreateSummary } from "@/hooks/use-summaries";
import { cn } from "@/lib/utils";

export default function Home() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<"text" | "audio">("text");
  const [textInput, setTextInput] = useState("");
  const [audioFile, setAudioFile] = useState<string | null>(null);
  
  const createSummary = useCreateSummary();

  const handleSubmit = async () => {
    if (activeTab === "text" && !textInput.trim()) return;
    if (activeTab === "audio" && !audioFile) return;

    try {
      const result = await createSummary.mutateAsync({
        text: activeTab === "text" ? textInput : undefined,
        audioBase64: activeTab === "audio" ? audioFile! : undefined,
      });
      setLocation(`/summary/${result.id}`);
    } catch (e) {
      // Error handled by mutation hook
    }
  };

  const isValid = activeTab === "text" ? textInput.length > 10 : !!audioFile;

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      {/* Hero Section */}
      <div className="text-center space-y-6 py-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/10 text-primary text-sm font-medium animate-in fade-in zoom-in-95 duration-500 delay-100">
          <Sparkles className="w-4 h-4" />
          <span>Powered by Advanced AI</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight text-foreground">
          Summarize <span className="gradient-text">Anything</span>
        </h1>
        
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Transform long text or audio recordings into concise, actionable bullet points in seconds.
        </p>
      </div>

      {/* Main Card */}
      <div className="glass-card rounded-3xl p-2 shadow-2xl shadow-primary/5">
        <div className="bg-background rounded-2xl border border-border/50 overflow-hidden">
          
          {/* Tabs */}
          <div className="grid grid-cols-2 border-b border-border/50">
            <button
              onClick={() => setActiveTab("text")}
              className={cn(
                "py-6 text-sm font-semibold flex items-center justify-center gap-2 transition-all relative",
                activeTab === "text" 
                  ? "text-primary bg-primary/5" 
                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              )}
            >
              <FileText className="w-5 h-5" />
              Text Input
              {activeTab === "text" && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" 
                />
              )}
            </button>
            <button
              onClick={() => setActiveTab("audio")}
              className={cn(
                "py-6 text-sm font-semibold flex items-center justify-center gap-2 transition-all relative",
                activeTab === "audio" 
                  ? "text-primary bg-primary/5" 
                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              )}
            >
              <Mic className="w-5 h-5" />
              Audio Upload
              {activeTab === "audio" && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" 
                />
              )}
            </button>
          </div>

          {/* Content Area */}
          <div className="p-6 md:p-8 min-h-[300px]">
            <AnimatePresence mode="wait">
              {activeTab === "text" ? (
                <motion.div
                  key="text"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="h-full"
                >
                  <textarea
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Paste your text here (articles, notes, emails, transcripts)..."
                    className="w-full h-[300px] p-4 rounded-xl bg-muted/30 border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none text-base placeholder:text-muted-foreground/50 focus:outline-none"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="audio"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="h-[300px] flex items-center justify-center"
                >
                  <AudioUploader 
                    onFileSelect={setAudioFile} 
                    disabled={createSummary.isPending}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Action Bar */}
          <div className="p-6 bg-muted/30 border-t border-border/50 flex justify-between items-center">
            <div className="text-sm text-muted-foreground">
              {activeTab === "text" 
                ? `${textInput.length} characters`
                : audioFile ? "File selected" : "No file selected"}
            </div>
            
            <button
              onClick={handleSubmit}
              disabled={!isValid || createSummary.isPending}
              className="
                group relative px-8 py-4 rounded-xl font-bold text-white shadow-xl shadow-primary/20
                bg-gradient-to-r from-primary to-accent
                hover:shadow-2xl hover:shadow-primary/30 hover:-translate-y-1
                active:translate-y-0 active:shadow-md
                disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
                transition-all duration-300 overflow-hidden
              "
            >
              <span className="relative z-10 flex items-center gap-2">
                {createSummary.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Summarize Now
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </span>
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
