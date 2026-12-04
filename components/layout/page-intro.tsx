import type { ReactNode } from "react";

export function PageIntro({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="border-border border-b">
      <div className="mx-auto grid max-w-[1440px] gap-6 px-5 py-12 lg:grid-cols-12 lg:gap-8 lg:px-10 lg:py-20">
        <p className="label-sans text-red lg:col-span-2">{eyebrow}</p>
        <div className="lg:col-span-6">
          <h1 className="text-cocoa font-display max-w-3xl text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.98] tracking-[-0.035em]">
            {title}
          </h1>
          {children ? <div className="mt-7">{children}</div> : null}
        </div>
        <div className="lg:col-span-4 lg:pt-2">
          <p className="text-muted-foreground font-body max-w-xl text-base leading-relaxed md:text-lg">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}
