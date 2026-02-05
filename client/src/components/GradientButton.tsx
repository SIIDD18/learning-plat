import * as React from "react";
import { cn } from "@/lib/utils";

export default function GradientButton({
  className,
  loading,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      {...props}
      className={cn(
        "relative inline-flex items-center justify-center gap-2",
        "px-5 py-3 rounded-xl font-semibold",
        "text-primary-foreground",
        "bg-gradient-to-r from-primary to-primary/80",
        "shadow-lg shadow-primary/20",
        "hover:shadow-xl hover:shadow-primary/25 hover:-translate-y-0.5",
        "active:translate-y-0 active:shadow-md",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none",
        "transition-all duration-200 ease-out",
        "focus:outline-none focus-visible:ring-4 focus-visible:ring-ring/20",
        className,
      )}
      disabled={props.disabled || loading}
    >
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <span className="h-4 w-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
          <span>{props.children ?? "Working..."}</span>
        </span>
      ) : (
        props.children
      )}
    </button>
  );
}
