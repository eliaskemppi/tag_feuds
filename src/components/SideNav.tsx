"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { Menu, X } from "lucide-react";

export default function SideNav() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { href: "/", label: "Home" },
    { href: "/leaderboard", label: "Ranked Leaderboard" },
    { href: "/stats", label: "Search Player Stats" },
    { href: "/games/search", label: "Search Player Games" },
    { href: "/games", label: "Live Games" },
    { href: "/leaderboard-gp", label: "GP Leaderboard" },
  ];

  return (
    <>
      {/* Hamburger Button */}
      <button
        className="fixed top-4 left-4 z-50 p-2 rounded-lg bg-black/50 text-white hover:bg-black/70 md:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Background overlay when sidebar is open */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => setIsOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside
  className={`fixed top-0 left-0 h-full w-64 bg-black/60 p-6 border-r border-gray-300 shadow-md flex flex-col justify-between transform transition-transform duration-300 z-40
  ${isOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
>
  {/* Menu header */}
  <div>
    <Link
      href="/"
      className="flex items-center gap-3 mb-6 hover:opacity-80 transition"
      onClick={() => setIsOpen(false)}
    >
      <Image
        src="/menu-icon.png"
        alt="Menu Icon"
        width={64}
        height={64}
        className="rounded"
      />
      <h2 className="text-xl text-white font-bold">Menu</h2>
    </Link>

    {/* Nav links */}
    <nav className="flex flex-col gap-4">
      {links.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`transition ${
              isActive
                ? "text-purple-400 font-semibold border-l-4 border-purple-400 pl-2"
                : "text-white hover:text-purple-600"
            }`}
            onClick={() => setIsOpen(false)}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  </div>

  {/* Bottom section */}
  <div className="flex flex-col items-center">
    {/* Store + Discord Section */}
    <div className="flex justify-center gap-6 mt-6">
      <a
        href="https://store.tagfeuds.com"
        target="_blank"
        rel="noopener noreferrer"
        className="hover:opacity-80 transition flex flex-col items-center"
      >
        <Image src="/store.png" alt="Store" width={24} height={24} />
        <span className="text-white text-sm mt-1">Store</span>
      </a>

      <a
        href="https://discord.gg/Hx49rr4dcP"
        target="_blank"
        rel="noopener noreferrer"
        className="hover:opacity-80 transition flex flex-col items-center"
      >
        <Image src="/discord2.png" alt="Discord" width={24} height={24} />
        <span className="text-white text-sm mt-1">Discord</span>
      </a>
    </div>

    {/* Made by Elkk */}
    <span className="text-white/20 text-xs mt-4">Made by Elkk</span>
  </div>
</aside>

    </>
  );
}
