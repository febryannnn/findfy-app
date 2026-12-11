import type { ClaimStatus, ItemStatus, ItemType } from "./types";

export const typeLabel: Record<ItemType, string> = { lost: "Lost", found: "Found" };

export const statusLabel: Record<ItemStatus, string> = { open: "Open", claimed: "Claimed", returned: "Returned" };

export const claimLabel: Record<ClaimStatus, string> = {
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
  completed: "Completed",
};

export function formatDate(value: string) {
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(date);
}
