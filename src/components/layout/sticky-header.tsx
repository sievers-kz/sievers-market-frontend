"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/** С этой ширины (`lg`) шапка закреплена всегда. */
const DESKTOP_QUERY = "(min-width: 64rem)";
/** Меньшие сдвиги не считаем: дрожание пальца и инерция не должны дёргать шапку. */
const SCROLL_THRESHOLD = 8;

/**
 * Обёртка шапки: `sticky top-0`. С `lg` всегда на месте. Ниже `lg` «умная»: при прокрутке вниз
 * уезжает вверх, при прокрутке вверх сразу возвращается; у верха страницы видна всегда.
 * Не прячется, пока внутри неё фокус (открыт поиск, меню).
 * Сдвиг только классом `max-lg:-translate-y-full`: у видимой шапки нет `transform`, иначе она
 * стала бы контейнером для `fixed`-потомков.
 */
export function StickyHeader({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP_QUERY);
    let lastY = window.scrollY;
    let frame = 0;

    function update() {
      frame = 0;
      const y = window.scrollY;
      const header = ref.current;
      if (desktop.matches || !header || y <= header.offsetHeight || header.matches(":focus-within")) {
        setHidden(false);
        lastY = y;
        return;
      }
      const delta = y - lastY;
      if (Math.abs(delta) < SCROLL_THRESHOLD) return;
      setHidden(delta > 0);
      lastY = y;
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    desktop.addEventListener("change", update);
    return () => {
      window.removeEventListener("scroll", onScroll);
      desktop.removeEventListener("change", update);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      ref={ref}
      onFocus={() => setHidden(false)}
      className={cn(
        "sticky top-0 z-50 border-b bg-background max-lg:transition-transform max-lg:duration-200 motion-reduce:transition-none",
        hidden && "max-lg:-translate-y-full",
        className,
      )}
    >
      {children}
    </header>
  );
}
