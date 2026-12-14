import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, CheckCircle2, FileImage, X, XCircle } from 'lucide-react';
import { FLOWCHART_STEPS, SHOP_SERVICES } from '../data/tartechData';
import { ResilientImage } from './ResilientImage';

export function WorkflowSection() {
  const [showFlowchartImage, setShowFlowchartImage] = useState(false);

  useEffect(() => {
    if (!showFlowchartImage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowFlowchartImage(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showFlowchartImage]);

  return (
    <section id="workflow" className="py-16 lg:py-24 border-t border-sky-500/15 bg-[#070D1E]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-sky-400">ขั้นตอนการให้บริการ</p>
            <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
              ขั้นตอนบริการชัดเจน โปร่งใสตั้งแต่ติดต่อจนดูแลหลังการขาย
            </h2>
            <p className="mt-3 text-base text-slate-300 leading-relaxed">
              ทุกงานซ่อมและอัปเกรดดำเนินตามมาตรฐานเดียวของร้าน แจ้งราคายุติธรรมให้ลูกค้าตัดสินใจก่อนเสมอ
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowFlowchartImage(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-sky-300 bg-[#0B1224] hover:bg-[#102046] border border-sky-500/35 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start min-h-[44px]"
          >
            <FileImage className="w-4 h-4 text-sky-400" />
            <span>เปิดดูแผนผัง Flowchart ของร้าน</span>
          </button>
        </div>

        {/* Structured Interactive Flowchart Representation */}
        <div className="mt-10 bg-[#0B1224] border border-sky-500/20 rounded-xl p-6 sm:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FLOWCHART_STEPS.map((node) => (
              <div
                key={node.step}
                className="bg-[#060B19] border border-sky-500/20 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-400">
                    <span className="font-semibold text-sky-400 tabular-nums">
                      ขั้นตอน {node.step}
                    </span>
                    {node.note && <span className="text-sky-300 font-medium">{node.note}</span>}
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-white">{node.title}</h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">{node.detail}</p>
                </div>

                {node.step === '02' && (
                  <p className="mt-4 pt-3 border-t border-sky-500/15 text-xs text-slate-400 leading-relaxed">
                    {SHOP_SERVICES.map((s) => s.title).join(' · ')}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Decision Gate Highlight matching "ลูกค้าตกลง?" in Flowchart */}
          <div className="mt-6 pt-6 border-t border-sky-500/15 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-4">
              <p className="text-xs font-mono text-slate-400">จุดตัดสินใจก่อนเริ่มงาน</p>
              <h3 className="mt-1 text-base sm:text-lg font-bold text-white">
                แจ้งราคายุติธรรม → ลูกค้าตกลง?
              </h3>
            </div>

            <div className="md:col-span-4 bg-[#060B19] border border-sky-500/25 rounded-lg p-4 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">
                  กรณีตกลง: ดำเนินการซ่อม / ติดตั้ง
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  ซ่อมไว รวดเร็ว ทดสอบการใช้งานจริงก่อนส่งมอบ
                </p>
              </div>
            </div>

            <div className="md:col-span-4 bg-[#060B19] border border-sky-500/20 rounded-lg p-4 flex items-start gap-3">
              <XCircle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">
                  กรณีไม่ตกลง: ปิดงานทันที
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  ไม่มีค่าใช้จ่ายแอบแฝง ส่งคืนเครื่องอย่างสุภาพ
                </p>
              </div>
            </div>
          </div>

          {/* Compact Linear Flow Summary */}
          <div className="mt-6 pt-5 border-t border-sky-500/15 flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span className="font-semibold text-white">เริ่มต้น</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span>ลูกค้าติดต่อร้าน</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span>ประเมินปัญหา</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span>แจ้งราคายุติธรรม</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span>ซ่อม / ติดตั้ง</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span>ทดสอบการใช้งาน</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span>ส่งมอบ + ชำระเงิน</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="font-semibold text-sky-400">ดูแลหลังการขาย</span>
            <ArrowDown className="w-3.5 h-3.5 text-slate-500 sm:hidden" />
          </div>
        </div>
      </div>

      {/* Original Flowchart Image Modal */}
      {showFlowchartImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
          onClick={() => setShowFlowchartImage(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="flowchart-modal-title"
        >
          <div
            className="bg-[#0B1224] border border-sky-500/30 text-slate-100 rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-sky-500/20">
              <h3 id="flowchart-modal-title" className="text-lg font-bold text-white">
                แผนผังขั้นตอนบริการของร้าน TAR TECH
              </h3>
              <button
                type="button"
                onClick={() => setShowFlowchartImage(false)}
                className="w-10 h-10 rounded-lg border border-sky-500/25 flex items-center justify-center text-slate-300 hover:text-white hover:bg-sky-500/15 cursor-pointer"
                aria-label="ปิดหน้าต่าง"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 bg-[#060B19] border border-sky-500/20 rounded-lg overflow-hidden p-3 flex justify-center">
              <ResilientImage
                src="/assets/aistudio/tar_tech_service_flowchart_start_end_1a7dc6cd.png"
                alt="แผนผังขั้นตอนการให้บริการของร้าน TAR TECH ตั้งแต่เริ่มต้นจนดูแลหลังการขาย"
                fallbackTitle="แผนผังบริการ TAR TECH"
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
