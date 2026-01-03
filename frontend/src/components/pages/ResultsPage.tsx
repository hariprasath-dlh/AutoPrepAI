import { motion } from "framer-motion";
import { ArrowRight, Database, Wrench, Sparkles, TrendingUp, FileSpreadsheet, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppStore } from "@/store/appStore";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

// Mock data for tables
const rawDataPreview = [
  { id: 1, age: "32", income: "45000", category: "A", missing: "-" },
  { id: 2, age: "", income: "62000", category: "B", missing: "Yes" },
  { id: 3, age: "28", income: "", category: "A", missing: "Yes" },
  { id: 4, age: "45", income: "78000", category: "C", missing: "-" },
  { id: 5, age: "37", income: "55000", category: "", missing: "Yes" },
];

const cleanedDataPreview = [
  { id: 1, age: 32, income: 45000, category: "A", age_normalized: 0.4 },
  { id: 2, age: 35, income: 62000, category: "B", age_normalized: 0.5 },
  { id: 3, age: 28, income: 55000, category: "A", age_normalized: 0.3 },
  { id: 4, age: 45, income: 78000, category: "C", age_normalized: 0.7 },
  { id: 5, age: 37, income: 55000, category: "B", age_normalized: 0.55 },
];

const engineeredDataPreview = [
  { id: 1, income_log: 4.65, age_income_ratio: 0.0007, category_A: 1, category_B: 0 },
  { id: 2, income_log: 4.79, age_income_ratio: 0.0006, category_A: 0, category_B: 1 },
  { id: 3, income_log: 4.74, age_income_ratio: 0.0005, category_A: 1, category_B: 0 },
  { id: 4, income_log: 4.89, age_income_ratio: 0.0006, category_A: 0, category_B: 0 },
  { id: 5, income_log: 4.74, age_income_ratio: 0.0007, category_A: 0, category_B: 1 },
];

const explanations = [
  { title: "Missing Values Imputed", description: "Used median imputation for numerical columns and mode for categorical" },
  { title: "Outliers Handled", description: "Applied IQR-based clipping to prevent extreme values from affecting model" },
  { title: "Feature Scaling", description: "Normalized age and income columns to 0-1 range for better model convergence" },
  { title: "Category Encoding", description: "One-hot encoded categorical features for model compatibility" },
  { title: "Log Transform", description: "Applied log transformation to income to handle right-skewed distribution" },
  { title: "Interaction Features", description: "Created age_income_ratio to capture relationship between variables" },
];

export function ResultsPage() {
  const { setStep, resultMetrics, rawPreview, cleanedPreview, engineeredPreview } = useAppStore();

  const metricData = resultMetrics
    ? [
      { name: "Before", value: resultMetrics.beforeMetric, color: "hsl(var(--muted-foreground))" },
      { name: "After", value: resultMetrics.afterMetric, color: "hsl(var(--success))" },
    ]
    : [];

  const summaryCards = resultMetrics
    ? [
      { label: "Rows Processed", value: resultMetrics.rowsProcessed.toLocaleString(), icon: Database },
      { label: "Issues Resolved", value: resultMetrics.issuesResolved.toLocaleString(), icon: Wrench },
      { label: "Features Generated", value: resultMetrics.featuresGenerated.toString(), icon: Sparkles },
      { label: `Final ${resultMetrics.metricName}`, value: (resultMetrics.modelMetric * 100).toFixed(1) + "%", icon: TrendingUp },
    ]
    : [];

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
          <Button onClick={() => setStep("download")} className="gap-2">
            Download Results
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Processing Complete</h1>
            <p className="text-muted-foreground">
              Your dataset has been cleaned and enhanced with new features
            </p>
          </div>

          {/* Summary Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {summaryCards.map((card, index) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card variant="elevated">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-xl bg-accent flex items-center justify-center">
                        <card.icon className="h-6 w-6 text-accent-foreground" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">{card.value}</p>
                        <p className="text-sm text-muted-foreground">{card.label}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-6 mb-8">
            {/* Dataset Previews */}
            <div className="lg:col-span-2">
              <Card variant="elevated">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileSpreadsheet className="h-5 w-5" />
                    Dataset Preview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="raw">
                    <TabsList className="mb-4">
                      <TabsTrigger value="raw">Raw</TabsTrigger>
                      <TabsTrigger value="cleaned">Cleaned</TabsTrigger>
                      <TabsTrigger value="engineered">Engineered</TabsTrigger>
                    </TabsList>

                    <TabsContent value="raw">
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b">
                              {rawPreview && rawPreview.length > 0 && Object.keys(rawPreview[0]).map((key) => (
                                <th key={key} className="text-left p-3 font-medium">
                                  {key}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {rawPreview?.map((row, idx) => (
                              <tr key={idx} className="border-b last:border-0">
                                {Object.values(row).map((val: any, i) => (
                                  <td key={i} className="p-3 text-muted-foreground text-ellipsis overflow-hidden max-w-[200px] whitespace-nowrap">
                                    {(val === null || val === undefined || val === "") ? <Badge variant="warning">Missing</Badge> : String(val)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </TabsContent>

                    <TabsContent value="cleaned">
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b">
                              {cleanedPreview && cleanedPreview.length > 0 && Object.keys(cleanedPreview[0]).map((key) => (
                                <th key={key} className="text-left p-3 font-medium">
                                  {key}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {cleanedPreview?.map((row, idx) => (
                              <tr key={idx} className="border-b last:border-0">
                                {Object.values(row).map((val: any, i) => (
                                  <td key={i} className="p-3 text-muted-foreground">
                                    {String(val)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </TabsContent>

                    <TabsContent value="engineered">
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b">
                              {engineeredPreview && engineeredPreview.length > 0 && Object.keys(engineeredPreview[0]).map((key) => (
                                <th key={key} className="text-left p-3 font-medium">
                                  {key}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {engineeredPreview?.map((row, idx) => (
                              <tr key={idx} className="border-b last:border-0">
                                {Object.values(row).map((val: any, i) => (
                                  <td key={i} className="p-3 text-muted-foreground">
                                    {String(val)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </div>

            {/* Model Performance */}
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Model Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={metricData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                      <XAxis type="number" domain={[0, 1]} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} />
                      <YAxis type="category" dataKey="name" width={50} />
                      <Tooltip
                        formatter={(value: number) => `${(value * 100).toFixed(1)}%`}
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                        {metricData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 p-4 bg-success/10 rounded-xl">
                  <p className="text-sm font-medium text-success">
                    +{resultMetrics ? ((resultMetrics.afterMetric - resultMetrics.beforeMetric) / resultMetrics.beforeMetric * 100).toFixed(1) : 0}% improvement
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    After feature engineering
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Explainability */}
          <Card variant="elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="h-5 w-5" />
                What Was Done
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {explanations.map((item, index) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + index * 0.05 }}
                    className="p-4 rounded-xl bg-secondary/50"
                  >
                    <h4 className="font-medium mb-1">{item.title}</h4>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
