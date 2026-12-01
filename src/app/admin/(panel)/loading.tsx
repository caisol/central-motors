import Image from "next/image";

export default function Loading() {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <span className="relative grid h-14 w-14 place-items-center">
        <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-line border-t-brand-primary" />
        <Image src="/brand/mark.svg" alt="" width={64} height={64} unoptimized priority className="h-7 w-auto" />
      </span>
    </div>
  );
}
