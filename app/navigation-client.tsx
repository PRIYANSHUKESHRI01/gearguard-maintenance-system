'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: '📊' },
  { href: '/equipment', label: 'Equipment', icon: '🔧' },
  { href: '/requests', label: 'Requests', icon: '📋' },
  { href: '/calendar', label: 'Calendar', icon: '📅' },
  { href: '/teams', label: 'Teams', icon: '👥' },
];

export default function NavigationClient() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  return (
    <nav className="nav-container">
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`nav-link ${isActive(item.href) ? 'active' : ''}`}
          title={item.label}
        >
          <span className="hidden sm:inline">{item.label}</span>
          <span className="sm:hidden">{item.icon}</span>
        </Link>
      ))}
    </nav>
  );
}
