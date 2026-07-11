import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-center p-4">
      <div className="text-destructive font-mono text-6xl font-bold mb-4">404</div>
      <h1 className="text-3xl font-display font-bold mb-2">Sector Not Found</h1>
      <p className="text-muted-foreground max-w-md mb-8">
        The route you are trying to access does not exist in the active supply chain layout.
      </p>
      <Link href="/dashboard">
        <Button>Return to Dashboard</Button>
      </Link>
    </div>
  );
}
