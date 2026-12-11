"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";
import { FileDown, HandHelping, House, LogOut, Menu, PackageSearch, Plus, Tags, Users } from "lucide-react";
import { Avatar, ErrorState, Logo } from "@/components/common";
import { Footer } from "@/components/footer";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { api, useApi } from "@/lib/api";
import type { User } from "@/lib/types";

const UserContext = createContext<User | null>(null);

export function useUser() {
  const user = useContext(UserContext);
  if (!user) throw new Error("useUser must be used inside AppShell");
  return user;
}

const mainNav = [
  { href: "/dashboard", label: "Home", icon: House },
  { href: "/barang", label: "Items", icon: PackageSearch },
  { href: "/klaim", label: "Claims", icon: HandHelping },
  { href: "/laporan", label: "PDF Report", icon: FileDown },
];

const adminNav = [
  { href: "/admin/kategori", label: "Categories", icon: Tags },
  { href: "/admin/pengguna", label: "Users", icon: Users },
];

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

function Drawer({ user, onNavigate }: { user: User; onNavigate: () => void }) {
  const pathname = usePathname();

  const links = (items: typeof mainNav) =>
    items.map(({ href, label, icon: Icon }) => {
      const active = isActive(pathname, href);
      return (
        <Link
          key={href}
          href={href}
          onClick={onNavigate}
          aria-current={active ? "page" : undefined}
          className={`flex min-h-11 items-center gap-3 rounded-full px-4 text-sm font-medium transition-colors ${active ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
        >
          <Icon className="size-4.5" aria-hidden />
          {label}
        </Link>
      );
    });

  async function logout() {
    await api("/auth/logout", { method: "POST" }).catch(() => null);
    window.location.href = "/";
  }

  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <Link href="/dashboard" onClick={onNavigate} className="mb-5 px-2 pt-1"><Logo /></Link>
      <Link href="/barang/baru" onClick={onNavigate} className={buttonVariants({ className: "mb-4 w-full" })}>
        <Plus aria-hidden /> New report
      </Link>
      <nav aria-label="Main menu" className="space-y-1">{links(mainNav)}</nav>
      {user.role === "admin" && (
        <nav aria-label="Admin menu" className="mt-6 space-y-1">
          <p className="px-3 pb-1 text-sm text-muted-foreground">Admin</p>
          {links(adminNav)}
        </nav>
      )}
      <div className="mt-auto border-t pt-4">
        <div className="flex items-center gap-3 px-2">
          <Avatar name={user.name} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-sm text-muted-foreground">{user.role === "admin" ? "Admin" : "Student"}</p>
          </div>
        </div>
        <Button variant="ghost" className="mt-2 w-full justify-start" onClick={logout}>
          <LogOut aria-hidden /> Log out
        </Button>
      </div>
    </div>
  );
}

function TopBar({ user }: { user: User }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const links = user.role === "admin" ? [...mainNav, ...adminNav] : mainNav;

  async function logout() {
    await api("/auth/logout", { method: "POST" }).catch(() => null);
    window.location.href = "/";
  }

  return (
    <header className="sticky top-3 z-30 mt-3 px-3 sm:px-4">
      <div className="glass mx-auto flex h-16 w-full max-w-7xl items-center gap-4 rounded-full pr-2.5 pl-5 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <Link href="/dashboard" aria-label="Findfy, go to home" className="justify-self-start rounded-md"><Logo /></Link>

        <nav aria-label="Main" className="hidden h-full items-center justify-center gap-5 lg:flex xl:gap-7">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(pathname, href) ? "page" : undefined}
              className="relative flex h-full items-center text-[0.9375rem] font-medium whitespace-nowrap after:absolute after:inset-x-0 after:bottom-3 after:h-0.5 after:origin-left after:scale-x-0 after:bg-foreground after:transition-transform hover:after:scale-x-100 aria-[current=page]:after:scale-x-100"
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center justify-end gap-2.5">
          <ThemeToggle />
          <Link href="/barang/baru" title="New report" className={buttonVariants({ className: "max-sm:size-11 max-sm:px-0 lg:max-xl:size-11 lg:max-xl:px-0" })}>
            <Plus aria-hidden /> <span className="max-sm:sr-only lg:max-xl:sr-only">New report</span>
          </Link>
          <Button variant="outline" className="hidden lg:inline-flex" onClick={logout} title={`Log out of ${user.name}`}>Log out</Button>
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger render={<Button variant="outline" size="icon" aria-label="Open menu" className="lg:hidden" />}>
              <Menu />
            </SheetTrigger>
            <SheetContent side="right" className="bg-popover/75 backdrop-blur-2xl backdrop-saturate-200">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <Drawer user={user} onNavigate={() => setMenuOpen(false)} />
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { data, error, reload } = useApi<{ data: User }>("/me");

  if (error) return <div className="m-auto w-full max-w-md p-6"><ErrorState message={error.message} onRetry={reload} /></div>;
  if (!data) {
    return (
      <div className="mx-auto w-full max-w-7xl space-y-4 p-8" aria-busy="true" aria-label="Loading">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    );
  }
  const user = data.data;

  return (
    <UserContext.Provider value={user}>
      <TopBar user={user} />
      <main className="flex-1">
        <div className="enter mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14">{children}</div>
      </main>
      <Footer />
    </UserContext.Provider>
  );
}
