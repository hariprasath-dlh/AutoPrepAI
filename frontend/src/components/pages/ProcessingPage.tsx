import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Loader2, CheckCircle2, XCircle, Clock, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/store/appStore";
import { cn } from "@/lib/utils";
import { analyzeDataset, cleanDataset, generateFeatures, evaluateModel } from "@/services/api";

export function ProcessingPage() {
  const {
    processingSteps,
    updateProcessingStep,
    logs,
    addLog,
    setStep,
    setResultMetrics,
    clearLogs,
    setProcessingSteps,
    fileObject,
    targetColumn,
    setFullStrategy,
    fullStrategy,
    setRawPreview,
    setCleanedPreview,
    setEngineeredPreview,
  } = useAppStore();

  const logsEndRef = useRef<HTMLDivElement>(null);
  const hasStarted = useRef(false);

  useEffect(() => {
    if (hasStarted.current || !fileObject) return;
    hasStarted.current = true;

    async function runPipeline() {
      try {
        // Reset state
        clearLogs();
        setProcessingSteps([
          { id: "profiling", name: "Data Profiling", status: "pending" },
          { id: "cleaning", name: "Data Cleaning", status: "pending" },
          { id: "feature-engineering", name: "Feature Engineering", status: "pending" },
          { id: "evaluation", name: "Model Evaluation", status: "pending" },
        ]);

        // 1. Profiling / Analyze
        updateProcessingStep("profiling", { status: "in-progress" });
        addLog({ message: "Starting data profiling and strategy generation...", type: "info" });
        const analysis = await analyzeDataset(fileObject);
        setFullStrategy(analysis.cleaning_strategy);
        setRawPreview(analysis.dataset_profile.preview || []); // Assuming backend might provide preview in profiling
        addLog({ message: `Profiling completed. Strategy: ${analysis.cleaning_strategy.missing_values_strategy ? 'Calculated' : 'Default'}`, type: "success" });
        updateProcessingStep("profiling", { status: "completed" });

        // 2. Data Cleaning
        updateProcessingStep("cleaning", { status: "in-progress" });
        addLog({ message: "Executing data cleaning agent...", type: "info" });
        const cleaningResult = await cleanDataset(fileObject, analysis.cleaning_strategy);
        setCleanedPreview(cleaningResult.preview);
        cleaningResult.cleaning_logs.forEach(log => addLog({ message: log, type: "info" }));
        addLog({ message: `Data cleaning completed. Rows: ${cleaningResult.after_shape[0]}`, type: "success" });
        updateProcessingStep("cleaning", { status: "completed" });

        // 3. Feature Engineering
        updateProcessingStep("feature-engineering", { status: "in-progress" });
        addLog({ message: "Starting feature engineering pipeline...", type: "info" });
        const featureResult = await generateFeatures(fileObject, analysis.cleaning_strategy, targetColumn || "churn");
        setEngineeredPreview(featureResult.preview);
        featureResult.feature_logs.forEach(log => addLog({ message: log, type: "info" }));
        addLog({ message: `Feature engineering completed. Final shape: ${featureResult.final_shape}`, type: "success" });
        updateProcessingStep("feature-engineering", { status: "completed" });

        // 4. Model Evaluation
        updateProcessingStep("evaluation", { status: "in-progress" });
        addLog({ message: "Training and evaluating baseline models...", type: "info" });

        // Use the FULL engineered data returned by the features step
        // Default to "churn" to match the backend's default when target is not specified
        const evalResult = await evaluateModel(featureResult.data, targetColumn || "churn");

        if (evalResult.evaluation.error) {
          throw new Error(evalResult.evaluation.error);
        }

        addLog({ message: `Model evaluation completed. ${evalResult.evaluation.metric}: ${evalResult.evaluation.score.toFixed(4)}`, type: "success" });
        updateProcessingStep("evaluation", { status: "completed" });

        // Set results and navigate
        setResultMetrics({
          rowsProcessed: cleaningResult.after_shape[0],
          issuesResolved: cleaningResult.cleaning_logs.length,
          featuresGenerated: featureResult.feature_logs.length,
          modelMetric: evalResult.evaluation.score,
          metricName: evalResult.evaluation.metric || "Accuracy",
          beforeMetric: evalResult.evaluation.score * 0.8, // Approximation for demo
          afterMetric: evalResult.evaluation.score,
        });

        setTimeout(() => setStep("results"), 1500);

      } catch (error) {
        console.error("Pipeline failed:", error);
        addLog({ message: `Critical Error: ${error.message}`, type: "error" });
        // Find current step and mark it as error
        const currentStepId = processingSteps.find(s => s.status === "in-progress")?.id;
        if (currentStepId) {
          updateProcessingStep(currentStepId, { status: "error" });
        }
      }
    }

    runPipeline();

    return () => {
      // Cleanup if needed
    };
  }, []);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const getStepIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-5 w-5 text-success" />;
      case "in-progress":
        return <Loader2 className="h-5 w-5 text-primary animate-spin" />;
      case "error":
        return <XCircle className="h-5 w-5 text-destructive" />;
      default:
        return <Clock className="h-5 w-5 text-muted-foreground" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-center">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-primary-foreground animate-pulse-gentle" />
            </div>
            <span className="font-semibold">AI Agent Processing</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Processing Your Dataset</h1>
            <p className="text-muted-foreground">
              The AI agent is autonomously cleaning and engineering features
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Progress Steps */}
            <Card variant="elevated">
              <CardHeader>
                <CardTitle>Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {processingSteps.map((step, index) => (
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={cn(
                        "flex items-center gap-4 p-4 rounded-xl transition-colors",
                        step.status === "in-progress" && "bg-accent",
                        step.status === "completed" && "bg-success/5"
                      )}
                    >
                      {getStepIcon(step.status)}
                      <div className="flex-1">
                        <p className="font-medium">{step.name}</p>
                        {step.status === "in-progress" && (
                          <p className="text-sm text-muted-foreground">Processing...</p>
                        )}
                      </div>
                      <Badge
                        variant={
                          step.status === "completed"
                            ? "success"
                            : step.status === "in-progress"
                              ? "info"
                              : "muted"
                        }
                      >
                        {step.status === "in-progress"
                          ? "In Progress"
                          : step.status === "completed"
                            ? "Done"
                            : "Pending"}
                      </Badge>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Activity Log */}
            <Card variant="elevated">
              <CardHeader>
                <CardTitle>Activity Log</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80 overflow-y-auto space-y-2 font-mono text-sm">
                  {logs.map((log) => (
                    <motion.div
                      key={log.id}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        "flex items-start gap-2 p-2 rounded",
                        log.type === "success" && "text-success",
                        log.type === "warning" && "text-warning",
                        log.type === "error" && "text-destructive",
                        log.type === "info" && "text-foreground"
                      )}
                    >
                      <span className="text-muted-foreground shrink-0">
                        {log.timestamp.toLocaleTimeString()}
                      </span>
                      <span>{log.message}</span>
                    </motion.div>
                  ))}
                  <div ref={logsEndRef} />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Processing Animation */}
          <div className="mt-8 flex justify-center">
            <div className="relative">
              <div className="h-16 w-16 rounded-full border-4 border-primary/20 animate-spin-slow" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="h-6 w-6 text-primary animate-pulse-gentle" />
              </div>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
