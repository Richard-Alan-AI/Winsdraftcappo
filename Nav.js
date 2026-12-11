"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  ["/", "🏆", "Standings"],
  ["/playoffs", "🎯", "Playoffs"],
  ["/stats", "📊", "Stats"],
];

export default function Nav() {
  const path = usePathname();
  return (
    <nav className="tabbar">
      {TABS.map(([href, icon, label]) => (
        <Link key={href} href={href} className={path === href ? "on" : ""}>
          <span className="ti">{icon}</span>{label}
        </Link>
      ))}
    </nav>
  );
}
