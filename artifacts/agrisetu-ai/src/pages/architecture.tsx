import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Activity, Database, Server, Zap } from "lucide-react";

export default function Architecture() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight">System Architecture</h1>
        <p className="text-muted-foreground mt-2">How AgriSetu AI predicts and optimizes the perishable supply chain.</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              AI Prediction Engine
            </CardTitle>
            <CardDescription>Deterministic scoring based on environmental and logistical features</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-relaxed">
            <p>
              AgriSetu AI does not rely on a black-box neural network. Instead, it uses a highly tuned, deterministic, rule-based feature-engineering engine. This ensures absolute transparency and auditability for every decision made.
            </p>
            <h4 className="font-semibold text-foreground mt-4">Core Features Engineered:</h4>
            <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
              <li><strong>Temperature Delta:</strong> Variance between current temp and ideal product threshold.</li>
              <li><strong>Humidity Stress:</strong> Deviations causing mold or dehydration.</li>
              <li><strong>Logistics Decay:</strong> Transit time vs remaining shelf life.</li>
              <li><strong>Facility Health:</strong> Real-time warehouse capability scores.</li>
            </ul>
            <p>
              These inputs flow through our scoring matrix to output a <strong>Risk Score (0-100)</strong>, assigning a Spoilage Label and actionable recommendation (e.g., "Reroute", "Dispose", "Safe").
            </p>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" />
                Data Layer
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>Relational Postgres store handling inventory batches, shipment logs, warehouse metrics, and audit trails. Designed for concurrent multi-node writes from distributed sensors and scanners.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5 text-primary" />
                API & Notification Layer
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>Node.js backend exposing RESTful endpoints. The event system continuously monitors batch metrics and triggers real-time Alerts (temperature breach, expiry, delay) pushed to the frontend.</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Frontend Control Center
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>Built with React and Tailwind, offering a mission-critical "Command Room" UX.</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>JWT-based role authentication (Farmer to Retailer).</li>
              <li>Live dashboards and visual risk gradients.</li>
              <li>QR Code generation and CSV imports for seamless warehouse operations.</li>
            </ul>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
