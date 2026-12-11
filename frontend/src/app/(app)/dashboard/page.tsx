"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, ChevronRight, HandHelping } from "lucide-react";
import { useUser } from "@/components/app-shell";
import { TypeBadge } from "@/components/badges";
import { CategoryIcon } from "@/components/category-icon";
import { ErrorState, PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/lib/api";
import { formatDate } from "@/lib/labels";
import type { Claim, Dashboard, Paginated } from "@/lib/types";

function MonthlyChart({ monthly }: { monthly: Dashboard["monthly"] }) {
  const max = Math.max(1, ...monthly.flatMap((m) => [m.lost, m.found]));
  const name = (month: string, style: "short" | "long") =>
    new Intl.DateTimeFormat("id-ID", { month: style }).format(new Date(`${month}-01T00:00:00`));

  return (
    <figure>
      <div className="flex gap-4 text-sm">
        <span className="flex items-center gap-2"><span className="size-3 rounded-sm bg-lost" /> Hilang</span>
        <span className="flex items-center gap-2"><span className="size-3 rounded-sm bg-found" /> Temuan</span>
      </div>
      <div className="mt-4 flex h-48 items-stretch gap-3" aria-hidden>
        {monthly.map((m) => (
          <div key={m.month} className="flex flex-1 flex-col items-center gap-2">
            <div className="flex w-full flex-1 items-end justify-center gap-0.5 border-b">
              {(["lost", "found"] as const).map((type) => (
                <div key={type} className="flex h-full w-full max-w-7 flex-col items-center justify-end gap-1">
                  {m[type] > 0 && <span className="text-xs tabular-nums">{m[type]}</span>}
                  <div className={`w-full rounded-t ${type === "lost" ? "bg-lost" : "bg-found"}`} style={{ height: `${(m[type] / max) * 85}%` }} />
                </div>
              ))}
            </div>
            <span className="text-sm text-muted-foreground">{name(m.month, "short")}</span>
          </div>
        ))}
      </div>
      <table className="sr-only">
        <caption>Laporan per bulan</caption>
        <thead><tr><th>Bulan</th><th>Hilang</th><th>Temuan</th></tr></thead>
        <tbody>
          {monthly.map((m) => (
            <tr key={m.month}><td>{name(m.month, "long")}</td><td>{m.lost}</td><td>{m.found}</td></tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

function Todo({ isAdmin }: { isAdmin: boolean }) {
  const pending = useApi<Paginated<Claim>>("/claims?status=pending");
  const claims = pending.data?.data.slice(0, 3) ?? [];

  const tasks = [
    ...claims.map((claim) => ({
      key: `claim-${claim.id}`,
      href: "/klaim",
      icon: HandHelping,
      title: isAdmin ? `Verifikasi klaim: ${claim.item.title}` : `Klaim menunggu admin: ${claim.item.title}`,
      text: isAdmin ? `Diajukan ${claim.claimant.name} pada ${formatDate(claim.created_at)}` : `Anda ajukan pada ${formatDate(claim.created_at)}`,
    })),
  ];

  return (
    <section aria-labelledby="todo" className="panel overflow-hidden">
      <h2 id="todo" className="px-6 pt-6 pb-4 text-2xl">Perlu tindakan</h2>
      {tasks.length === 0 && (
        <p className="px-6 pb-6 text-muted-foreground">{pending.loading ? "Memuat…" : "Tidak ada klaim yang menunggu."}</p>
      )}
      <ul className="divide-y border-t">
        {tasks.map(({ key, href, icon: Icon, title, text }) => (
          <li key={key}>
            <Link href={href} className="group flex items-center gap-4 px-6 py-4 transition-colors hover:bg-muted">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold sm:truncate">{title}</span>
                <span className="block text-sm text-muted-foreground sm:truncate">{text}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Panel({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <section className="panel p-6">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 className="text-2xl">{title}</h2>
        <span className="text-sm text-muted-foreground">{note}</span>
      </div>
      {children}
    </section>
  );
}

function Bars({ rows }: { rows: { label: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <ul className="space-y-5">
      {rows.map((row) => (
        <li key={row.label} className="grid grid-cols-[8rem_1fr_1.5rem] items-center gap-3 text-sm">
          <span className="truncate">{row.label}</span>
          <span className="h-2.5 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-brand" style={{ width: `${(row.value / max) * 100}%` }} /></span>
          <span className="text-right font-semibold tabular-nums">{row.value}</span>
        </li>
      ))}
    </ul>
  );
}

function SearchBar() {
  const router = useRouter();
  const [q, setQ] = useState("");

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        router.push(q.trim() ? `/barang?q=${encodeURIComponent(q.trim())}` : "/barang");
      }}
      className="panel flex flex-col gap-3 p-5 sm:flex-row sm:items-end sm:p-7"
    >
      <div className="flex-1 space-y-2">
        <label htmlFor="cari" className="text-sm font-semibold">Cari barang atau lokasi</label>
        <Input id="cari" value={q} onChange={(event) => setQ(event.target.value)} maxLength={100} placeholder="Dompet cokelat, kunci motor, perpustakaan" />
      </div>
      <Button type="submit">Cari barang <ChevronRight aria-hidden /></Button>
    </form>
  );
}

export default function DashboardPage() {
  const user = useUser();
  const { data, error, reload } = useApi<Dashboard>("/dashboard");
  const isAdmin = user.role === "admin";

  if (error) return <ErrorState message={error.message} onRetry={reload} />;

  const header = (
    <>
      <PageHeader
        title={`Halo, ${user.name.split(" ")[0]}`}
        description={isAdmin ? "Ringkasan laporan barang dan klaim yang menunggu verifikasi." : "Ringkasan laporan barang di kampus dan klaim Anda."}
      />
      <SearchBar />
    </>
  );
  if (!data) return <>{header}<Skeleton className="mt-5 h-96 w-full rounded-3xl" /></>;

  const stats = [
    { label: "Barang masih dicari", value: data.totals.lost, href: "/barang?type=lost" },
    { label: "Temuan menunggu pemilik", value: data.totals.found, href: "/barang?type=found" },
    { label: "Barang sudah kembali", value: data.totals.returned, href: "/barang?status=returned" },
    { label: isAdmin ? "Klaim perlu diverifikasi" : "Klaim Anda yang menunggu", value: data.totals.pending_claims, href: "/klaim", highlight: true },
  ];
  const categories = data.categories.filter((c) => c.items_count).slice(0, 5);

  return (
    <>
      {header}

      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className={`group flex flex-col justify-between gap-6 rounded-3xl border p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/5 sm:p-7 ${stat.highlight ? "border-transparent bg-brand text-white" : "glass"}`}
          >
            <span className="flex items-center justify-between">
              <span className="font-bold tracking-tight text-4xl tabular-nums sm:text-5xl">{stat.value}</span>
              <ArrowUpRight className="size-5 opacity-50 transition-opacity group-hover:opacity-100" aria-hidden />
            </span>
            <span className={`text-sm ${stat.highlight ? "text-white/85" : "text-muted-foreground"}`}>{stat.label}</span>
          </Link>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Panel title="Laporan per bulan" note="6 bulan terakhir">
          <MonthlyChart monthly={data.monthly} />
        </Panel>
        <Panel title="Per kategori" note="Semua waktu">
          {categories.length ? <Bars rows={categories.map((c) => ({ label: c.name, value: c.items_count ?? 0 }))} /> : <p className="text-muted-foreground">Belum ada laporan.</p>}
        </Panel>
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
        <section aria-labelledby="recent" className="panel overflow-hidden">
          <div className="flex items-baseline justify-between gap-3 px-6 pt-6 pb-4">
            <h2 id="recent" className="text-2xl">Laporan terbaru</h2>
            <Link href="/barang" className="text-sm font-semibold text-brand underline-offset-4 hover:underline">Lihat semua</Link>
          </div>
          {data.recent.length === 0 ? (
            <p className="px-6 pb-6 text-muted-foreground">Belum ada laporan.</p>
          ) : (
            <ul className="divide-y border-t">
              {data.recent.map((item) => (
                <li key={item.id}>
                  <Link href={`/barang/${item.id}`} className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-muted">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-background"><CategoryIcon name={item.category.icon} className="size-4.5" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{item.title}</span>
                      <span className="block truncate text-sm text-muted-foreground">{item.location}</span>
                    </span>
                    <TypeBadge type={item.type} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <Todo isAdmin={isAdmin} />
      </div>
    </>
  );
}
