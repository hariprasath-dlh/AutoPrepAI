import { motion } from "framer-motion";
import { Download, FileSpreadsheet, FileText, RotateCcw, ArrowLeft, Sparkles, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAppStore } from "@/store/appStore";
import { toast } from "@/hooks/use-toast";

const downloadItems = [
  {
    id: "cleaned",
    title: "Cleaned Dataset",
    description: "Your dataset with missing values imputed and outliers handled",
    icon: FileSpreadsheet,
    format: "CSV",
    size: "2.4 MB",
  },
  {
    id: "engineered",
    title: "Feature-Engineered Dataset",
    description: "Enhanced dataset with 18 new features ready for ML",
    icon: FileSpreadsheet,
    format: "CSV",
    size: "3.8 MB",
  },
  {
    id: "report",
    title: "Processing Report",
    description: "Detailed documentation of all transformations applied",
    icon: FileText,
    format: "PDF",
    size: "156 KB",
  },
];

export function DownloadPage() {
  const { setStep, reset, resultMetrics } = useAppStore();

  const handleDownload = (itemId: string) => {
    toast({
      title: "Download started",
      description: `Your ${itemId} file is being prepared...`,
    });
  };

  const handleRunAnother = () => {
    reset();
    setStep("upload");
  };

  const handleRestart = () => {
    reset();
    setStep("landing");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">AutoPrepAI</span>
          </div>
          <Button variant="ghost" onClick={() => setStep("results")} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Results
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Success Banner */}
          <div className="mb-8 p-6 rounded-2xl gradient-primary text-primary-foreground text-center">
            <CheckCircle2 className="h-12 w-12 mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Processing Complete!</h1>
            <p className="opacity-90">
              Your dataset has been successfully cleaned and enhanced
            </p>
          </div>

          {/* Quick Stats */}
          {resultMetrics && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              <div className="p-4 bg-card rounded-xl border text-center">
                <p className="text-2xl font-bold">{resultMetrics.rowsProcessed.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Rows</p>
              </div>
              <div className="p-4 bg-card rounded-xl border text-center">
                <p className="text-2xl font-bold">{resultMetrics.issuesResolved}</p>
                <p className="text-xs text-muted-foreground">Issues Fixed</p>
              </div>
              <div className="p-4 bg-card rounded-xl border text-center">
                <p className="text-2xl font-bold">{resultMetrics.featuresGenerated}</p>
                <p className="text-xs text-muted-foreground">New Features</p>
              </div>
              <div className="p-4 bg-card rounded-xl border text-center">
                <p className="text-2xl font-bold text-success">{(resultMetrics.modelMetric * 100).toFixed(0)}%</p>
                <p className="text-xs text-muted-foreground">Accuracy</p>
              </div>
            </div>
          )}

          {/* Download Section */}
          <Card variant="elevated" className="mb-8">
            <CardHeader>
              <CardTitle>Download Your Files</CardTitle>
              <CardDescription>
                All files are ready for download
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {downloadItems.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-4 p-4 rounded-xl border hover:bg-accent/50 transition-colors"
                >
                  <div className="h-12 w-12 rounded-xl bg-accent flex items-center justify-center">
                    <item.icon className="h-6 w-6 text-accent-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm text-muted-foreground truncate">
                      {item.description}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {item.format} • {item.size}
                    </p>
                  </div>
                  <Button onClick={() => handleDownload(item.id)} className="gap-2 shrink-0">
                    <Download className="h-4 w-4" />
                    Download
                  </Button>
                </motion.div>
              ))}
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              variant="outline"
              size="lg"
              onClick={handleRunAnother}
              className="gap-2"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Run Another Dataset
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={handleRestart}
              className="gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Restart Workflow
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
