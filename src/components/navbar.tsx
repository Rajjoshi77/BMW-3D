'use client';

import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="fixed top-0 w-full z-50 p-6 flex justify-between items-center glass">
      <Link href="/">
        <div className="text-white font-bold text-2xl tracking-widest uppercase cursor-pointer drop-shadow-lg">
          BMW India
        </div>
      </Link>
      <ul className="flex gap-8 text-white text-sm uppercase tracking-wider font-medium drop-shadow-md">
        <Link href="/models">
          <li className="cursor-pointer hover:text-bmw-blue transition-colors">Models</li>
        </Link>
        <Link href="/configure">
          <li className="cursor-pointer hover:text-bmw-blue transition-colors">Configure</li>
        </Link>
        <Link href="/simulator">
          <li className="cursor-pointer hover:text-bmw-blue transition-colors">Simulator</li>
        </Link>
      </ul>
    </nav>
  );
}
