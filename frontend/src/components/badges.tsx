import { Badge } from "@/components/ui/badge";
import { claimLabel, statusLabel, typeLabel } from "@/lib/labels";
import type { ClaimStatus, ItemStatus, ItemType } from "@/lib/types";

const green = "bg-accent text-accent-foreground";
const amber = "bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200";
const gray = "bg-secondary text-secondary-foreground";
const red = "bg-red-100 text-red-800 dark:bg-red-400/15 dark:text-red-200";

export function TypeBadge({ type }: { type: ItemType }) {
  return <Badge className={type === "lost" ? amber : green}>{typeLabel[type]}</Badge>;
}

export function StatusBadge({ status }: { status: ItemStatus }) {
  const color = { open: "border-input bg-background text-foreground", claimed: amber, returned: gray }[status];
  return <Badge className={color}>{statusLabel[status]}</Badge>;
}

export function ClaimBadge({ status }: { status: ClaimStatus }) {
  const color = { pending: amber, approved: green, rejected: red, completed: gray }[status];
  return <Badge className={color}>{claimLabel[status]}</Badge>;
}
