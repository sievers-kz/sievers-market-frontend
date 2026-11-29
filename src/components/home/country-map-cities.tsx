"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type Ref } from "react";

import { formatListingCount } from "@/components/catalog/format-found";
import { cn } from "@/lib/utils";

import { MAP_HEIGHT, MAP_WIDTH } from "./map-geometry";


/** Пульсирующее кольцо: 3.2 с, старт со сдвигом `i × 0.5 с`. */
const PULSE_SECONDS = 3.2;
const PULSE_STEP_SECONDS = 0.5;
/** Старт кольца смещается по кругу из шести шагов (0…2.5 с), чтобы последние точки не ждали. */
const PULSE_GROUP_SIZE = 6;
/** Невидимая зона наведения вокруг точки, в единицах viewBox: мелкие точки иначе трудно поймать. */
const HIT_RADIUS = 14;
/** Точки левее и правее этого края получают подсказку, выровненную внутрь карты. */
const EDGE = 160;

export interface MapCityPoint {
  name: string;
  x: number;
  y: number;
  r: number;
  /** `null`: счётчики не загрузились, точка декоративная (пульсирует, без подсказки). */
  count: number | null;
  /** `/search?city=…`, только если объявления есть. */
  href: string | null;
}

/**
 * Точки городов поверх карты. Пульсируют только города с объявлениями. Наведение или фокус
 * показывает подсказку «Город / N объявлений →», клик ведёт на поиск по городу. На телефоне
 * наведения нет: первое касание показывает подсказку, ссылка в ней ведёт дальше.
 */
export function CountryMapCities({ cities }: { cities: readonly MapCityPoint[] }) {
  const [active, setActive] = useState<string | null>(null);
  const interactive = cities.some((city) => city.count !== null);
  const activeCity = cities.find((city) => city.name === active);

  // Что было открыто до касания: фокус приходит раньше `click` и успевает открыть подсказку сам.
  const touchStart = useRef<{ touch: boolean; shown: string | null }>({ touch: false, shown: null });

  // После касания подсказка живёт до касания вне точек и подсказки (blur здесь закрыл бы её
  // раньше, чем сработает ссылка внутри).
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!active) return;
    function closeOutside(event: globalThis.PointerEvent) {
      const target = event.target as Node;
      if (svgRef.current?.contains(target) || tooltipRef.current?.contains(target)) return;
      setActive(null);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [active]);

  function handlePointerDown(event: PointerEvent) {
    touchStart.current = { touch: event.pointerType !== "mouse", shown: active };
  }

  function handleClick(event: MouseEvent, city: MapCityPoint) {
    // Касание: первое показывает подсказку, второе (или ссылка в подсказке) ведёт дальше.
    if (touchStart.current.touch && touchStart.current.shown !== city.name) {
      event.preventDefault();
      setActive(city.name);
    }
  }

  function handlePointerEnter(event: PointerEvent, name: string) {
    if (event.pointerType === "mouse") setActive(name);
  }

  function handlePointerLeave(event: PointerEvent) {
    if (event.pointerType === "mouse") setActive(null);
  }

  return (
    <>
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        aria-hidden={interactive ? undefined : true}
        aria-label={interactive ? "Объявления по городам" : undefined}
        role={interactive ? "group" : undefined}
        focusable="false"
        className="absolute inset-0 h-full w-full overflow-visible"
      >
        {cities.map((city, i) => {
          const pulse = city.count === null || city.count > 0;
          const begin = `${(i % PULSE_GROUP_SIZE) * PULSE_STEP_SECONDS}s`;
          const dot = (
            <>
              <circle cx={city.x} cy={city.y} r={HIT_RADIUS} fill="transparent" />
              <circle cx={city.x} cy={city.y} r={2.6 * city.r} className="fill-primary" opacity={0.14} />
              {pulse && (
                <circle
                  cx={city.x}
                  cy={city.y}
                  r={city.r}
                  fill="none"
                  strokeWidth={1.5}
                  opacity={0}
                  className="hero-flow stroke-primary"
                >
                  <animate
                    attributeName="r"
                    values={`${city.r};${3.4 * city.r}`}
                    dur={`${PULSE_SECONDS}s`}
                    begin={begin}
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="0.6;0"
                    dur={`${PULSE_SECONDS}s`}
                    begin={begin}
                    repeatCount="indefinite"
                  />
                </circle>
              )}
              <circle
                cx={city.x}
                cy={city.y}
                r={city.r}
                strokeWidth={1.5}
                className={cn("stroke-white", pulse ? "fill-primary" : "fill-primary/50")}
              />
            </>
          );

          if (city.count === null) return <g key={city.name}>{dot}</g>;

          const label = `${city.name}: ${city.count > 0 ? formatListingCount(city.count) : "пока нет объявлений"}`;
          const handlers = {
            onPointerEnter: (event: PointerEvent) => handlePointerEnter(event, city.name),
            onPointerLeave: handlePointerLeave,
            onPointerDown: handlePointerDown,
            onFocus: () => setActive(city.name),
            onBlur: () => {
              if (!touchStart.current.touch) setActive((current) => (current === city.name ? null : current));
            },
          };

          return city.href ? (
            <a
              key={city.name}
              href={city.href}
              aria-label={label}
              onClick={(event) => handleClick(event, city)}
              className="cursor-pointer outline-none"
              {...handlers}
            >
              {dot}
            </a>
          ) : (
            <g
              key={city.name}
              role="img"
              aria-label={label}
              onClick={() => setActive(city.name)}
              {...handlers}
            >
              {dot}
            </g>
          );
        })}
      </svg>

      {activeCity && activeCity.count !== null && (
        <CityTooltip ref={tooltipRef} city={activeCity} onClose={() => setActive(null)} />
      )}
    </>
  );
}

function CityTooltip({
  ref,
  city,
  onClose,
}: {
  ref: Ref<HTMLDivElement>;
  city: MapCityPoint;
  onClose: () => void;
}) {
  const align = city.x < EDGE ? "left" : city.x > MAP_WIDTH - EDGE ? "right" : "center";
  return (
    <div
      ref={ref}
      role="tooltip"
      style={{ left: `${(city.x / MAP_WIDTH) * 100}%`, top: `${(city.y / MAP_HEIGHT) * 100}%` }}
      onPointerLeave={(event) => event.pointerType === "mouse" && onClose()}
      className={cn(
        "absolute z-10 flex -translate-y-[calc(100%+24px)] flex-col gap-1 rounded-lg border bg-card px-4 py-2 text-sm whitespace-nowrap shadow-md",
        align === "center" && "-translate-x-1/2",
        align === "left" && "-translate-x-6",
        align === "right" && "-translate-x-[calc(100%-24px)]",
      )}
    >
      {/* Хвостик к точке: повёрнутый квадрат с границей снизу и справа, кончик над точкой. */}
      <span
        aria-hidden
        className={cn(
          "absolute -bottom-2 -z-10 size-4 rotate-45 border-r border-b bg-card",
          align === "center" && "left-1/2 -translate-x-1/2",
          align === "left" && "left-4",
          align === "right" && "right-4",
        )}
      />
      <span className="font-semibold">{city.name}</span>
      {city.href && city.count ? (
        <Link
          href={city.href}
          className="flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
        >
          {formatListingCount(city.count)}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      ) : (
        <span className="text-muted-foreground">Пока нет объявлений</span>
      )}
    </div>
  );
}
