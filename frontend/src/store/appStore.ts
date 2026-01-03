import { create } from "zustand";

export type Step = "landing" | "upload" | "configure" | "processing" | "results" | "download";

export type ModelingObjective = "classification" | "regression" | "time-series";
export type CleaningStrategy = "conservative" | "aggressive";

export interface UploadedFile {
  name: string;
  size: number;
  headers: string[];
}

export interface ProcessingStep {
  id: string;
  name: string;
  status: "pending" | "in-progress" | "completed" | "error";
  message?: string;
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  message: string;
  type: "info" | "success" | "warning" | "error";
}

export interface ResultMetrics {
  rowsProcessed: number;
  issuesResolved: number;
  featuresGenerated: number;
  modelMetric: number;
  metricName: string;
  beforeMetric: number;
  afterMetric: number;
}

interface AppState {
  currentStep: Step;
  setStep: (step: Step) => void;

  // Upload state
  uploadedFile: UploadedFile | null;
  fileObject: File | null;
  setUploadedFile: (file: UploadedFile | null) => void;
  setFileObject: (file: File | null) => void;

  // Configuration state
  modelingObjective: ModelingObjective | null;
  setModelingObjective: (objective: ModelingObjective) => void;
  targetColumn: string | null;
  setTargetColumn: (column: string | null) => void;
  timeColumn: string | null;
  setTimeColumn: (column: string | null) => void;
  cleaningStrategy: CleaningStrategy;
  setCleaningStrategy: (strategy: CleaningStrategy) => void;
  fullStrategy: any | null;
  setFullStrategy: (strategy: any) => void;

  // Processing state
  processingSteps: ProcessingStep[];
  setProcessingSteps: (steps: ProcessingStep[]) => void;
  updateProcessingStep: (id: string, updates: Partial<ProcessingStep>) => void;
  logs: LogEntry[];
  addLog: (log: Omit<LogEntry, "id" | "timestamp">) => void;
  clearLogs: () => void;

  // Results state
  resultMetrics: ResultMetrics | null;
  setResultMetrics: (metrics: ResultMetrics) => void;
  rawPreview: any[] | null;
  setRawPreview: (preview: any[]) => void;
  cleanedPreview: any[] | null;
  setCleanedPreview: (preview: any[]) => void;
  engineeredPreview: any[] | null;
  setEngineeredPreview: (preview: any[]) => void;

  // Reset
  reset: () => void;
}

const initialProcessingSteps: ProcessingStep[] = [
  { id: "profiling", name: "Data Profiling", status: "pending" },
  { id: "cleaning", name: "Data Cleaning", status: "pending" },
  { id: "feature-engineering", name: "Feature Engineering", status: "pending" },
  { id: "evaluation", name: "Model Evaluation", status: "pending" },
  { id: "report", name: "Report Generation", status: "pending" },
];

export const useAppStore = create<AppState>((set) => ({
  currentStep: "landing",
  setStep: (step) => set({ currentStep: step }),

  uploadedFile: null,
  fileObject: null,
  setUploadedFile: (file) => set({ uploadedFile: file }),
  setFileObject: (file) => set({ fileObject: file }),

  modelingObjective: null,
  setModelingObjective: (objective) => set({ modelingObjective: objective }),
  targetColumn: null,
  setTargetColumn: (column) => set({ targetColumn: column }),
  timeColumn: null,
  setTimeColumn: (column) => set({ timeColumn: column }),
  cleaningStrategy: "conservative",
  setCleaningStrategy: (strategy) => set({ cleaningStrategy: strategy }),
  fullStrategy: null,
  setFullStrategy: (strategy) => set({ fullStrategy: strategy }),

  processingSteps: initialProcessingSteps,
  setProcessingSteps: (steps) => set({ processingSteps: steps }),
  updateProcessingStep: (id, updates) =>
    set((state) => ({
      processingSteps: state.processingSteps.map((step) =>
        step.id === id ? { ...step, ...updates } : step
      ),
    })),
  logs: [],
  addLog: (log) =>
    set((state) => ({
      logs: [
        ...state.logs,
        { ...log, id: crypto.randomUUID(), timestamp: new Date() },
      ],
    })),
  clearLogs: () => set({ logs: [] }),

  resultMetrics: null,
  setResultMetrics: (metrics) => set({ resultMetrics: metrics }),

  rawPreview: null,
  setRawPreview: (preview) => set({ rawPreview: preview }),
  cleanedPreview: null,
  setCleanedPreview: (preview) => set({ cleanedPreview: preview }),
  engineeredPreview: null,
  setEngineeredPreview: (preview) => set({ engineeredPreview: preview }),

  reset: () =>
    set({
      currentStep: "landing",
      uploadedFile: null,
      fileObject: null,
      modelingObjective: null,
      targetColumn: null,
      timeColumn: null,
      cleaningStrategy: "conservative",
      fullStrategy: null,
      processingSteps: initialProcessingSteps,
      logs: [],
      resultMetrics: null,
      rawPreview: null,
      cleanedPreview: null,
      engineeredPreview: null,
    }),
}));
