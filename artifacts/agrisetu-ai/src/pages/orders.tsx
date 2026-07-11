import { useListOrders } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function Orders() {
  const { data: orders, isLoading } = useListOrders({ query: { queryKey: ["orders"] }});

  if (isLoading) return <div className="p-8 animate-pulse">Loading orders...</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight">Customer Orders</h1>
        <p className="text-muted-foreground">Manage fulfillment pipeline.</p>
      </div>

      <div className="bg-card border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Batch Assigned</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders?.map((o: any) => (
              <TableRow key={o.id}>
                <TableCell>#{o.id}</TableCell>
                <TableCell className="font-medium">{o.customerName}</TableCell>
                <TableCell className="font-mono text-xs">{o.batchCode}</TableCell>
                <TableCell>{o.quantity}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="capitalize">{o.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
            {(!orders || orders.length === 0) && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  No orders found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
