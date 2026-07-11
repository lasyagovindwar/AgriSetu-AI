import { useState } from "react";
import { 
  useListBatches, useCreateBatch, useDeleteBatch, 
  useListWarehouses, useListProducts, usePredictBatch,
  useGetBatchQrCode
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Search, Plus, Trash2, RefreshCw, QrCode, Download, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";

export default function Inventory() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  const { data: batchRes, isLoading, refetch } = useListBatches(
    { search, page }, 
    { query: { queryKey: ["batches", page, search] } }
  );

  const batches = batchRes?.items || [];
  
  const deleteMutation = useDeleteBatch();
  const predictMutation = usePredictBatch();

  const handleDelete = (id: number) => {
    if(confirm("Delete this batch?")) {
      deleteMutation.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Deleted", description: "Batch removed" });
          // Force reload
          window.location.reload(); 
        }
      });
    }
  };

  const handlePredict = (id: number) => {
    predictMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Prediction Updated", description: "AI engine re-scored the batch" });
        window.location.reload();
      }
    });
  };

  const getRiskColor = (score: number) => {
    if (score > 80) return "text-destructive font-bold";
    if (score > 40) return "text-secondary font-bold";
    return "text-primary font-bold";
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Inventory</h1>
          <p className="text-muted-foreground">Manage active batches and AI risk scores.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline"><Download className="h-4 w-4 mr-2" /> Export</Button>
          <Button><Plus className="h-4 w-4 mr-2" /> Add Batch</Button>
        </div>
      </div>

      <div className="bg-card border rounded-lg overflow-hidden">
        <div className="p-4 border-b flex gap-4 bg-muted/20">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search batches..." 
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select className="w-40">
            <option value="">All Risks</option>
            <option value="high">High Risk</option>
            <option value="medium">Medium Risk</option>
            <option value="low">Low Risk</option>
          </Select>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Warehouse</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Risk Score</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {batches.map((b: any) => (
              <TableRow key={b.id}>
                <TableCell className="font-mono text-xs">{b.batchCode}</TableCell>
                <TableCell className="font-medium">{b.productName}</TableCell>
                <TableCell>{b.warehouseName}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="capitalize">{b.status.replace('_', ' ')}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className={getRiskColor(b.riskScore)}>{b.riskScore}</span>
                    <Badge variant={b.spoilageLabel === 'high' ? 'destructive' : b.spoilageLabel === 'medium' ? 'secondary' : 'default'} className="text-[10px] px-1 py-0 h-5">
                      {b.spoilageLabel}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handlePredict(b.id)} title="Re-run AI">
                      <RefreshCw className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(b.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {batches.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No inventory found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
