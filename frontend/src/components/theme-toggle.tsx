"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle({ className }: { className?: string }) {
  function toggle() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // Penyimpanan diblokir: tema tetap berganti, hanya tidak diingat.
    }
  }

  return (
    <Button variant="outline" size="icon" onClick={toggle} aria-label="Toggle dark mode" title="Toggle light/dark mode" className={className}>
      <Moon className="dark:hidden" aria-hidden />
      <Sun className="hidden dark:block" aria-hidden />
    </Button>
  );
}
