import { useListShipments } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Truck, Clock, Map } from "lucide-react";

export default function Shipments() {
  const { data: shipments, isLoading } = useListShipments({}, { query: { queryKey: ["shipments"] }});

  if (isLoading) return <div className="p-8 animate-pulse">Loading logistics...</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight">Shipments</h1>
        <p className="text-muted-foreground">Active transit routes and priority queue.</p>
      </div>

      <div className="bg-card border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Batch</TableHead>
              <TableHead>Route</TableHead>
              <TableHead>Vehicle</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>ETA</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shipments?.map((s: any) => (
              <TableRow key={s.id}>
                <TableCell className="font-mono text-xs">{s.batchCode}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-sm">
                    <span>{s.origin}</span>
                    <Map className="h-3 w-3 text-muted-foreground" />
                    <span>{s.destination}</span>
                  </div>
                </TableCell>
                <TableCell className="capitalize">{s.vehicleType.replace('_', ' ')}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={
                    s.status === 'delayed' ? 'border-destructive text-destructive' :
                    s.status === 'in_transit' ? 'border-primary text-primary' : ''
                  }>
                    {s.status.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className={`font-bold ${s.priorityScore > 80 ? 'text-destructive' : 'text-primary'}`}>
                    {s.priorityScore}
                  </span>
                </TableCell>
                <TableCell className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {s.eta ? new Date(s.eta).toLocaleTimeString() : 'N/A'}
                </TableCell>
              </TableRow>
            ))}
            {(!shipments || shipments.length === 0) && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No active shipments.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
