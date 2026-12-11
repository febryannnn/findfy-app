import type { Metadata } from "next";
import { PageHeader } from "@/components/common";
import { ItemForm } from "@/components/item-form";

export const metadata: Metadata = { title: "New report" };

export default async function Page({ searchParams }: PageProps<"/barang/baru">) {
  const { type } = await searchParams;

  return (
    <>
      <PageHeader title="New report" description="The clearer the location and details, the faster the item is recognised." />
      <ItemForm defaultType={type === "found" ? "found" : "lost"} />
    </>
  );
}
