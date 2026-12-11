import type { Metadata } from "next";
import { PageHeader } from "@/components/common";
import { ItemForm } from "@/components/item-form";

export const metadata: Metadata = { title: "Buat laporan" };

export default async function Page({ searchParams }: PageProps<"/barang/baru">) {
  const { type } = await searchParams;

  return (
    <>
      <PageHeader title="Buat laporan" description="Semakin jelas lokasi dan cirinya, semakin cepat barang dikenali." />
      <ItemForm defaultType={type === "found" ? "found" : "lost"} />
    </>
  );
}
