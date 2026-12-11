import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { StatusBadge, TypeBadge } from "@/components/badges";
import { CategoryIcon } from "@/components/category-icon";
import { buttonVariants } from "@/components/ui/button";
import { formatDate } from "@/lib/labels";
import type { Item } from "@/lib/types";

export function ItemImage({ item, className = "" }: { item: Item; className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-muted text-muted-foreground ${className}`}>
      {item.image_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.image_url} alt={`Photo of ${item.title}`} className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
      ) : (
        <div className="flex size-full items-center justify-center">
          <CategoryIcon name={item.category.icon} className="size-1/3 max-h-16 max-w-16 stroke-[1.25]" />
        </div>
      )}
    </div>
  );
}

export function ItemCard({ item }: { item: Item }) {
  return (
    <Link
      href={`/barang/${item.id}`}
      className="group panel grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-4 p-4 outline-none transition duration-200 hover:-translate-y-0.5 hover:border-input hover:shadow-lg hover:shadow-ink/5 focus-visible:ring-3 focus-visible:ring-ring/50 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:gap-6 sm:p-5"
    >
      <ItemImage item={item} className="aspect-square rounded-2xl bg-background" />
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{item.category.name}</p>
        <h3 className="mt-0.5 font-bold tracking-tight text-lg leading-snug sm:text-2xl">{item.title}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground">{item.location} · {formatDate(item.occurred_on)}</p>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <TypeBadge type={item.type} />
          <StatusBadge status={item.status} />
        </div>
      </div>
      <span className={buttonVariants({ className: "max-sm:hidden" })}>
        View item <ChevronRight className="transition-transform group-hover:translate-x-0.5" aria-hidden />
      </span>
    </Link>
  );
}
