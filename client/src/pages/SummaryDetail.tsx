import { useRoute, Link } from "wouter";
import { useSummary } from "@/hooks/use-summaries";
import { 
  ArrowLeft, 
  Copy, 
  CheckCircle2, 
  Calendar, 
  FileText, 
  Mic, 
  Bot,
  Loader2
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function SummaryDetail() {
  const [, params] = useRoute("/summary/:id");
  const id = parseInt(params?.id || "0");
  const { data: summary, isLoading, error } = useSummary(id);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!summary) return;
    navigator.clipboard.writeText(summary.summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-muted-foreground animate-pulse">Retrieving your summary...</p>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-6 text-center">
        <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center text-destructive">
          <Bot className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">Summary Not Found</h2>
        <p className="text-muted-foreground max-w-md">
          We couldn't find the summary you're looking for. It may have been deleted or the ID is incorrect.
        </p>
        <Link href="/" className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors">
          Create New Summary
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <Link 
        href="/" 
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-4 group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to Create
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column - Original Content */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-card rounded-2xl border border-border/60 p-6 shadow-sm">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Metadata</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-sm">
                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                  {summary.inputType === 'audio' ? <Mic className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                </div>
                <div>
                  <p className="font-medium text-foreground">Type</p>
                  <p className="text-muted-foreground capitalize">{summary.inputType}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Created</p>
                  <p className="text-muted-foreground">
                    {summary.createdAt && format(new Date(summary.createdAt), "MMM d, yyyy h:mm a")}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-2xl border border-border/60 p-6 shadow-sm overflow-hidden">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Original Input</h3>
            <div className="relative max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {summary.inputType === 'audio' ? (
                <div className="flex flex-col items-center justify-center py-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                    <Mic className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">Audio content was processed directly.</p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                  {summary.originalContent}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Summary */}
        <div className="lg:col-span-2">
          <div className="bg-card rounded-3xl border border-border shadow-xl shadow-black/5 overflow-hidden">
            <div className="p-6 md:p-8 bg-gradient-to-br from-primary/5 via-transparent to-transparent border-b border-border/50">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h1 className="text-3xl font-display font-bold text-foreground mb-2">Summary</h1>
                  <p className="text-muted-foreground">AI-generated concise points</p>
                </div>
                <button
                  onClick={handleCopy}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border",
                    copied
                      ? "bg-green-500/10 text-green-600 border-green-500/20"
                      : "bg-background border-border hover:border-primary/50 hover:text-primary"
                  )}
                >
                  {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? "Copied!" : "Copy Text"}
                </button>
              </div>

              <div className="prose prose-lg prose-slate dark:prose-invert max-w-none">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="whitespace-pre-wrap leading-loose"
                >
                  {summary.summary}
                </motion.div>
              </div>
            </div>
            
            <div className="bg-muted/30 p-4 text-center text-xs text-muted-foreground border-t border-border/50">
              AI-generated content may contain inaccuracies. Please verify important information.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
