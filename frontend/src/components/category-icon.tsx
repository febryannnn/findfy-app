import { Backpack, BookOpen, CupSoda, IdCard, KeyRound, Laptop, Package, Shirt, Smartphone, Wallet, Watch, type LucideIcon } from "lucide-react";

export const categoryIcons: Record<string, { icon: LucideIcon; label: string }> = {
  smartphone: { icon: Smartphone, label: "Ponsel" },
  laptop: { icon: Laptop, label: "Laptop" },
  wallet: { icon: Wallet, label: "Dompet" },
  key: { icon: KeyRound, label: "Kunci" },
  "id-card": { icon: IdCard, label: "Kartu" },
  bag: { icon: Backpack, label: "Tas" },
  book: { icon: BookOpen, label: "Buku" },
  shirt: { icon: Shirt, label: "Pakaian" },
  watch: { icon: Watch, label: "Jam" },
  bottle: { icon: CupSoda, label: "Botol" },
  package: { icon: Package, label: "Lainnya" },
};

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = (categoryIcons[name] ?? categoryIcons.package).icon;
  return <Icon className={className} aria-hidden />;
}
