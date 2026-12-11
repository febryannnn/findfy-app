"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useUser } from "@/components/app-shell";
import { CategoryIcon, categoryIcons } from "@/components/category-icon";
import { Choice, EmptyState, ErrorState, Field, PageHeader } from "@/components/common";
import { Confirm } from "@/components/confirm";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, ApiError, useApi } from "@/lib/api";
import type { Category } from "@/lib/types";

function CategoryForm({ category, onSaved }: { category: Category | null; onSaved: () => void }) {
  const [name, setName] = useState(category?.name ?? "");
  const [icon, setIcon] = useState(category?.icon ?? "package");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    try {
      await api(category ? `/categories/${category.id}` : "/categories", { method: category ? "PUT" : "POST", json: { name, icon } });
      toast.success("Kategori tersimpan");
      onSaved();
    } catch (e) {
      setError((e as ApiError).fields.name ?? (e as ApiError).message);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field id="name" label="Nama kategori" error={error}>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={50} />
      </Field>
      <Field id="icon" label="Ikon">
        <Choice id="icon" value={icon} onChange={setIcon} options={Object.entries(categoryIcons).map(([value, { label }]) => ({ value, label }))} />
      </Field>
      <div className="flex justify-end"><Button type="submit">Simpan kategori</Button></div>
    </form>
  );
}

export default function CategoriesPage() {
  const isAdmin = useUser().role === "admin";
  const { data, error, reload } = useApi<{ data: Category[] }>("/categories");
  // undefined = dialog tertutup, null = kategori baru
  const [editing, setEditing] = useState<Category | null | undefined>(undefined);

  if (!isAdmin) return <EmptyState title="Halaman ini khusus admin" />;

  async function remove(category: Category) {
    try {
      await api(`/categories/${category.id}`, { method: "DELETE" });
      toast.success("Kategori dihapus");
      reload();
    } catch (e) {
      toast.error((e as ApiError).message);
    }
  }

  return (
    <>
      <PageHeader title="Kategori" action={<Button onClick={() => setEditing(null)}><Plus aria-hidden /> Tambah kategori</Button>} />
      {error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : !data ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="panel overflow-hidden px-2 py-1">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Kategori</TableHead>
                <TableHead>Jumlah barang</TableHead>
                <TableHead className="pr-4 text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.data.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="pl-4">
                    <span className="flex items-center gap-3 font-medium"><CategoryIcon name={category.icon} className="size-4" /> {category.name}</span>
                  </TableCell>
                  <TableCell className="tabular-nums">{category.items_count}</TableCell>
                  <TableCell className="pr-4 text-right whitespace-nowrap">
                    <Button variant="ghost" size="icon" aria-label={`Ubah ${category.name}`} onClick={() => setEditing(category)}><Pencil /></Button>
                    <Confirm
                      trigger={<Button variant="ghost" size="icon" aria-label={`Hapus ${category.name}`}><Trash2 /></Button>}
                      title={`Hapus kategori ${category.name}?`}
                      description="Kategori yang masih dipakai laporan tidak bisa dihapus."
                      confirmLabel="Hapus kategori"
                      destructive
                      onConfirm={() => remove(category)}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <Dialog open={editing !== undefined} onOpenChange={(open) => !open && setEditing(undefined)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Ubah kategori" : "Tambah kategori"}</DialogTitle></DialogHeader>
          {editing !== undefined && <CategoryForm category={editing} onSaved={() => { setEditing(undefined); reload(); }} />}
        </DialogContent>
      </Dialog>
    </>
  );
}
