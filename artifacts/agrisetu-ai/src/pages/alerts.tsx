import { useListAlerts, useMarkAlertRead, useDeleteAlert } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { ShieldAlert, AlertTriangle, Info, Thermometer, Trash2, CheckCircle } from "lucide-react";

export default function Alerts() {
  const { data: alerts, isLoading } = useListAlerts({}, { query: { queryKey: ["alerts"] }});
  const markRead = useMarkAlertRead();
  const deleteAlert = useDeleteAlert();

  const handleMarkRead = (id: number) => {
    markRead.mutate({ id }, { onSuccess: () => window.location.reload() });
  };
  
  const handleDelete = (id: number) => {
    deleteAlert.mutate({ id }, { onSuccess: () => window.location.reload() });
  };

  const getAlertIcon = (type: string) => {
    if (type === 'temperature_breach') return <Thermometer className="h-5 w-5" />;
    if (type === 'spoilage_risk') return <ShieldAlert className="h-5 w-5" />;
    return <AlertTriangle className="h-5 w-5" />;
  };

  const getSeverityColors = (severity: string) => {
    if (severity === 'critical') return "bg-destructive/10 text-destructive border-destructive/20";
    if (severity === 'high') return "bg-amber-500/10 text-amber-600 border-amber-500/20";
    if (severity === 'medium') return "bg-primary/10 text-primary border-primary/20";
    return "bg-muted text-muted-foreground border-border";
  };

  if (isLoading) return <div className="p-8 animate-pulse">Loading alerts...</div>;

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight">System Alerts</h1>
        <p className="text-muted-foreground">Real-time notifications from the AI engine and sensor network.</p>
      </div>

      <div className="space-y-4">
        {alerts?.map((a: any) => (
          <div key={a.id} className={`flex items-start justify-between p-5 rounded-xl border ${a.isRead ? 'opacity-70 bg-card' : 'bg-card shadow-sm'} ${getSeverityColors(a.severity)} transition-all`}>
            <div className="flex items-start gap-4">
              <div className="mt-1">
                {getAlertIcon(a.type)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold capitalize">{a.type.replace('_', ' ')}</h3>
                  {a.batchCode && <span className="text-xs font-mono bg-background px-2 py-0.5 rounded border">{a.batchCode}</span>}
                </div>
                <p className="text-sm mt-1 opacity-90">{a.message}</p>
                <div className="text-xs mt-2 opacity-70">
                  {new Date(a.createdAt).toLocaleString()}
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {!a.isRead && (
                <Button variant="outline" size="sm" className="h-8 bg-background" onClick={() => handleMarkRead(a.id)}>
                  <CheckCircle className="h-4 w-4 mr-2" /> Acknowledge
                </Button>
              )}
              <Button variant="ghost" size="sm" className="h-8 hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDelete(a.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
        {(!alerts || alerts.length === 0) && (
          <div className="text-center py-16 text-muted-foreground bg-card border rounded-xl">
            <Info className="h-8 w-8 mx-auto mb-4 opacity-50" />
            No active alerts. System operates within normal parameters.
          </div>
        )}
      </div>
    </div>
  );
}
