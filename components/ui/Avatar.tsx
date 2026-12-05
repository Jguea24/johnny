/** Circle with the first letter of a name. */
export default function Avatar({ name, className = "size-8" }: { name: string; className?: string }) {
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-blue-600 font-semibold uppercase text-white ${className}`}>
      {[...name][0]}
    </span>
  );
}
