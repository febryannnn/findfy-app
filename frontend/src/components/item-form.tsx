"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Choice, Field } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api, ApiError, useApi } from "@/lib/api";
import type { Category, Item, ItemType } from "@/lib/types";

const copy = {
  lost: { location: "Lokasi terakhir terlihat", date: "Tanggal hilang", secret: "Ciri yang hanya Anda tahu. Terlihat oleh Anda dan admin." },
  found: { location: "Lokasi ditemukan", date: "Tanggal ditemukan", secret: "Jangan ditulis di deskripsi. Admin memakainya untuk memeriksa klaim." },
};

export function ItemForm({ item, defaultType = "lost" }: { item?: Item; defaultType?: ItemType }) {
  const router = useRouter();
  const categories = useApi<{ data: Category[] }>("/categories");
  const [type, setType] = useState<ItemType>(item?.type ?? defaultType);
  const [categoryId, setCategoryId] = useState(item ? String(item.category.id) : "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const today = new Date().toLocaleDateString("en-CA");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = new FormData(event.currentTarget);
    const image = body.get("image") as File;
    if (!image?.size) body.delete("image");
    else if (image.size > 2 * 1024 * 1024) return setErrors({ image: "Foto maksimal 2 MB." });

    body.set("category_id", categoryId);
    // PHP tidak membaca multipart pada PUT, jadi dikirim sebagai POST + _method.
    if (item) body.set("_method", "PUT");
    else body.set("type", type);

    setBusy(true);
    setErrors({});
    try {
      const saved = await api<{ data: Item }>(item ? `/items/${item.id}` : "/items", { method: "POST", body });
      toast.success(item ? "Laporan diperbarui" : "Laporan tersimpan");
      router.push(`/barang/${saved.data.id}`);
    } catch (error) {
      const e = error as ApiError;
      setErrors(e.fields ?? {});
      toast.error(Object.keys(e.fields ?? {}).length ? "Periksa kembali isian formulir." : e.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-2xl space-y-5 panel p-5 sm:p-8">
      {!item && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Jenis laporan</legend>
          <div className="grid grid-cols-2 gap-3">
            {([["lost", "Saya kehilangan"], ["found", "Saya menemukan"]] as const).map(([value, label]) => (
              <label key={value} className="flex min-h-12 cursor-pointer items-center justify-center rounded-lg border px-3 text-center text-sm font-semibold has-checked:border-primary has-checked:bg-accent has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
                <input type="radio" name="type-choice" value={value} checked={type === value} onChange={() => setType(value)} className="sr-only" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <Field id="title" label="Nama barang" error={errors.title}>
        <Input id="title" name="title" defaultValue={item?.title} required minLength={3} maxLength={120} placeholder="Contoh: Dompet kulit cokelat" aria-invalid={!!errors.title} />
      </Field>

      <Field id="category" label="Kategori" error={errors.category_id}>
        <Choice id="category" placeholder="Pilih kategori" value={categoryId} onChange={setCategoryId}
          options={(categories.data?.data ?? []).map((c) => ({ value: String(c.id), label: c.name }))} />
      </Field>

      <Field id="description" label="Deskripsi (minimal 10 karakter)" error={errors.description}>
        <Textarea id="description" name="description" defaultValue={item?.description} required minLength={10} maxLength={2000} rows={4} aria-invalid={!!errors.description} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="location" label={copy[type].location} error={errors.location}>
          <Input id="location" name="location" defaultValue={item?.location} required maxLength={160} aria-invalid={!!errors.location} />
        </Field>
        <Field id="occurred_on" label={copy[type].date} error={errors.occurred_on}>
          <Input id="occurred_on" name="occurred_on" type="date" max={today} defaultValue={item?.occurred_on ?? today} required aria-invalid={!!errors.occurred_on} />
        </Field>
      </div>

      <Field id="secret_detail" label="Ciri rahasia (opsional)" hint={copy[type].secret} error={errors.secret_detail}>
        <Input id="secret_detail" name="secret_detail" defaultValue={item?.secret_detail ?? ""} maxLength={500} />
      </Field>

      <Field id="image" label="Foto (opsional)" hint="JPG, PNG, atau WebP, maksimal 2 MB." error={errors.image}>
        <Input id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp" className="py-2" />
      </Field>
      {item?.image_url && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="remove_image" value="1" className="size-4 accent-primary" /> Hapus foto yang sekarang
        </label>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={() => router.back()}>Batal</Button>
        <Button type="submit" disabled={busy}>{busy ? "Menyimpan…" : item ? "Simpan perubahan" : "Kirim laporan"}</Button>
      </div>
    </form>
  );
}
