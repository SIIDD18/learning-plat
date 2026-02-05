import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export default function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "glass grain rounded-2xl border p-6 sm:p-8 text-center",
        className,
      )}
    >
      <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-br from-primary/15 to-accent/15 border border-border grid place-items-center shadow-sm">
        {icon}
      </div>
      <h3 className="mt-4 text-xl font-[750]">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">{description}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}
