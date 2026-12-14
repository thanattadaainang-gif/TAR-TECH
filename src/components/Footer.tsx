interface FooterProps {
  onOpenAdminLogin: () => void;
}

export function Footer({ onOpenAdminLogin }: FooterProps) {
  return (
    <footer className="border-t border-sky-500/20 bg-[#040814] py-10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <a
            href="#"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap"
          >
            TAR TECH
          </a>
          <p className="mt-1 text-xs text-slate-400">
            ซ่อมไว บริการดี ราคายุติธรรม · โทร 098-123-4567 · LINE @TARTECH
          </p>
        </div>

        <nav
          className="flex flex-wrap items-center gap-6 text-sm text-slate-300"
          aria-label="เมนูลิงก์ส่วนท้าย"
        >
          <a href="#services" className="hover:text-white whitespace-nowrap">
            บริการ
          </a>
          <a href="#products" className="hover:text-white whitespace-nowrap">
            สินค้า
          </a>
          <a href="#wallet" className="hover:text-white whitespace-nowrap">
            เติมเงิน
          </a>
          <a href="#workflow" className="hover:text-white whitespace-nowrap">
            ขั้นตอนบริการ
          </a>
          <a href="#contact" className="hover:text-white whitespace-nowrap">
            ติดต่อร้าน
          </a>
          <button
            type="button"
            onClick={onOpenAdminLogin}
            className="text-sky-400 hover:text-sky-300 underline underline-offset-4 whitespace-nowrap cursor-pointer"
          >
            สำหรับแอดมิน / ผู้พัฒนา
          </button>
        </nav>

        <p className="text-xs text-slate-500 tabular-nums">© 2026 TAR TECH</p>
      </div>
    </footer>
  );
}
