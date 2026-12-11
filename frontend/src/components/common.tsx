"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-[1.35rem] font-semibold tracking-tight">
      <span aria-hidden className="size-5 rounded-full border-[6px] border-brand" />
      Findfy
    </span>
  );
}

export function Avatar({ name }: { name: string }) {
  const initials = name.split(" ").slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  return (
    <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-accent-foreground">
      {initials}
    </span>
  );
}

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl leading-tight sm:text-[2.75rem]">{title}</h1>
        {description && <p className="mt-3 max-w-[60ch] text-lg">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !error && <p className="text-sm text-muted-foreground">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  );
}

export function Choice({
  value,
  onChange,
  options,
  id,
  label,
  placeholder,
  className = "w-full",
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  id?: string;
  label?: string;
  placeholder?: string;
  className?: string;
}) {
  const items = placeholder ? [{ value: "", label: placeholder }, ...options] : options;
  return (
    <Select items={items} value={value} onValueChange={(next) => onChange(String(next ?? ""))}>
      <SelectTrigger id={id} aria-label={label} className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {items.map((option) => (
          <SelectItem key={option.value} value={option.value} className="py-2">
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="panel px-6 py-16 text-center">
      <p className="font-bold tracking-tight text-xl">{title}</p>
      {children && <div className="mt-2 text-muted-foreground">{children}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <EmptyState title="Data tidak bisa dimuat">
      <p>{message}</p>
      {onRetry && <Button variant="outline" className="mt-4" onClick={onRetry}>Coba lagi</Button>}
    </EmptyState>
  );
}

export function Pagination({ page, lastPage, onChange }: { page: number; lastPage: number; onChange: (page: number) => void }) {
  if (lastPage <= 1) return null;
  return (
    <nav aria-label="Paginasi" className="mt-8 flex items-center justify-center gap-4">
      <Button variant="outline" disabled={page <= 1} onClick={() => onChange(page - 1)}>Sebelumnya</Button>
      <span className="text-sm text-muted-foreground">Halaman {page} dari {lastPage}</span>
      <Button variant="outline" disabled={page >= lastPage} onClick={() => onChange(page + 1)}>Berikutnya</Button>
    </nav>
  );
}
