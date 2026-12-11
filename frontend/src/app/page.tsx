import Link from "next/link";
import { connection } from "next/server";
import { Check, ChevronRight, KeyRound, Search, Smartphone, Wallet } from "lucide-react";
import { Logo } from "@/components/common";
import { Footer } from "@/components/footer";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { API_URL } from "@/lib/session";

async function getStats(): Promise<{ lost: number; found: number; returned: number } | null> {
  await connection();
  try {
    const response = await fetch(`${API_URL}/api/public/stats`, { cache: "no-store", signal: AbortSignal.timeout(3000) });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

const preview = [
  { icon: Wallet, title: "Brown leather wallet", place: "Main Library, 2nd floor", tag: "Found" },
  { icon: KeyRound, title: "Motorbike key with a teddy keychain", place: "Engineering parking lot", tag: "Lost" },
  { icon: Smartphone, title: "Black phone with a clear case", place: "Campus Mosque", tag: "Lost" },
];

const steps = [
  { title: "Report the item", text: "Add a name, location, date, and photo. For found items, keep one detail secret." },
  { title: "Claim it with proof", text: "The owner describes something the report does not show, such as what is inside the wallet." },
  { title: "Collect it once verified", text: "An admin checks the proof. Once approved, the finder's contact is revealed." },
];

function Window({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#16171a] text-left text-white shadow-2xl shadow-black/30">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        {[0, 1, 2].map((i) => <span key={i} className="size-2.5 rounded-full bg-white/20" />)}
        <span className="ml-2 text-[0.8125rem] text-white/70">{title}</span>
      </div>
      {children}
    </div>
  );
}

export default async function Home() {
  const stats = await getStats();

  return (
    <>
      <a href="#utama" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-popover focus:px-4 focus:py-2">
        Skip to content
      </a>
      <header className="sticky top-3 z-30 mt-3 px-3 sm:px-4">
        <div className="glass mx-auto flex h-16 w-full max-w-7xl items-center justify-between rounded-full pr-2.5 pl-5">
          <Link href="/" className="rounded-md"><Logo /></Link>
          <nav aria-label="Main" className="flex items-center gap-1.5 sm:gap-2.5">
            <ThemeToggle />
            <Link href="/login" className={buttonVariants({ variant: "outline", className: "max-sm:px-3.5" })}>Log in</Link>
            <Link href="/register" className={buttonVariants({ className: "max-sm:px-3.5" })}>Sign up <ChevronRight className="max-sm:hidden" aria-hidden /></Link>
          </nav>
        </div>
      </header>

      <main id="utama">
        <section className="enter mx-auto max-w-7xl px-4 pt-14 text-center sm:px-6 sm:pt-20">
          <h1 className="mx-auto max-w-4xl text-[2.5rem] leading-[1.15] sm:text-7xl sm:leading-[1.12]">
            Campus lost &amp; found, <span className="text-muted-foreground">until it gets home</span>
          </h1>
          <p className="mx-auto mt-6 max-w-[52ch] text-lg sm:text-xl">
            Report what you lost or found. Search in one place, file a claim, then pick it up.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/register" className={buttonVariants({ size: "lg" })}>Create account <ChevronRight aria-hidden /></Link>
            <Link href="/barang" className={buttonVariants({ size: "lg", variant: "outline" })}>Search items</Link>
          </div>

          <div aria-label="Preview of the item list" role="img" className="sky mt-12 rounded-[2rem] px-3 pt-8 sm:px-16 sm:pt-14">
            <div className="mx-auto -mb-1 max-w-3xl">
              <Window title="Findfy / Items">
                <div className="p-3 sm:p-4">
                  <div className="flex items-center gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm text-white/60">
                    <Search className="size-4" /> Search wallets, keys, phones
                  </div>
                  <ul className="mt-2">
                    {preview.map(({ icon: Icon, title, place, tag }, index) => (
                      <li key={title} className={`flex items-center gap-4 rounded-xl p-3 ${index === 0 ? "bg-white/10" : ""}`}>
                        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10"><Icon className="size-5 stroke-[1.5]" /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{title}</span>
                          <span className="block truncate text-[0.8125rem] text-white/60">{place}</span>
                        </span>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tag === "Found" ? "bg-white text-black" : "border border-white/25"}`}>{tag}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Window>
            </div>
          </div>
        </section>

        <section className="mt-20 bg-ink text-white sm:mt-28">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-16">
              <h2 className="text-3xl leading-snug sm:text-5xl sm:leading-[1.2]">Proof and secret details side by side</h2>
              <p className="max-w-[52ch] text-lg text-white/75">
                Admins compare the claimant’s answer with the detail the finder kept. That detail never appears in the public report.
              </p>
            </div>
            <div aria-label="Preview of claim verification" role="img" className="mt-12">
              <Window title="Findfy / Claim verification">
                <div className="grid gap-px bg-white/10 md:grid-cols-2">
                  <div className="bg-[#16171a] p-6">
                    <p className="text-sm text-white/60">Proof from the claimant</p>
                    <p className="mt-3 text-lg">&ldquo;There is a photocopy receipt and a passport photo inside.&rdquo;</p>
                  </div>
                  <div className="bg-[#16171a] p-6">
                    <p className="text-sm text-white/60">Secret detail from the finder</p>
                    <p className="mt-3 text-lg">Contains a photocopy receipt and a passport photo.</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 p-4 sm:px-6">
                  <span className="text-sm text-white/70">Brown leather wallet</span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black"><Check className="size-4" /> Approve claim</span>
                </div>
              </Window>
            </div>
          </div>
        </section>

        <section id="cara" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <h2 className="text-3xl sm:text-5xl">Get it back in 3 steps</h2>
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="panel p-7">
                <span className="grid size-10 place-items-center rounded-full border border-input font-bold">{index + 1}</span>
                <h3 className="mt-6 font-bold tracking-tight text-xl">{step.title}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 sm:pb-28">
          <div className="panel grid gap-10 p-8 sm:p-14 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl">Found something on campus?</h2>
              <p className="mt-4 max-w-[46ch] text-lg">Log it on Findfy so the owner can search one place instead of dozens of group chats.</p>
              <Link href="/barang/baru?type=found" className={buttonVariants({ size: "lg", className: "mt-8" })}>Report a found item <ChevronRight aria-hidden /></Link>
            </div>
            {stats && (
              <dl className="divide-y divide-input">
                {[
                  ["Items still missing", stats.lost],
                  ["Found, awaiting owner", stats.found],
                  ["Items returned", stats.returned],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-4 py-4">
                    <dt className="text-lg">{label}</dt>
                    <dd className="font-bold tracking-tight text-4xl tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
