import { useListWarehouses, useCreateWarehouse, useDeleteWarehouse } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Thermometer, Droplets, Trash2, Plus, Activity } from "lucide-react";

export default function Warehouses() {
  const { data: warehouses, isLoading } = useListWarehouses();
  const deleteMutation = useDeleteWarehouse();

  const handleDelete = (id: number) => {
    if(confirm("Remove this warehouse?")) {
      deleteMutation.mutate({ id }, {
        onSuccess: () => window.location.reload()
      });
    }
  };

  if (isLoading) return <div className="p-8 animate-pulse">Loading warehouses...</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Warehouses</h1>
          <p className="text-muted-foreground">Monitor facility health and environmental status.</p>
        </div>
        <Button><Plus className="h-4 w-4 mr-2" /> Add Facility</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {warehouses?.map(w => (
          <Card key={w.id} className="relative overflow-hidden">
            <div className={`absolute top-0 left-0 w-1 h-full ${w.healthScore > 80 ? 'bg-primary' : w.healthScore > 50 ? 'bg-secondary' : 'bg-destructive'}`} />
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{w.name}</CardTitle>
                  <CardDescription className="flex items-center gap-1 mt-1">
                    <MapPin className="h-3 w-3" /> {w.location}
                  </CardDescription>
                </div>
                <Badge variant="outline" className="capitalize">{w.type.replace('_', ' ')}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted/50 p-3 rounded-lg flex flex-col items-center justify-center">
                    <Thermometer className="h-5 w-5 text-muted-foreground mb-1" />
                    <span className="font-bold text-lg">{w.currentTemperature}°C</span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Temp</span>
                  </div>
                  <div className="bg-muted/50 p-3 rounded-lg flex flex-col items-center justify-center">
                    <Droplets className="h-5 w-5 text-muted-foreground mb-1" />
                    <span className="font-bold text-lg">{w.currentHumidity}%</span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Humidity</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between border-t pt-4">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">Health Score</span>
                  </div>
                  <span className="font-bold">{w.healthScore}/100</span>
                </div>

                <Button variant="ghost" size="sm" className="w-full text-destructive hover:bg-destructive/10" onClick={() => handleDelete(w.id)}>
                  <Trash2 className="h-4 w-4 mr-2" /> Remove Facility
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {(!warehouses || warehouses.length === 0) && (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            No warehouses configured.
          </div>
        )}
      </div>
    </div>
  );
}
