import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Upload, FileSpreadsheet, CheckCircle2, XCircle, ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAppStore } from "@/store/appStore";
import { cn } from "@/lib/utils";

export function UploadPage() {
  const { setStep, setUploadedFile, uploadedFile, setFileObject } = useAppStore();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const processFile = useCallback((file: File) => {
    setError(null);

    if (!file.name.endsWith(".csv")) {
      setError("Please upload a CSV file");
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setError("File size must be less than 50MB");
      return;
    }

    // Store actual file
    setFileObject(file);

    // Mock parsing CSV headers
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const firstLine = text.split("\n")[0];
      const headers = firstLine.split(",").map((h) => h.trim().replace(/"/g, ""));

      setUploadedFile({
        name: file.name,
        size: file.size,
        headers,
      });
    };
    reader.readAsText(file.slice(0, 1024)); // Read first 1KB for headers
  }, [setUploadedFile, setFileObject]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file) {
        processFile(file);
      }
    },
    [processFile]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        processFile(file);
      }
    },
    [processFile]
  );

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center">
          <Button variant="ghost" onClick={() => setStep("landing")} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div className="flex-1 text-center">
            <span className="font-semibold">Step 1 of 4</span>
            <span className="text-muted-foreground ml-2">— Upload Dataset</span>
          </div>
          <div className="w-20" />
        </div>
      </header>

      <main className="container mx-auto px-6 py-12 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-3xl font-bold text-center mb-2">Upload Your Dataset</h1>
          <p className="text-muted-foreground text-center mb-8">
            Upload a CSV file to begin the autonomous preprocessing
          </p>

          {/* Drop Zone */}
          <Card variant={uploadedFile ? "elevated" : "default"} className="mb-6">
            <CardContent className="p-0">
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={cn(
                  "relative border-2 border-dashed rounded-xl p-12 text-center transition-all",
                  isDragging && "border-primary bg-accent",
                  !isDragging && !uploadedFile && "border-border hover:border-primary/50",
                  uploadedFile && "border-success bg-success/5"
                )}
              >
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileSelect}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />

                {!uploadedFile ? (
                  <>
                    <div className="h-16 w-16 rounded-2xl bg-accent flex items-center justify-center mx-auto mb-4">
                      <Upload className="h-8 w-8 text-accent-foreground" />
                    </div>
                    <h3 className="font-semibold mb-2">
                      {isDragging ? "Drop your file here" : "Drag and drop your CSV file"}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      or click to browse
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Supports CSV files up to 50MB
                    </p>
                  </>
                ) : (
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-xl bg-success/10 flex items-center justify-center">
                      <FileSpreadsheet className="h-7 w-7 text-success" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-semibold">{uploadedFile.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatFileSize(uploadedFile.size)} • {uploadedFile.headers.length} columns
                      </p>
                    </div>
                    <CheckCircle2 className="h-6 w-6 text-success" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 text-destructive bg-destructive/10 rounded-lg p-4 mb-6"
            >
              <XCircle className="h-5 w-5" />
              <span className="text-sm font-medium">{error}</span>
            </motion.div>
          )}

          {/* File Preview */}
          {uploadedFile && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="mb-8">
                <CardContent className="p-4">
                  <h4 className="text-sm font-medium mb-3">Detected Columns</h4>
                  <div className="flex flex-wrap gap-2">
                    {uploadedFile.headers.slice(0, 10).map((header) => (
                      <span
                        key={header}
                        className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm"
                      >
                        {header}
                      </span>
                    ))}
                    {uploadedFile.headers.length > 10 && (
                      <span className="px-3 py-1 bg-muted text-muted-foreground rounded-full text-sm">
                        +{uploadedFile.headers.length - 10} more
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Navigation */}
          <div className="flex justify-end">
            <Button
              size="lg"
              onClick={() => setStep("configure")}
              disabled={!uploadedFile}
              className="gap-2"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
