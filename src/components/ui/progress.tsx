import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function Progress({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const v = Math.max(0, Math.min(100, value));
  // Animates from 0 up to the real value on mount/change, rather than
  // snapping straight to it — the width transition below is what actually
  // animates the bar; this just gives it something to transition FROM.
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setDisplay(v));
    return () => cancelAnimationFrame(frame);
  }, [v]);
  return (
    <div
      className={cn("h-1 w-full overflow-hidden rounded-full bg-surface-2", className)}
      role="progressbar"
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full bg-primary transition-[width] duration-700 ease-[var(--ease-out)]"
        style={{ width: `${display}%` }}
      />
    </div>
  );
}
