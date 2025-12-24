import { useSummaries } from "@/hooks/use-summaries";
import { Link } from "wouter";
import { format } from "date-fns";
import { FileText, Mic, ArrowRight, Clock, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export default function History() {
  const { data: summaries, isLoading } = useSummaries();

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">History</h1>
          <p className="text-muted-foreground">Your recent summarizations</p>
        </div>
        <Link href="/">
          <button className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all">
            New Summary
          </button>
        </Link>
      </div>

      {summaries && summaries.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {summaries.map((summary) => (
            <Link key={summary.id} href={`/summary/${summary.id}`}>
              <div className="group h-full bg-card hover:bg-accent/5 rounded-2xl border border-border hover:border-accent/50 p-6 transition-all duration-300 hover:shadow-lg hover:shadow-accent/5 cursor-pointer flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div className={cn(
                    "p-3 rounded-xl transition-colors",
                    summary.inputType === 'audio' 
                      ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:bg-blue-500/20" 
                      : "bg-purple-500/10 text-purple-600 dark:text-purple-400 group-hover:bg-purple-500/20"
                  )}>
                    {summary.inputType === 'audio' ? <Mic className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                  </div>
                  <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded-md">
                    #{summary.id}
                  </span>
                </div>

                <div className="flex-1 space-y-3 mb-6">
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5" />
                    {summary.createdAt && format(new Date(summary.createdAt), "MMM d, h:mm a")}
                  </p>
                  <p className="text-foreground font-semibold line-clamp-3 leading-relaxed">
                    {summary.summary}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-sm font-bold text-primary opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                  View Details <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card/50 rounded-3xl border border-dashed border-border">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
            <Sparkles className="w-10 h-10 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-bold mb-2">No summaries yet</h3>
          <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
            Create your first AI summary to see it appear here.
          </p>
          <Link href="/">
            <button className="px-8 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
              Start Summarizing
            </button>
          </Link>
        </div>
      )}
    </div>
  );
}
