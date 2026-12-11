"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CalendarDays, Check, Mail, MapPin, Phone, Tag, User } from "lucide-react";
import { toast } from "sonner";
import { ClaimBadge, StatusBadge, TypeBadge } from "@/components/badges";
import { ErrorState, Field } from "@/components/common";
import { Confirm } from "@/components/confirm";
import { ItemImage } from "@/components/item-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api, ApiError, useApi } from "@/lib/api";
import { formatDate } from "@/lib/labels";
import type { Item } from "@/lib/types";

function Progress({ item }: { item: Item }) {
  const steps = item.type === "found" ? ["Dilaporkan", "Klaim disetujui", "Sudah kembali"] : ["Dilaporkan", "Sudah kembali"];
  const done = item.status === "returned" ? steps.length : item.status === "claimed" ? 2 : 1;

  return (
    <ol aria-label="Progres barang" className="flex gap-2">
      {steps.map((step, index) => (
        <li key={step} aria-current={index === done - 1 ? "step" : undefined} className="flex-1">
          <span className={`block h-1.5 rounded-full ${index < done ? "bg-brand" : "bg-muted"}`} />
          <span className={`mt-2 flex items-center gap-1 text-[0.8125rem] ${index < done ? "font-semibold" : "text-muted-foreground"}`}>
            {index < done && <Check className="size-3.5 shrink-0" aria-hidden />}
            {step}
          </span>
        </li>
      ))}
    </ol>
  );
}

function ClaimForm({ itemId, onDone }: { itemId: number; onDone: () => void }) {
  const [proof, setProof] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api(`/items/${itemId}/claims`, { method: "POST", json: { proof } });
      toast.success("Klaim terkirim. Tunggu verifikasi admin.");
      onDone();
    } catch (e) {
      setError((e as ApiError).fields.proof ?? (e as ApiError).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <h2 className="text-2xl">Ini barang Anda?</h2>
      <Field id="proof" label="Bukti kepemilikan (minimal 20 karakter)" hint="Sebutkan ciri yang tidak tertulis di laporan, misalnya isi atau goresan tertentu." error={error}>
        <Textarea id="proof" value={proof} onChange={(e) => setProof(e.target.value)} required minLength={20} maxLength={1000} rows={4} />
      </Field>
      <Button type="submit" disabled={busy}>Ajukan klaim</Button>
    </form>
  );
}

export default function ItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, error, reload } = useApi<{ data: Item }>(`/items/${id}`);

  if (error) return <ErrorState message={error.status === 404 ? "Laporan tidak ditemukan." : error.message} />;
  if (!data) return <Skeleton className="h-96 w-full" />;
  const item = data.data;
  const claim = item.my_claim;

  async function act(request: Promise<unknown>, success: string, after: () => void) {
    try {
      await request;
      toast.success(success);
      after();
    } catch (e) {
      toast.error((e as ApiError).message);
    }
  }

  const facts = [
    { icon: Tag, label: "Kategori", value: item.category.name },
    { icon: MapPin, label: item.type === "lost" ? "Lokasi terakhir" : "Lokasi ditemukan", value: item.location },
    { icon: CalendarDays, label: item.type === "lost" ? "Tanggal hilang" : "Tanggal ditemukan", value: formatDate(item.occurred_on) },
  ];

  return (
    <>
      <Link href="/barang" className={buttonVariants({ variant: "ghost", className: "mb-5 -ml-4" })}>
        <ArrowLeft aria-hidden /> Daftar barang
      </Link>
      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-2">
          <TypeBadge type={item.type} /><StatusBadge status={item.status} />
          <span className="text-sm text-muted-foreground">{item.category.name} · dilaporkan {item.reporter.name}</span>
        </div>
        <h1 className="mt-3 text-3xl leading-tight sm:text-5xl sm:leading-[1.2]">{item.title}</h1>
        <p className="mt-3 text-lg">{formatDate(item.occurred_on)} · {item.location}</p>
      </header>
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_28rem]">
        <div className="space-y-5">
          <section className="panel p-6 sm:p-7">
            <h2 className="text-2xl">Tentang barang</h2>
            <p className="mt-4 max-w-[62ch] leading-relaxed whitespace-pre-line">{item.description}</p>
          </section>
          <ItemImage item={item} className={`rounded-3xl border bg-card ${item.image_url ? "aspect-[4/3]" : "aspect-[16/7]"}`} />
        </div>
        <div className="panel space-y-5 p-6 sm:p-7 lg:sticky lg:top-24">
          <h2 className="text-2xl">Status barang</h2>

          <Progress item={item} />

          <dl className="space-y-3 border-y py-4 text-sm">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="grid grid-cols-[9.5rem_1fr] items-start gap-3">
                <dt className="flex items-center gap-2 text-muted-foreground"><Icon className="size-4 shrink-0" aria-hidden /> {label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
            <div className="grid grid-cols-[9.5rem_1fr] items-center gap-3">
              <dt className="flex items-center gap-2 text-muted-foreground"><User className="size-4 shrink-0" aria-hidden /> Pelapor</dt>
              <dd className="font-medium">{item.reporter.name}</dd>
            </div>
          </dl>

          {item.secret_detail && (
            <div className="rounded-2xl border border-dashed border-input p-4 text-sm">
              <p className="font-semibold">Ciri rahasia</p>
              <p className="mt-1">{item.secret_detail}</p>
            </div>
          )}

          {!item.is_mine && (item.reporter.email || item.reporter.phone) && (
            <div className="rounded-2xl bg-accent p-4 text-sm text-accent-foreground">
              <p className="font-semibold">Kontak pelapor</p>
              {item.reporter.phone && <p className="mt-2 flex items-center gap-2"><Phone className="size-4" aria-label="WhatsApp" /> {item.reporter.phone}</p>}
              {item.reporter.email && <p className="mt-1 flex items-center gap-2"><Mail className="size-4" aria-label="Email" /> {item.reporter.email}</p>}
            </div>
          )}

          {claim && (
            <div className="rounded-2xl bg-background p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">Klaim Anda</p>
                <ClaimBadge status={claim.status} />
              </div>
              {claim.admin_note && <p className="mt-2 text-sm">Catatan admin: {claim.admin_note}</p>}
              {claim.status === "pending" && (
                <Button variant="outline" className="mt-3" onClick={() => act(api(`/claims/${claim.id}`, { method: "DELETE" }), "Klaim dibatalkan", reload)}>
                  Batalkan klaim
                </Button>
              )}
            </div>
          )}

          {item.type === "found" && item.status === "open" && !item.is_mine && !claim && <ClaimForm itemId={item.id} onDone={reload} />}

          {item.type === "lost" && !item.is_mine && item.status === "open" && (
            <p className="text-sm text-muted-foreground">
              Menemukan barang ini? <Link href="/barang/baru?type=found" className="font-semibold text-brand underline-offset-4 hover:underline">Buat laporan temuan</Link> supaya pemiliknya bisa mengajukan klaim.
            </p>
          )}

          {item.can_manage && (
            <div className="flex flex-wrap gap-3 border-t pt-5">
              {item.type === "lost" && item.status === "open" && (
                <Confirm
                  trigger={<Button>Tandai sudah kembali</Button>}
                  title="Barang sudah kembali?"
                  description="Status laporan akan menjadi “Sudah kembali”."
                  confirmLabel="Tandai kembali"
                  onConfirm={() => act(api(`/items/${item.id}/resolve`, { method: "POST" }), "Status diperbarui", reload)}
                />
              )}
              <Link href={`/barang/${item.id}/edit`} className={buttonVariants({ variant: "outline" })}>Ubah laporan</Link>
              <Confirm
                trigger={<Button variant="destructive">Hapus laporan</Button>}
                title="Hapus laporan ini?"
                description="Laporan beserta klaimnya dihapus permanen."
                confirmLabel="Hapus laporan"
                destructive
                onConfirm={() => act(api(`/items/${item.id}`, { method: "DELETE" }), "Laporan dihapus", () => router.push("/barang"))}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
