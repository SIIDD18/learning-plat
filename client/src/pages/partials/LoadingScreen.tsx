import { Loader2 } from "lucide-react";

export default function LoadingScreen({ label }: { label?: string }) {
  return (
    <div className="min-h-[60vh] grid place-items-center">
      <div className="glass grain rounded-2xl border px-6 py-5 flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <div className="text-sm">
          <div className="font-semibold">Loading</div>
          <div className="text-muted-foreground">{label ?? "Please wait…"}</div>
        </div>
      </div>
    </div>
  );
}
