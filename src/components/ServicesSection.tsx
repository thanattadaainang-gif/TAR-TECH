import { ArrowUpRight, Check, Cpu, HardDrive, MonitorDown, Wrench } from 'lucide-react';
import { SHOP_SERVICES, ServiceId } from '../data/tartechData';
import { STOREFRONT_GALLERY } from '../lib/tartechDb';
import { ResilientImage } from './ResilientImage';

interface ServicesSectionProps {
  onSelectService: (serviceId: ServiceId) => void;
}

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  const repair = SHOP_SERVICES[0];
  const upgrade = SHOP_SERVICES[1];
  const hardware = SHOP_SERVICES[2];
  const software = SHOP_SERVICES[3];

  return (
    <section id="services" className="py-16 lg:py-24 border-t border-sky-500/15 bg-[#070D1E]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-sky-400">ภาพหน้าร้านและบริการของเรา</p>
          <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
            หน้าร้าน TAR TECH พร้อมให้บริการซ่อมและจัดสเปกครบวงจร
          </h2>
          <p className="mt-3 text-base text-slate-300 leading-relaxed">
            แวะชมเครื่องจริงหน้าร้านหรือส่งซ่อม-อัปเกรดกับทีมช่างโดยตรง แจ้งราคายุติธรรมก่อนเริ่มงานทุกครั้ง
          </p>
        </div>

        {/* Storefront Gallery Strip (16:9) */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {STOREFRONT_GALLERY.map((photo) => (
            <figure
              key={photo.id}
              className="bg-[#0B1224] border border-sky-500/20 rounded-xl overflow-hidden"
            >
              <div className="aspect-[16/9] w-full bg-[#060B19] border-b border-sky-500/15 overflow-hidden">
                <ResilientImage
                  src={photo.src}
                  alt={photo.alt}
                  fallbackTitle={photo.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="p-5">
                <h3 className="text-base font-bold text-white">{photo.title}</h3>
                <p className="mt-1 text-sm text-slate-300">{photo.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 01. Col-Span-2 Repair Service */}
          <article className="lg:col-span-2 bg-[#0B1224] border border-sky-500/20 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-mono text-slate-400">
                  01 · {repair.subtitle}
                </p>
                <span className="text-xs font-mono text-sky-400 tabular-nums">
                  {repair.turnaround}
                </span>
              </div>

              <div className="mt-4 flex items-start gap-4">
                <div className="w-11 h-11 rounded-lg bg-[#102046] border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0">
                  <Wrench className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white">
                    {repair.index}. {repair.title}
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed max-w-[62ch]">
                    {repair.description}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-5 border-t border-sky-500/15">
                {repair.highlights.map((item) => (
                  <div key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                    <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-sky-500/15 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-slate-400">{repair.startingNote}</p>
              <button
                type="button"
                onClick={() => onSelectService('repair')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-400 hover:text-sky-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>แจ้งซ่อม / ประเมินอาการ</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* 02. Col-Span-1 Upgrade Service (Highlighted Electric Navy Surface) */}
          <article className="lg:col-span-1 bg-[#0E1B3A] text-slate-100 border border-sky-400/40 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-lg bg-[#162B5C] border border-sky-400/40 flex items-center justify-center text-sky-300 mb-5">
                <Cpu className="w-5 h-5" />
              </div>
              <p className="text-xs font-mono text-sky-300/80">
                02 · {upgrade.subtitle}
              </p>
              <h3 className="mt-2 text-xl font-bold text-white tracking-wide">
                {upgrade.index}. {upgrade.title}
              </h3>
              <p className="mt-3 text-sm text-slate-200 leading-relaxed">
                {upgrade.description}
              </p>

              <ul className="mt-6 pt-5 border-t border-sky-400/20 space-y-2.5">
                {upgrade.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs sm:text-sm text-slate-200">
                    <Check className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-5 border-t border-sky-400/20 flex items-center justify-between gap-3">
              <span className="text-xs font-mono text-slate-300 tabular-nums">
                {upgrade.turnaround}
              </span>
              <button
                type="button"
                onClick={() => onSelectService('upgrade')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-300 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>ปรึกษาอัปเกรด</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* 03. Col-Span-1 IT Hardware Sales */}
          <article className="lg:col-span-1 bg-[#0B1224] border border-sky-500/20 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-lg bg-[#102046] border border-sky-500/30 flex items-center justify-center text-sky-400 mb-5">
                <HardDrive className="w-5 h-5" />
              </div>
              <p className="text-xs font-mono text-slate-400">
                03 · {hardware.subtitle}
              </p>
              <h3 className="mt-2 text-xl font-bold text-white">
                {hardware.index}. {hardware.title}
              </h3>
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                {hardware.description}
              </p>

              <ul className="mt-6 pt-5 border-t border-sky-500/15 space-y-2.5">
                {hardware.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-200">
                    <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-5 border-t border-sky-500/15 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-400">จัดสเปกตามงบจริง</span>
              <button
                type="button"
                onClick={() => onSelectService('hardware')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-400 hover:text-sky-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>สอบถามอุปกรณ์</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* 04. Col-Span-2 Windows & Software Installation */}
          <article className="lg:col-span-2 bg-[#0B1224] border border-sky-500/20 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-mono text-slate-400">
                  04 · {software.subtitle}
                </p>
                <span className="text-xs font-mono text-sky-400 tabular-nums">
                  {software.turnaround}
                </span>
              </div>

              <div className="mt-4 flex items-start gap-4">
                <div className="w-11 h-11 rounded-lg bg-[#102046] border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0">
                  <MonitorDown className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white">
                    {software.index}. {software.title}
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed max-w-[62ch]">
                    {software.description}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-5 border-t border-sky-500/15">
                {software.highlights.map((item) => (
                  <div key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                    <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-sky-500/15 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-slate-400">{software.startingNote}</p>
              <button
                type="button"
                onClick={() => onSelectService('software')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-400 hover:text-sky-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>นัดลง Windows / ซอฟต์แวร์</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
