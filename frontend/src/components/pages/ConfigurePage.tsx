import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Target, TrendingUp, Clock, Shield, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useAppStore, ModelingObjective } from "@/store/appStore";
import { cn } from "@/lib/utils";

const objectives = [
  {
    value: "classification" as const,
    label: "Classification",
    description: "Predict categories or classes",
    icon: Target,
  },
  {
    value: "regression" as const,
    label: "Regression",
    description: "Predict numerical values",
    icon: TrendingUp,
  },
  {
    value: "time-series" as const,
    label: "Time-Series Forecasting",
    description: "Predict future values over time",
    icon: Clock,
  },
];

export function ConfigurePage() {
  const {
    setStep,
    uploadedFile,
    modelingObjective,
    setModelingObjective,
    targetColumn,
    setTargetColumn,
    timeColumn,
    setTimeColumn,
    cleaningStrategy,
    setCleaningStrategy,
  } = useAppStore();

  const dateColumns = uploadedFile?.headers.filter(
    (h) =>
      h.toLowerCase().includes("date") ||
      h.toLowerCase().includes("time") ||
      h.toLowerCase().includes("timestamp")
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center">
          <Button variant="ghost" onClick={() => setStep("upload")} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div className="flex-1 text-center">
            <span className="font-semibold">Step 2 of 4</span>
            <span className="text-muted-foreground ml-2">— Configuration</span>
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
          <h1 className="text-3xl font-bold text-center mb-2">Configure Your Run</h1>
          <p className="text-muted-foreground text-center mb-8">
            Tell us about your machine learning objective
          </p>

          {/* Modeling Objective */}
          <Card variant="elevated" className="mb-6">
            <CardHeader>
              <CardTitle>Modeling Objective</CardTitle>
              <CardDescription>What type of prediction do you want to make?</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={modelingObjective || ""}
                onValueChange={(v) => setModelingObjective(v as ModelingObjective)}
                className="space-y-3"
              >
                {objectives.map((objective) => (
                  <Label
                    key={objective.value}
                    htmlFor={objective.value}
                    className={cn(
                      "flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all",
                      modelingObjective === objective.value
                        ? "border-primary bg-accent"
                        : "border-border hover:border-primary/50"
                    )}
                  >
                    <RadioGroupItem value={objective.value} id={objective.value} />
                    <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center">
                      <objective.icon className="h-5 w-5 text-secondary-foreground" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{objective.label}</p>
                      <p className="text-sm text-muted-foreground">{objective.description}</p>
                    </div>
                  </Label>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Target Column */}
          <Card variant="elevated" className="mb-6">
            <CardHeader>
              <CardTitle>Target Column</CardTitle>
              <CardDescription>Optional — the AI can infer this automatically</CardDescription>
            </CardHeader>
            <CardContent>
              <Select value={targetColumn || ""} onValueChange={setTargetColumn}>
                <SelectTrigger>
                  <SelectValue placeholder="Select target column (optional)" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  {uploadedFile?.headers.map((header) => (
                    <SelectItem key={header} value={header}>
                      {header}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Time Column (conditional) */}
          {modelingObjective === "time-series" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Card variant="elevated" className="mb-6">
                <CardHeader>
                  <CardTitle>Time Column</CardTitle>
                  <CardDescription>Select the column containing timestamps</CardDescription>
                </CardHeader>
                <CardContent>
                  <Select value={timeColumn || ""} onValueChange={setTimeColumn}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select time column" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover">
                      {(dateColumns?.length ? dateColumns : uploadedFile?.headers)?.map((header) => (
                        <SelectItem key={header} value={header}>
                          {header}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Cleaning Strategy */}
          <Card variant="elevated" className="mb-8">
            <CardHeader>
              <CardTitle>Cleaning Strategy</CardTitle>
              <CardDescription>Choose how aggressively the AI should clean</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/50">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "h-10 w-10 rounded-lg flex items-center justify-center transition-colors",
                      cleaningStrategy === "conservative" ? "bg-success/20" : "bg-warning/20"
                    )}
                  >
                    {cleaningStrategy === "conservative" ? (
                      <Shield className="h-5 w-5 text-success" />
                    ) : (
                      <Zap className="h-5 w-5 text-warning" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">
                      {cleaningStrategy === "conservative" ? "Conservative" : "Aggressive"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {cleaningStrategy === "conservative"
                        ? "Safe defaults, minimal data loss"
                        : "Maximum automation, aggressive cleaning"}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={cleaningStrategy === "aggressive"}
                  onCheckedChange={(checked) =>
                    setCleaningStrategy(checked ? "aggressive" : "conservative")
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep("upload")} className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <Button
              variant="hero"
              size="lg"
              onClick={() => setStep("processing")}
              disabled={!modelingObjective}
              className="gap-2"
            >
              Run Agent
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
