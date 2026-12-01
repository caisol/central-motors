import Link from "next/link";
import { SERVICE_ICONS } from "./ServiceIcons";

type Item = { icon: string; title: string; body: string; href: string };

export default function AfterSales({ items }: { items: Item[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((s) => {
        const Icon = SERVICE_ICONS[s.icon] ?? SERVICE_ICONS.parts;
        return (
          <Link
            key={s.title}
            href={s.href}
            className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-dark/15 hover:shadow-lift"
          >
            <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-brand-primary to-brand-primary-dk transition-transform duration-300 group-hover:scale-x-100" />
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-dark/[0.06] text-brand-dark transition-all duration-500 group-hover:scale-105 group-hover:bg-brand-dark/10">
              <Icon className="h-6 w-6" />
            </span>
            <h3 className="mt-4 font-display text-[17px] font-bold text-ink transition-colors duration-200 group-hover:text-brand-dark">{s.title}</h3>
            <p className="mt-1.5 flex-1 text-[13.5px] leading-relaxed text-ink-muted">{s.body}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-brand-primary">
              Learn more
              <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </span>
          </Link>
        );
      })}

      {/* OEM parts note (no manufacturer logos in the template) */}
      <div className="sm:col-span-2 lg:col-span-4">
        <div className="mt-2 rounded-2xl border border-line bg-paper px-6 py-5 text-center text-[13.5px] font-medium text-ink-muted sm:text-left">
          Service and repairs use <span className="font-bold text-ink">genuine OEM parts</span> for BMW, Mercedes-Benz, Audi and Lexus vehicles.
        </div>
      </div>
    </div>
  );
}
