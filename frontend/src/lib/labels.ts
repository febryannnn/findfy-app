import type { ClaimStatus, ItemStatus, ItemType } from "./types";

export const typeLabel: Record<ItemType, string> = { lost: "Hilang", found: "Temuan" };

export const statusLabel: Record<ItemStatus, string> = { open: "Terbuka", claimed: "Diklaim", returned: "Sudah kembali" };

export const claimLabel: Record<ClaimStatus, string> = {
  pending: "Menunggu verifikasi",
  approved: "Disetujui",
  rejected: "Ditolak",
  completed: "Selesai",
};

export function formatDate(value: string) {
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(date);
}
