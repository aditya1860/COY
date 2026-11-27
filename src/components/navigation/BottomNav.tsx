"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Home } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/discover", label: "Discover", icon: Compass },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur-md shadow-nav pb-safe"
    >
      <div className="mx-auto flex h-16 max-w-md items-center justify-around px-6">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`group flex min-h-[44px] min-w-[88px] flex-col items-center justify-center gap-1 rounded-pill px-4 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? "text-accent"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-pill transition-colors ${
                  isActive
                    ? "bg-accent-soft text-accent"
                    : "group-hover:bg-surface-subtle"
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.25 : 1.9} aria-hidden="true" />
              </span>
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
