import type { ReactNode } from "react";

const prose =
  "max-w-[40rem] space-y-4 text-[17px] leading-relaxed [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-ink/60 " +
  "[&_h3]:pt-3 [&_h3]:font-medium [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_strong]:font-medium";

/** One titled section of a legal page (/privacy, /terms). */
export function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="grid scroll-mt-16 gap-3 border-t border-ink/15 py-8 md:grid-cols-[14rem_1fr] md:gap-10">
      <h2 className="font-mono text-[13px] text-ink/70">{title}</h2>
      <div className={prose}>{children}</div>
    </section>
  );
}
