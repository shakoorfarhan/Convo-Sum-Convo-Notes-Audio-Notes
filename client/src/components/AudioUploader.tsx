import { useState, useRef } from "react";
import { Upload, X, FileAudio, Music } from "lucide-react";
import { cn } from "@/lib/utils";

interface AudioUploaderProps {
  onFileSelect: (base64: string | null) => void;
  disabled?: boolean;
}

export function AudioUploader({ onFileSelect, disabled }: AudioUploaderProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    setError(null);
    if (!file.type.startsWith("audio/")) {
      setError("Please upload an audio file");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10MB");
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      // Remove data URL prefix for cleaner API handling if needed, 
      // but usually libraries handle full data URIs. 
      // We'll pass the full string.
      onFileSelect(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const clearFile = () => {
    setFileName(null);
    onFileSelect(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="w-full">
      <div
        className={cn(
          "relative border-2 border-dashed rounded-2xl p-8 transition-all duration-300 ease-out",
          dragActive
            ? "border-primary bg-primary/5 scale-[1.01]"
            : "border-border hover:border-primary/50 hover:bg-muted/30",
          fileName ? "border-solid border-primary/20 bg-primary/5" : "",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        onDragEnter={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={(e) => { e.preventDefault(); setDragActive(false); }}
        onDragOver={(e) => { e.preventDefault(); }}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          disabled={disabled}
        />

        {fileName ? (
          <div className="flex items-center justify-between animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-xl text-primary">
                <FileAudio className="w-8 h-8" />
              </div>
              <div>
                <p className="font-medium text-foreground">{fileName}</p>
                <p className="text-sm text-muted-foreground">Ready to summarize</p>
              </div>
            </div>
            <button
              onClick={clearFile}
              className="p-2 hover:bg-destructive/10 text-muted-foreground hover:text-destructive rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="text-center" onClick={() => !disabled && inputRef.current?.click()}>
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <Music className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-1">Upload Audio File</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Drag & drop or click to browse
            </p>
            <p className="text-xs text-muted-foreground/70">
              MP3, WAV, M4A up to 10MB
            </p>
          </div>
        )}
      </div>
      {error && (
        <p className="mt-2 text-sm text-destructive font-medium animate-in slide-in-from-top-1">
          {error}
        </p>
      )}
    </div>
  );
}
