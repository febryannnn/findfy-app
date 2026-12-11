"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { useUser } from "@/components/app-shell";
import { ClaimBadge } from "@/components/badges";
import { Choice, EmptyState, ErrorState, PageHeader, Pagination } from "@/components/common";
import { Confirm } from "@/components/confirm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError, useApi } from "@/lib/api";
import { claimLabel, formatDate } from "@/lib/labels";
import type { Claim, ClaimStatus, Paginated } from "@/lib/types";

function ClaimRow({ claim, isAdmin, onChange }: { claim: Claim; isAdmin: boolean; onChange: () => void }) {
  const [note, setNote] = useState("");

  async function send(method: "PATCH" | "DELETE", success: string, status?: ClaimStatus) {
    try {
      await api(`/claims/${claim.id}`, { method, json: status ? { status, admin_note: note || null } : undefined });
      toast.success(success);
    } catch (e) {
      toast.error((e as ApiError).message);
    }
    onChange();
  }

  return (
    <li className="panel p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <Link href={`/barang/${claim.item.id}`} className="font-bold tracking-tight text-xl underline-offset-4 hover:underline">{claim.item.title}</Link>
          <p className="text-sm text-muted-foreground">
            {isAdmin ? `${claim.claimant.name}${claim.claimant.nim ? ` (${claim.claimant.nim})` : ""} · ` : ""}
            Diajukan {formatDate(claim.created_at)}
          </p>
        </div>
        <ClaimBadge status={claim.status} />
      </div>

      <div className={`mt-3 grid gap-3 text-sm ${isAdmin ? "md:grid-cols-2" : ""}`}>
        <div className="rounded-2xl bg-background p-4">
          <p className="font-semibold">Bukti dari pengklaim</p>
          <p className="mt-1">{claim.proof}</p>
        </div>
        {isAdmin && (
          <div className="rounded-2xl border border-dashed border-input p-4">
            <p className="font-semibold">Ciri rahasia dari pelapor</p>
            <p className="mt-1">{claim.item.secret_detail || "Tidak diisi. Verifikasi langsung dengan pelapor."}</p>
          </div>
        )}
      </div>
      {claim.admin_note && <p className="mt-3 text-sm">Catatan admin: {claim.admin_note}</p>}

      {isAdmin && claim.status === "pending" && (
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Input aria-label="Catatan untuk pengklaim" placeholder="Catatan untuk pengklaim (opsional)" value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} />
          <Confirm
            trigger={<Button>Setujui klaim</Button>}
            title="Setujui klaim ini?"
            description="Klaim lain yang menunggu untuk barang yang sama akan otomatis ditolak."
            confirmLabel="Setujui klaim"
            onConfirm={() => send("PATCH", "Klaim disetujui", "approved")}
          />
          <Button variant="destructive" onClick={() => send("PATCH", "Klaim ditolak", "rejected")}>Tolak klaim</Button>
        </div>
      )}
      {isAdmin && claim.status === "approved" && (
        <div className="mt-4">
          <Confirm
            trigger={<Button>Selesaikan serah terima</Button>}
            title="Barang sudah diserahkan?"
            description="Status barang akan menjadi “Sudah kembali”."
            confirmLabel="Ya, sudah diserahkan"
            onConfirm={() => send("PATCH", "Serah terima tercatat", "completed")}
          />
        </div>
      )}
      {!isAdmin && claim.status === "pending" && (
        <Button variant="outline" className="mt-4" onClick={() => send("DELETE", "Klaim dibatalkan")}>Batalkan klaim</Button>
      )}
    </li>
  );
}

export default function ClaimsPage() {
  const isAdmin = useUser().role === "admin";
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const query = new URLSearchParams({ page: String(page), ...(status && { status }) });
  const { data, error, reload } = useApi<Paginated<Claim>>(`/claims?${query}`);

  return (
    <>
      <PageHeader
        title={isAdmin ? "Verifikasi klaim" : "Klaim saya"}
        description={isAdmin ? "Cocokkan bukti pengklaim dengan ciri rahasia dari pelapor." : "Pantau status klaim yang Anda ajukan."}
        action={
          <Choice label="Status klaim" placeholder="Semua status" className="w-full sm:w-56" value={status}
            onChange={(value) => { setStatus(value); setPage(1); }}
            options={Object.entries(claimLabel).map(([value, label]) => ({ value, label }))} />
        }
      />
      {error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : !data ? (
        <Skeleton className="h-64 w-full" />
      ) : data.data.length === 0 ? (
        <EmptyState title="Belum ada klaim">
          {isAdmin ? "Klaim baru akan muncul di sini." : <>Temukan barang Anda di <Link href="/barang?type=found" className="font-semibold text-brand hover:underline">daftar barang temuan</Link>.</>}
        </EmptyState>
      ) : (
        <>
          <ul className="space-y-4">
            {data.data.map((claim) => <ClaimRow key={claim.id} claim={claim} isAdmin={isAdmin} onChange={reload} />)}
          </ul>
          <Pagination page={data.meta.current_page} lastPage={data.meta.last_page} onChange={setPage} />
        </>
      )}
    </>
  );
}
