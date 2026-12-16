"use client";

import { useState } from "react";
import { FileDown } from "lucide-react";
import { useUser } from "@/components/app-shell";
import { Choice, Field, PageHeader } from "@/components/common";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApi } from "@/lib/api";
import { statusLabel } from "@/lib/labels";
import type { Category } from "@/lib/types";

const empty = { type: "", status: "", category_id: "", from: "", to: "" };

export default function ReportPage() {
  const isAdmin = useUser().role === "admin";
  const categories = useApi<{ data: Category[] }>("/categories");
  const [filters, setFilters] = useState(empty);
  const set = (key: keyof typeof empty) => (value: string) => setFilters((f) => ({ ...f, [key]: value }));
  const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
  const invalidRange = !!filters.from && !!filters.to && filters.to < filters.from;

  return (
    <>
      <PageHeader title="PDF Report" description={isAdmin ? "A summary of every item report on campus." : "A summary of the reports you created."} />
      <div className="max-w-2xl space-y-5 panel p-5 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="type" label="Type">
            <Choice id="type" placeholder="All types" value={filters.type} onChange={set("type")}
              options={[{ value: "lost", label: "Lost items" }, { value: "found", label: "Found items" }]} />
          </Field>
          <Field id="status" label="Status">
            <Choice id="status" placeholder="All statuses" value={filters.status} onChange={set("status")}
              options={Object.entries(statusLabel).map(([value, label]) => ({ value, label }))} />
          </Field>
          <Field id="from" label="From date">
            <Input id="from" type="date" value={filters.from} onChange={(e) => set("from")(e.target.value)} />
          </Field>
          <Field id="to" label="To date" error={invalidRange ? "The end date cannot be before the start date." : undefined}>
            <Input id="to" type="date" value={filters.to} onChange={(e) => set("to")(e.target.value)} />
          </Field>
        </div>
        <Field id="category" label="Category">
          <Choice id="category" placeholder="All categories" value={filters.category_id} onChange={set("category_id")}
            options={(categories.data?.data ?? []).map((c) => ({ value: String(c.id), label: c.name }))} />
        </Field>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={() => setFilters(empty)}>Reset filters</Button>
          {invalidRange ? (
            <Button disabled><FileDown aria-hidden /> Download PDF</Button>
          ) : (
            <a href={`/api/reports/items.pdf?${query}`} download className={buttonVariants()}><FileDown aria-hidden /> Download PDF</a>
          )}
        </div>
      </div>
    </>
  );
}
