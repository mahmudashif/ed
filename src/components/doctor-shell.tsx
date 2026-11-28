import Link from "next/link";
import { Activity, Bell, LogOut, Search } from "lucide-react";
import { logout } from "@/app/actions";
import { SideNavigation } from "@/components/side-navigation";

export function DoctorShell({
  children,
  name,
  email,
}: {
  children: React.ReactNode;
  name: string;
  email: string;
}) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return (
    <div className="app-frame">
      <aside className="sidebar">
        <Link className="brand" href="/dashboard">
          <span className="brand-mark"><Activity size={21} strokeWidth={2.5} /></span>
          <span>doctor<span className="brand-accent">hub</span><small>Practice management</small></span>
        </Link>
        <div className="workspace-label">WORKSPACE</div>
        <SideNavigation />
        <div className="sidebar-bottom">
          <div className="sidebar-help"><div className="help-icon"><Bell size={17} /></div><div><strong>Here to help</strong><span>Support is coming soon</span></div></div>
          <div className="sidebar-user">
            <div className="avatar">{initials || "DR"}</div>
            <div className="sidebar-user-info"><strong>{name}</strong><span>{email}</span></div>
            <form action={logout}><button className="icon-button logout-button" title="Sign out" aria-label="Sign out"><LogOut size={17} /></button></form>
          </div>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark"><Activity size={18} /></span>doctor<span className="brand-accent">hub</span></div>
          <Link className="topbar-search" href="/patients"><Search size={17} /><span>Search patients</span></Link>
        </header>
        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}
