import { useState } from 'react';
import { ArrowRight, Clock, Wrench } from 'lucide-react';
import { SHOP_SERVICES, SYMPTOM_GUIDES, ServiceId } from '../data/tartechData';

interface SymptomGuideSectionProps {
  onApplySymptom: (serviceId: ServiceId, symptomText: string) => void;
}

type DeviceFilter = 'all' | 'notebook' | 'pc';

const DEVICE_FILTERS: { id: DeviceFilter; label: string }[] = [
  { id: 'all', label: 'ทุกอุปกรณ์' },
  { id: 'notebook', label: 'โน้ตบุ๊ก' },
  { id: 'pc', label: 'คอมพิวเตอร์ตั้งโต๊ะ' },
];

export function SymptomGuideSection({ onApplySymptom }: SymptomGuideSectionProps) {
  const [deviceFilter, setDeviceFilter] = useState<DeviceFilter>('all');
  const filteredSymptoms =
    deviceFilter === 'all'
      ? SYMPTOM_GUIDES
      : SYMPTOM_GUIDES.filter(
          (item) => item.deviceType === deviceFilter || item.deviceType === 'all'
        );

  const [selectedId, setSelectedId] = useState<string>(SYMPTOM_GUIDES[0].id);
  const activeSymptom =
    filteredSymptoms.find((s) => s.id === selectedId) ?? filteredSymptoms[0] ?? SYMPTOM_GUIDES[0];

  const recommendedServiceObj =
    SHOP_SERVICES.find((s) => s.id === activeSymptom.recommendedService) ?? SHOP_SERVICES[0];

  return (
    <section id="symptom-guide" className="py-16 lg:py-24 border-t border-sky-500/15 bg-[#050A18]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-sky-400">ให้คำปรึกษา / ประเมินปัญหา</p>
            <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
              เช็กอาการเบื้องต้นและแนวทางแก้ไขก่อนส่งร้าน
            </h2>
            <p className="mt-3 text-base text-slate-300 leading-relaxed">
              เลือกอาการที่พบเพื่อดูสาเหตุที่เป็นไปได้ บริการที่แนะนำ และระยะเวลาดำเนินงานโดยประมาณ
            </p>
          </div>

          <div
            className="inline-flex flex-wrap gap-1 p-1 bg-[#0B1224] border border-sky-500/20 rounded-lg self-start"
            role="group"
            aria-label="กรองตามประเภทอุปกรณ์"
          >
            {DEVICE_FILTERS.map((opt) => {
              const isSelected = deviceFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDeviceFilter(opt.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                    isSelected
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Symptom Selector List */}
          <div className="lg:col-span-6 space-y-2.5">
            {filteredSymptoms.map((item) => {
              const selected = item.id === activeSymptom.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left p-4 sm:p-5 rounded-xl border transition-colors duration-150 cursor-pointer flex items-center justify-between gap-4 ${
                    selected
                      ? 'bg-[#102046] border-sky-400 text-white'
                      : 'bg-[#0B1224] border-sky-500/20 text-slate-200 hover:border-sky-500/40'
                  }`}
                >
                  <div>
                    <p className="text-sm sm:text-base font-semibold leading-snug">
                      {item.symptom}
                    </p>
                    <p className="mt-1 text-xs text-slate-400 tabular-nums">
                      ระยะเวลาประมาณ {item.estimatedTime}
                    </p>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 ${
                      selected ? 'text-sky-300' : 'text-slate-500'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right: Diagnosis & Recommendation Card */}
          <div className="lg:col-span-6 bg-[#0B1224] border border-sky-500/20 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-sky-400">ผลการประเมินเบื้องต้น</p>
              <h3 className="mt-1.5 text-xl font-bold text-white">
                {activeSymptom.symptom}
              </h3>

              <div className="mt-6 space-y-5">
                <div className="pt-4 border-t border-sky-500/15">
                  <p className="text-xs font-semibold text-slate-400">สาเหตุที่พบบ่อย</p>
                  <p className="mt-1.5 text-sm sm:text-base text-slate-300 leading-relaxed">
                    {activeSymptom.possibleCause}
                  </p>
                </div>

                <div className="pt-4 border-t border-sky-500/15">
                  <p className="text-xs font-semibold text-slate-400">แนวทางแก้ไขของ TAR TECH</p>
                  <p className="mt-1.5 text-sm sm:text-base text-white font-medium leading-relaxed">
                    {activeSymptom.recommendedAction}
                  </p>
                </div>

                <div className="pt-4 border-t border-sky-500/15 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-start gap-2.5">
                    <Wrench className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-400">หมวดบริการที่แนะนำ</p>
                      <p className="text-sm font-semibold text-white mt-0.5">
                        {recommendedServiceObj.title}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-400">เวลาดำเนินการโดยประมาณ</p>
                      <p className="text-sm font-semibold text-white mt-0.5 tabular-nums">
                        {activeSymptom.estimatedTime}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-sky-500/15 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-slate-400">แจ้งราคายุติธรรมก่อนเริ่มซ่อมจริงทุกเครื่อง</p>
              <button
                type="button"
                onClick={() =>
                  onApplySymptom(activeSymptom.recommendedService, activeSymptom.symptom)
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <span>ส่งอาการนี้เพื่อประเมินราคา</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
