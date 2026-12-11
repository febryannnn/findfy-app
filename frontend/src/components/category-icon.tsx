import { Backpack, BookOpen, CupSoda, IdCard, KeyRound, Laptop, Package, Shirt, Smartphone, Wallet, Watch, type LucideIcon } from "lucide-react";

export const categoryIcons: Record<string, { icon: LucideIcon; label: string }> = {
  smartphone: { icon: Smartphone, label: "Phone" },
  laptop: { icon: Laptop, label: "Laptop" },
  wallet: { icon: Wallet, label: "Wallet" },
  key: { icon: KeyRound, label: "Key" },
  "id-card": { icon: IdCard, label: "Card" },
  bag: { icon: Backpack, label: "Bag" },
  book: { icon: BookOpen, label: "Book" },
  shirt: { icon: Shirt, label: "Clothing" },
  watch: { icon: Watch, label: "Watch" },
  bottle: { icon: CupSoda, label: "Bottle" },
  package: { icon: Package, label: "Other" },
};

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = (categoryIcons[name] ?? categoryIcons.package).icon;
  return <Icon className={className} aria-hidden />;
}
