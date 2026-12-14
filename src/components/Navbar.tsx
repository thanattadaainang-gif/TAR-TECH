import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  onOpenAuth: () => void;
}

const NAV_LINKS = [
  { href: '#services', label: 'บริการ' },
  { href: '#products', label: 'สินค้า' },
  { href: '#wallet', label: 'เติมเงิน' },
  { href: '#workflow', label: 'ขั้นตอนบริการ' },
  { href: '#contact', label: 'ติดต่อร้าน' },
];

export function Navbar({ onOpenAuth }: NavbarProps) {
  const { user, isAdmin, wallet } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const authButtonLabel = user
    ? isAdmin
      ? `แอดมิน · ฿${(wallet?.balance ?? 0).toLocaleString('th-TH')}`
      : `บัญชี · ฿${(wallet?.balance ?? 0).toLocaleString('th-TH')}`
    : 'เข้าสู่ระบบ';

  return (
    <header className="sticky top-0 z-40 bg-[#050A18]/92 backdrop-blur-md border-b border-sky-500/20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#"
          className="font-display text-xl font-bold tracking-tight text-white hover:text-sky-300 transition-colors whitespace-nowrap shrink-0"
        >
          TAR TECH
        </a>

        {/* Zone 2: Concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-7" aria-label="เมนูหลัก">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-300 hover:text-white underline-offset-4 hover:underline transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA button + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAuth}
            className={`hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] tabular-nums ${
              isAdmin
                ? 'bg-[#0E1B3A] border border-sky-400/50 text-sky-300 hover:bg-[#14254E]'
                : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
            }`}
          >
            {authButtonLabel}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-200 hover:bg-sky-500/15 transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'ปิดเมนู' : 'เปิดเมนู'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-sky-500/20 bg-[#0B1224] px-4 py-4 space-y-2">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-base font-medium text-slate-200 hover:bg-sky-500/15 hover:text-white"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenAuth();
            }}
            className={`w-full mt-2 px-4 py-3 text-sm font-semibold rounded-lg transition-colors cursor-pointer min-h-[44px] tabular-nums ${
              isAdmin
                ? 'bg-[#0E1B3A] border border-sky-400/50 text-sky-300 hover:bg-[#14254E]'
                : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
            }`}
          >
            {authButtonLabel}
          </button>
        </div>
      )}
    </header>
  );
}
