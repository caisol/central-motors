"use client";

import { useState } from "react";
import Image from "next/image";
import type { Album } from "@/data/content";

export default function MediaGallery({ albums }: { albums: Album[] }) {
  const [open, setOpen] = useState<Album | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
        {albums.map((al) => (
          <button key={al.title} onClick={() => setOpen(al)} className="card card-lift overflow-hidden p-0 text-left">
            <div className="relative h-[180px] bg-paper">
              {al.photos[0] && (
                <Image src={al.photos[0].src} alt="" fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw" className="object-cover" />
              )}
              <span className="absolute right-3 top-3 rounded-full bg-white px-2.5 py-[5px] text-[11px] font-bold text-brand-dark">{al.photos.length} photos</span>
            </div>
            <div className="px-[18px] py-4">
              <h3 className="font-display text-[16.5px] font-bold text-ink">{al.title}</h3>
              <div className="mt-1.5 text-[12.5px] font-bold text-brand-blue">View album →</div>
            </div>
          </button>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center bg-[rgba(6,17,36,.82)] p-5 backdrop-blur-sm" onClick={() => setOpen(null)}>
          <div role="dialog" aria-modal="true" aria-label={open.title} className="max-h-[88vh] w-full max-w-[920px] overflow-auto rounded-[20px] bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-[18px] flex items-center justify-between">
              <h3 className="font-display text-xl font-extrabold text-ink">{open.title}</h3>
              <button onClick={() => setOpen(null)} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-[10px] border border-line text-[17px] text-ink-soft">✕</button>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {open.photos.map((p, i) => (
                <figure key={p.src + i} className="overflow-hidden rounded-xl border border-line bg-paper">
                  <div className="relative aspect-[4/3]">
                    <Image src={p.src} alt={p.caption} fill sizes="(max-width:640px) 50vw, 300px" className="object-cover" />
                  </div>
                  <figcaption className="px-3 py-2 text-[12px] text-ink-muted">{p.caption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
