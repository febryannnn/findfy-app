"use client";

import { useParams } from "next/navigation";
import { EmptyState, ErrorState, PageHeader } from "@/components/common";
import { ItemForm } from "@/components/item-form";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/lib/api";
import type { Item } from "@/lib/types";

export default function EditPage() {
  const { id } = useParams<{ id: string }>();
  const { data, error } = useApi<{ data: Item }>(`/items/${id}`);

  if (error) return <ErrorState message={error.status === 404 ? "Laporan tidak ditemukan." : error.message} />;
  if (!data) return <Skeleton className="h-96 max-w-2xl" />;
  if (!data.data.can_manage) return <EmptyState title="Anda tidak bisa mengubah laporan ini" />;

  return (
    <>
      <PageHeader title="Ubah laporan" />
      <ItemForm item={data.data} />
    </>
  );
}
