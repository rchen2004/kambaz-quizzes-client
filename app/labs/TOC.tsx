"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/labs", id: "wd-home-link", label: "Home", match: (p: string) => p === "/labs", newTab: false },
  { href: "/labs/lab1", id: "wd-lab1-link", label: "Lab 1", match: (p: string) => p.endsWith("/lab1") || p.includes("/lab1/"), newTab: false },
  { href: "/labs/lab2", id: "wd-lab2-link", label: "Lab 2", match: (p: string) => p.endsWith("/lab2"), newTab: false },
  { href: "/labs/lab2/tailwind", id: "wd-lab2-tailwind-link", label: "Lab 2 - Tailwind", match: (p: string) => p.endsWith("/lab2/tailwind"), newTab: false },
  { href: "/labs/lab3", id: "wd-lab3-link", label: "Lab 3", match: (p: string) => p.includes("/lab3"), newTab: false },
  { href: "/labs/lab4", id: "wd-lab4-link", label: "Lab 4", match: (p: string) => p.includes("/lab4"), newTab: false },
  { href: "/labs/lab5", id: "wd-lab5-link", label: "Lab 5", match: (p: string) => p.includes("/lab5"), newTab: false },
  { href: "/labs/lab6", id: "wd-lab6-link", label: "Lab 6", match: (p: string) => p.includes("/lab6"), newTab: false },
  { href: "https://kambaz.dev/book/ch1", id: "wd-toc-book-link", label: "Chapter 1", match: () => false, newTab: true },
  { href: "https://github.com/rchen2004/kambaz-next-js-cs4550-fa26", id: "wd-github-link", label: "GitHub Repository", match: () => false, newTab: true },
  { href: "https://github.com/rchen2004/kambaz-server", id: "wd-github-server-link", label: "Node GitHub Repository", match: () => false, newTab: true },
  { href: "/", id: "wd-kambaz-link", label: "Kambaz", match: () => false, newTab: false },
  { href: "https://kambaz-server-ay7j.onrender.com/", id: "wd-kambaz-server-link", label: "Kambaz Server", match: () => false, newTab: true },
  { href: "https://kambaz.dev/book/ch3", id: "wd-book-ch3-link", label: "Book Ch3", match: () => false, newTab: true },
] as const;

const activeStyle = {
  backgroundColor: "#2563eb",
  color: "white",
  borderRadius: "4px",
  padding: "2px 8px",
  textDecoration: "none",
};

export default function TOC() {
  const pathname = usePathname() ?? "";
  return (
    <ul>
      {LINKS.map((link) => {
        const active = link.match(pathname);
        return (
          <li key={link.id}>
            <Link
              href={link.href}
              id={link.id}
              style={active ? activeStyle : undefined}
              aria-current={active ? "page" : undefined}
              target={link.newTab ? "_blank" : undefined}
              rel={link.newTab ? "noreferrer" : undefined}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
