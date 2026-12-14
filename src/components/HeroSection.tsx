import { useState } from 'react';
import { ArrowRight, Check, Cpu, HardDrive, MonitorDown, Phone, Wrench } from 'lucide-react';
import { SHOP_COMMITMENTS, SHOP_SERVICES, ServiceId } from '../data/tartechData';

interface HeroSectionProps {
  onSelectServiceForContact: (serviceId?: ServiceId) => void;
}

const SERVICE_ICONS: Record<ServiceId, typeof Wrench> = {
  repair: Wrench,
  upgrade: Cpu,
  hardware: HardDrive,
  software: MonitorDown,
};

export function HeroSection({ onSelectServiceForContact }: HeroSectionProps) {
  const [previewId, setPreviewId] = useState<ServiceId>('repair');
  const activePreview = SHOP_SERVICES.find((s) => s.id === previewId) ?? SHOP_SERVICES[0];

  return (
    <section
      className="pt-10 pb-16 lg:pt-14 lg:pb-20 bg-[#050A18]"
      style={{
        backgroundImage:
          'radial-gradient(60% 55% at 72% 28%, rgba(37, 99, 235, 0.16) 0%, rgba(5, 10, 24, 0) 100%)',
      }}
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Value Proposition */}
          <div className="lg:col-span-6 flex flex-col justify-center py-2">
            <p className="text-sm font-medium text-sky-400 mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 tracking-wide">
              <span>ซ่อมไว รวดเร็ว</span>
              <span aria-hidden="true">·</span>
              <span>บริการดี เป็นกันเอง</span>
              <span aria-hidden="true">·</span>
              <span>ราคายุติธรรม</span>
            </p>

            <h1 className="text-[clamp(2.1rem,3.9vw,3.25rem)] font-bold tracking-tight leading-[1.18] text-white">
              รับซ่อมคอม โน้ตบุ๊ก อัปเกรด จำหน่ายอุปกรณ์ไอที และลง Windows
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-[60ch]">
              ร้าน TAR TECH ดูแลทุกปัญหาด้านไอที ให้คำปรึกษาและประเมินอาการก่อนซ่อมทุกครั้ง
              แจ้งราคายุติธรรมตรงไปตรงมา ทดสอบการใช้งานจริงก่อนส่งมอบ พร้อมดูแลหลังการขายอย่างเป็นกันเอง
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onSelectServiceForContact()}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <span>ปรึกษาอาการ / ประเมินราคา</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#products"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm sm:text-base font-semibold text-sky-300 hover:text-white border border-sky-500/35 hover:border-sky-400 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <span>เลือกชมสินค้าไอที</span>
              </a>
            </div>

            <div className="mt-8 pt-6 border-t border-sky-500/20 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-300">
              <span className="inline-flex items-center gap-2 font-mono font-medium text-white tabular-nums">
                <Phone className="w-4 h-4 text-sky-400" />
                <span>098-123-4567</span>
              </span>
              <span aria-hidden="true" className="text-slate-600">
                /
              </span>
              <span>LINE @TARTECH</span>
              <span aria-hidden="true" className="text-slate-600">
                /
              </span>
              <span>FB: TAR TECH</span>
            </div>
          </div>

          {/* Right Column: Interactive Quick Service Selector Panel */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex-1 bg-[#0B1224] border border-sky-500/30 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-sky-500/15">
                  <div>
                    <p className="text-xs font-medium text-sky-400">เลือกบริการที่ต้องการปรึกษา</p>
                    <h2 className="text-lg font-bold text-white mt-0.5">
                      4 บริการหลักจาก TAR TECH
                    </h2>
                  </div>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">
                    โทร · LINE · FB · TikTok
                  </span>
                </div>

                <div
                  className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                  role="tablist"
                  aria-label="เลือกดูบริการด่วน"
                >
                  {SHOP_SERVICES.map((service) => {
                    const Icon = SERVICE_ICONS[service.id];
                    const selected = service.id === previewId;
                    return (
                      <button
                        key={service.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setPreviewId(service.id)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg border text-left transition-colors duration-150 cursor-pointer min-h-[48px] ${
                          selected
                            ? 'bg-[#102046] border-sky-400 text-white'
                            : 'bg-[#060B19] border-sky-500/20 text-slate-300 hover:border-sky-500/40 hover:text-white'
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            selected ? 'text-sky-400' : 'text-slate-400'
                          }`}
                        />
                        <span className="text-sm font-semibold truncate">{service.title}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 pt-5 border-t border-sky-500/15">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-base font-bold text-white">{activePreview.title}</h3>
                    <span className="text-xs font-mono text-sky-400 font-medium tabular-nums">
                      {activePreview.turnaround}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    {activePreview.description}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {activePreview.highlights.slice(0, 3).map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-slate-200">
                        <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-sky-500/15 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-slate-400">{activePreview.startingNote}</p>
                <button
                  type="button"
                  onClick={() => onSelectServiceForContact(activePreview.id)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-400 hover:text-sky-300 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>ติดต่อสอบถามบริการนี้</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Shop Commitment Strip */}
        <div className="mt-12 lg:mt-16 border border-sky-500/25 bg-[#0B1224] rounded-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-sky-500/15">
          {SHOP_COMMITMENTS.map((item) => (
            <div key={item.value} className="p-6">
              <div className="font-display text-xl font-bold tracking-tight text-sky-300">
                {item.value}
              </div>
              <p className="mt-2 text-sm text-slate-300 leading-snug">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
