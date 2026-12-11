import type { Metadata } from "next";
import { Suspense } from "react";
import { ItemList } from "@/components/item-list";

export const metadata: Metadata = { title: "Daftar barang" };

export default function Page() {
  return (
    <Suspense>
      <ItemList />
    </Suspense>
  );
}
