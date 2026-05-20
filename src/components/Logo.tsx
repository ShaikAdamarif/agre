import Link from 'next/link';
export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gold-gradient text-gold-900 font-black shadow-md">G</span>
      <span className="font-extrabold tracking-tight text-gold-800">Golden Web Solutions</span>
    </Link>
  );
}
