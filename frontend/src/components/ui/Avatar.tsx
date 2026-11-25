import type { HTMLAttributes, ReactElement } from "react";

import { cn } from "../../lib/utils";

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  name?: string;
  src?: string;
  size?: number;
}

function initials(name: string = ""): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function Avatar({
  name,
  src,
  size = 40,
  className,
  ...props
}: AvatarProps): ReactElement {
  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] font-semibold overflow-hidden ring-2 ring-[var(--surface)]",
        className
      )}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      {...props}
    >
      {(src ? ((
        <img src={src} alt={name} className="w-full h-full object-cover" />
      )) : ((
        <span>{initials(name) || "?"}</span>
      )))}
    </div>
  );
}
