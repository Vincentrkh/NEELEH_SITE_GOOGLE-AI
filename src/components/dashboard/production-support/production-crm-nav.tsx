"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function ProductionCrmNav({ lang }: { lang: "en" | "fa" }) {
  const pathname = usePathname() || "";
  const fa = lang === "fa";

  const items = [
    {
      href: "/dashboard/production-support/",
      label: fa ? "نمای کلی و درخواست‌ها" : "Overview & Requests",
      active:
        pathname === "/dashboard/production-support" ||
        pathname === "/dashboard/production-support/",
    },
    {
      href: "/dashboard/production-support/companies/",
      label: fa ? "شرکت‌ها و مخاطبان" : "Companies",
      active: pathname.startsWith("/dashboard/production-support/companies"),
    },
    {
      href: "/dashboard/production-support/pipeline/",
      label: fa ? "پایپ‌لاین فروش" : "Sales Pipeline",
      active:
        pathname.startsWith("/dashboard/production-support/pipeline") ||
        pathname.startsWith("/dashboard/production-support/leads"),
    },
    {
      href: "/dashboard/production-support/projects/",
      label: fa ? "پروژه‌های اجرایی" : "Projects & QC",
      active: pathname.startsWith("/dashboard/production-support/projects"),
    },
    {
      href: "/dashboard/production-support/readiness/",
      label: fa ? "آمادگی لانچ" : "Go-Live Readiness",
      active: pathname.startsWith("/dashboard/production-support/readiness"),
    },
  ];

  return (
    <nav className="flex flex-wrap items-center gap-1.5 border-b border-border pb-3">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
            item.active
              ? "bg-foreground text-background"
              : "border border-border bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
