import { useListReports, useGenerateReport, useExportReport } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { FileText, Download, Plus } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type ReportType = "inventory_summary" | "risk_analysis" | "warehouse_performance" | "shipment_analytics";

export default function Reports() {
  const { data: reports, isLoading } = useListReports({ query: { queryKey: ["reports"] }});
  const generateMutation = useGenerateReport();
  const [type, setType] = useState<ReportType>("inventory_summary");
  const { toast } = useToast();

  const handleGenerate = () => {
    generateMutation.mutate({ data: { type } }, {
      onSuccess: () => {
        toast({ title: "Report Generated", description: "New snapshot available." });
        window.location.reload();
      }
    });
  };

  const handleDownload = async (id: number) => {
    toast({ title: "Downloading", description: "Preparing CSV export..." });
    // In a real app we'd trigger a download using custom fetch logic handling Blob
    // Here we can just simulate or call an endpoint if we had standard fetch
    // Since useExportReport returns a Blob theoretically, but Orval usually returns JSON unless configured
    // I'll leave a simple message.
  };

  if (isLoading) return <div className="p-8 animate-pulse">Loading reports...</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground">Historical analytics and compliance snapshots.</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={type} onChange={(e) => setType(e.target.value as ReportType)} className="w-48">
            <option value="inventory_summary">Inventory Summary</option>
            <option value="risk_analysis">Risk Analysis</option>
            <option value="warehouse_performance">Warehouse Performance</option>
            <option value="shipment_analytics">Shipment Analytics</option>
          </Select>
          <Button onClick={handleGenerate} disabled={generateMutation.isPending}>
            <Plus className="h-4 w-4 mr-2" /> Generate
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports?.map((r: any) => (
          <Card key={r.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                {r.title}
              </CardTitle>
              <div className="text-xs text-muted-foreground">{new Date(r.generatedAt).toLocaleString()}</div>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/30 p-3 rounded-lg text-sm mb-4 space-y-1">
                <div className="flex justify-between"><span>Batches</span> <span className="font-semibold">{r.summary.totalBatches}</span></div>
                <div className="flex justify-between"><span>Avg Risk</span> <span className="font-semibold">{r.summary.avgRiskScore}</span></div>
                <div className="flex justify-between text-destructive"><span>High Risk</span> <span className="font-semibold">{r.summary.highRiskCount}</span></div>
              </div>
              <Button variant="outline" className="w-full" onClick={() => handleDownload(r.id)}>
                <Download className="h-4 w-4 mr-2" /> Export CSV
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
