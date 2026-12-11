"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Choice, EmptyState, ErrorState, PageHeader, Pagination } from "@/components/common";
import { ItemCard } from "@/components/item-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/lib/api";
import { statusLabel } from "@/lib/labels";
import type { Category, Item, Paginated } from "@/lib/types";

const tabs = [
  { value: "", label: "All" },
  { value: "lost", label: "Lost items" },
  { value: "found", label: "Found items" },
];

export function ItemList() {
  const params = useSearchParams();
  const [filters, setFilters] = useState({
    q: params.get("q") ?? "",
    type: params.get("type") ?? "",
    status: params.get("status") ?? "",
    category_id: "",
    mine: "",
    page: 1,
  });
  const [search, setSearch] = useState(params.get("q") ?? "");

  // Tunggu pengguna berhenti mengetik sebelum memanggil API.
  useEffect(() => {
    const timer = setTimeout(() => setFilters((f) => (f.q === search.trim() ? f : { ...f, q: search.trim(), page: 1 })), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const query = new URLSearchParams(
    Object.entries(filters).filter(([, value]) => value !== "").map(([key, value]) => [key, String(value)]),
  );
  const { data, error, loading, reload } = useApi<Paginated<Item>>(`/items?${query}`);
  const categories = useApi<{ data: Category[] }>("/categories");
  const update = (patch: Partial<typeof filters>) => setFilters((f) => ({ ...f, ...patch, page: 1 }));

  return (
    <>
      <PageHeader title="Lost and found items" description="Search by name or location, then open a report to file a claim." />

      <div className="panel p-5 sm:p-7">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_15rem_12rem]">
          <div className="space-y-2 sm:col-span-2 lg:col-span-1">
            <label htmlFor="cari" className="text-sm font-semibold">Search items or locations</label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-muted-foreground" aria-hidden />
              <Input id="cari" type="search" placeholder="Wallet, library" className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-semibold" aria-hidden>Category</p>
            <Choice label="Category" placeholder="All categories" value={filters.category_id} onChange={(category_id) => update({ category_id })}
              options={(categories.data?.data ?? []).map((c) => ({ value: String(c.id), label: c.name }))} />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-semibold" aria-hidden>Status</p>
            <Choice label="Status" placeholder="All statuses" value={filters.status} onChange={(status) => update({ status })}
              options={Object.entries(statusLabel).map(([value, label]) => ({ value, label }))} />
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-1 rounded-full bg-background p-1" role="group" aria-label="Report type">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                aria-pressed={filters.type === tab.value}
                onClick={() => update({ type: tab.value })}
                className={`min-h-9 flex-1 rounded-full px-3 text-sm font-medium transition-colors sm:flex-none sm:px-5 ${filters.type === tab.value ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <Button variant={filters.mine ? "default" : "outline"} aria-pressed={!!filters.mine} onClick={() => update({ mine: filters.mine ? "" : "1" })}>
            My reports
          </Button>
        </div>
      </div>

      <div className="mt-10">
        {error ? (
          <ErrorState message={error.message} onRetry={reload} />
        ) : !data ? (
          <div className="space-y-4">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-40 rounded-3xl" />)}
          </div>
        ) : data.data.length === 0 ? (
          <EmptyState title="No matching items">Change your keyword or filters, or create a new report.</EmptyState>
        ) : (
          <div aria-busy={loading} className={loading ? "opacity-60" : ""}>
            <h2 className="mb-5 text-2xl sm:text-3xl" role="status">{data.meta.total} {data.meta.total === 1 ? "report" : "reports"} found</h2>
            <div className="space-y-4">
              {data.data.map((item) => <ItemCard key={item.id} item={item} />)}
            </div>
            <Pagination page={data.meta.current_page} lastPage={data.meta.last_page} onChange={(page) => setFilters((f) => ({ ...f, page }))} />
          </div>
        )}
      </div>
    </>
  );
}
