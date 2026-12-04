export default function SectionHeading({ label, title, children }: { label: string; title: string; children: string }) {
  return (
    <div className="reveal mx-auto max-w-2xl text-center">
      <p className="text-sm font-medium tracking-wide text-blue-700">{label}</p>
      <h2 className="section-title mt-2">{title}</h2>
      <p className="mt-4 text-pretty text-lg leading-8 text-slate-600">{children}</p>
    </div>
  );
}
