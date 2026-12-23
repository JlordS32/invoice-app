import type { ReactNode } from "react";

export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-6 rounded-[14px] border border-border bg-card p-5 sm:p-8">
      {title && <h2 className="text-[18px] leading-tight font-medium tracking-[-0.015em]">{title}</h2>}
      {children}
    </section>
  );
}

export function PageFrame({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-[clamp(16px,3.6vw,56px)] pt-[clamp(20px,3.4vw,48px)] pb-24">
      {children}
    </div>
  );
}
