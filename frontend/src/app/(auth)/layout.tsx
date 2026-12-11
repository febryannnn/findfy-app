import Link from "next/link";
import { Check } from "lucide-react";
import { Logo } from "@/components/common";
import { Footer } from "@/components/footer";

const points = [
  "Cari semua barang hilang dan temuan di satu tempat",
  "Klaim diperiksa admin sebelum barang diserahkan",
  "Status barang tercatat sampai kembali",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-3 z-30 mt-3 px-3 sm:px-4">
        <div className="glass mx-auto flex h-16 w-full max-w-7xl items-center rounded-full pr-2.5 pl-5">
          <Link href="/" className="rounded-md" aria-label="Findfy, ke halaman depan"><Logo /></Link>
        </div>
      </header>
      <main className="enter mx-auto grid w-full max-w-7xl flex-1 items-start gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-2 lg:gap-20">
        <div className="mx-auto w-full max-w-lg lg:mx-0">{children}</div>
        <aside className="sky hidden self-stretch rounded-[2rem] p-10 lg:flex lg:flex-col lg:justify-end">
          <div className="rounded-3xl bg-ink p-8 text-white">
            <p className="font-bold tracking-tight text-3xl leading-snug">Barang yang hilang sering kali sudah ada yang menemukan.</p>
            <ul className="mt-7 space-y-3">
              {points.map((point) => (
                <li key={point} className="flex items-start gap-3 text-white/80"><Check className="mt-1 size-4 shrink-0" aria-hidden /> {point}</li>
              ))}
            </ul>
          </div>
        </aside>
      </main>
      <Footer />
    </>
  );
}
