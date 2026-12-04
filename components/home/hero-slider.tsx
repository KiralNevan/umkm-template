"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

export type HeroSlide = {
  image: string;
  alt: string;
  label: string;
  title: string;
  text: string;
  href: string;
  cta: string;
};

export function HeroSlider({
  slides,
  brandName,
}: {
  slides: HeroSlide[];
  brandName: string;
}) {
  const [active, setActive] = useState(0);
  const touchStart = useRef<number | null>(null);

  function goTo(index: number) {
    const next = (index + slides.length) % slides.length;
    setActive(next);
  }

  return (
    <div
      className="bg-ink absolute inset-0 overflow-hidden"
      role="region"
      aria-roledescription="carousel"
      aria-label={`Produk pilihan ${brandName}`}
      onTouchStart={(event) => {
        touchStart.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        const start = touchStart.current;
        const end = event.changedTouches[0]?.clientX;
        if (start === null || end === undefined) return;
        if (start - end > 48) goTo(active + 1);
        if (end - start > 48) goTo(active - 1);
        touchStart.current = null;
      }}
    >
      <div
        className="flex h-full transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-reduce:transition-none"
        style={{ transform: `translateX(-${active * 100}%)` }}
      >
        {slides.map((slide, index) => (
          <div
            key={slide.image}
            className="relative h-full w-full shrink-0"
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} dari ${slides.length}`}
            aria-hidden={index !== active}
          >
            <Image
              src={slide.image}
              alt={slide.alt}
              fill
              priority={index === 0}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center"
            />
            <div
              className="from-ink/35 absolute inset-0 bg-gradient-to-t via-transparent to-transparent"
              aria-hidden="true"
            />
            <div className="border-cream/30 bg-ink/80 text-cream absolute right-4 bottom-4 left-4 border p-5 backdrop-blur-sm sm:left-auto sm:w-[21rem]">
              <p className="label-sans text-cream">{slide.label}</p>
              <p className="font-display mt-2 text-2xl leading-tight">
                {slide.title}
              </p>
              <p className="text-cream font-body mt-1 text-sm leading-relaxed">
                {slide.text}
              </p>
              <Link
                href={slide.href}
                tabIndex={index === active ? 0 : -1}
                className="text-cream focus-visible:outline-cream border-cream/40 hover:border-cream mt-4 inline-flex items-center gap-2 border-b pb-1 font-sans text-[10px] font-medium tracking-[0.16em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                {slide.cta}
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className="border-cream/30 bg-ink/80 absolute top-4 left-4 flex items-stretch border backdrop-blur-sm">
        <button
          type="button"
          onClick={() => goTo(active - 1)}
          aria-label="Slide sebelumnya"
          className="text-cream hover:bg-cream hover:text-ink focus-visible:outline-cream border-cream/20 flex size-10 items-center justify-center border-r transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => goTo(active + 1)}
          aria-label="Slide berikutnya"
          className="text-cream hover:bg-cream hover:text-ink focus-visible:outline-cream border-cream/20 flex size-10 items-center justify-center border-r transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
        >
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
        <p className="text-cream flex items-center px-3 font-sans text-[10px] tracking-[0.16em]">
          {String(active + 1).padStart(2, "0")} /{" "}
          {String(slides.length).padStart(2, "0")}
        </p>
      </div>

      <p className="sr-only" aria-live="polite">
        {slides[active]?.title}
      </p>
    </div>
  );
}
