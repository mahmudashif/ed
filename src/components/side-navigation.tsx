"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, ClipboardList, CreditCard, LayoutDashboard, Users } from "lucide-react";

const navigation = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/patients", label: "Patients", icon: Users },
  { href: "/appointments", label: "Appointments", icon: CalendarDays, muted: true },
  { href: "/reports", label: "Reports", icon: ClipboardList, muted: true },
  { href: "/wallet", label: "Points & billing", icon: CreditCard, muted: true },
];

export function SideNavigation() {
  const pathname = usePathname();

  return (
    <nav className="side-nav" aria-label="Main navigation">
      {navigation.map(({ href, label, icon: Icon, muted }) => {
        const active = !muted && (pathname === href || pathname.startsWith(`${href}/`));
        const className = `side-link${active ? " side-link-active" : ""}${muted ? " side-link-muted" : ""}`;
        return muted ? (
          <div key={href} aria-disabled="true" className={className}>
            <Icon size={18} />
            <span>{label}</span>
            <span className="nav-soon">Soon</span>
          </div>
        ) : (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={className}>
            <Icon size={18} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
