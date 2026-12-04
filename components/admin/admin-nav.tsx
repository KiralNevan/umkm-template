"use client";

import {
  Calendar,
  HelpCircle,
  History,
  Image,
  FileText,
  Inbox,
  LayoutDashboard,
  Package,
  Settings,
  Tags,
  Boxes,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { AdminNavItem } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const icons: Record<AdminNavItem["icon"], LucideIcon> = {
  dashboard: LayoutDashboard,
  products: Package,
  packages: Boxes,
  gallery: Image,
  faq: HelpCircle,
  categories: Tags,
  inbox: Inbox,
  calendar: Calendar,
  price: FileText,
  audit: History,
  settings: Settings,
};

export function AdminNav({
  items,
  orientation = "vertical",
}: {
  items: AdminNavItem[];
  orientation?: "vertical" | "horizontal";
}) {
  const pathname = usePathname();
  const horizontal = orientation === "horizontal";

  return (
    <nav
      aria-label="Navigasi admin"
      className={cn(
        horizontal ? "flex gap-2 overflow-x-auto pb-1" : "mt-8 space-y-1",
      )}
    >
      {items.map((item) => {
        const Icon = icons[item.icon];
        const active =
          pathname === item.href ||
          (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2 rounded-md text-sm font-medium transition-colors",
              horizontal ? "shrink-0 px-3 py-2" : "px-3 py-2.5",
              active
                ? "bg-sand text-cocoa font-semibold"
                : "text-muted-foreground hover:bg-sand/70 hover:text-cocoa",
            )}
            aria-current={active ? "page" : undefined}
          >
            <Icon className="size-4" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
