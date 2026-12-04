import Image from "next/image";

export default function AppSplash() {
  return (
    <div className="app-splash" aria-hidden="true">
      <Image src="/icons/johnny-mark.svg" alt="" width={96} height={96} unoptimized className="rounded-2xl" />
    </div>
  );
}
