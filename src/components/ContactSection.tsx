import { FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  Store,
  Video,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CONTACT_CHANNELS, SHOP_SERVICES, ServiceId } from '../data/tartechData';
import { createServiceTicket, respondToQuotedTicket } from '../lib/tartechDb';

interface ContactSectionProps {
  preselectedService: ServiceId;
  prefilledSymptom: string;
  onOpenAuth: () => void;
}

interface FormState {
  name: string;
  contactInfo: string;
  deviceModel: string;
  service: ServiceId;
  serviceLocation: 'shop' | 'onsite';
  address: string;
  message: string;
}

interface FormErrors {
  name?: string;
  contactInfo?: string;
  address?: string;
  message?: string;
}

const CHANNEL_ICONS: Record<string, typeof Phone> = {
  phone: Phone,
  line: MessageCircle,
  facebook: Share2,
  tiktok: Video,
};

const TICKET_STATUS_LABELS: Record<string, string> = {
  pending: 'รอช่างประเมินอาการ',
  quoted: 'แจ้งราคาประเมินแล้ว (รอลูกค้าตกลง)',
  in_progress: 'กำลังดำเนินการซ่อม/ติดตั้ง',
  completed: 'ส่งมอบ + ดูแลหลังขาย',
  cancelled: 'ปิดงาน (ไม่ได้ซ่อม)',
};

export function ContactSection({
  preselectedService,
  prefilledSymptom,
  onOpenAuth,
}: ContactSectionProps) {
  const { user, myTickets } = useAuth();
  const [form, setForm] = useState<FormState>({
    name: '',
    contactInfo: '',
    deviceModel: '',
    service: preselectedService,
    serviceLocation: 'shop',
    address: '',
    message: prefilledSymptom,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedServiceLocation, setSubmittedServiceLocation] = useState<'shop' | 'onsite'>('shop');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [savedOnline, setSavedOnline] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [respondingId, setRespondingId] = useState<string | null>(null);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      service: preselectedService,
      message: prefilledSymptom ? prefilledSymptom : prev.message,
    }));
  }, [preselectedService, prefilledSymptom]);

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    }
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = 'กรุณากรอกชื่อของคุณเพื่อให้ช่างติดต่อกลับได้ถูกต้อง';
    }
    if (!form.contactInfo.trim() || form.contactInfo.trim().length < 4) {
      nextErrors.contactInfo = 'กรุณากรอกเบอร์โทรศัพท์ หรือ LINE ID สำหรับแจ้งราคาประเมิน';
    }
    if (form.serviceLocation === 'onsite' && form.address.trim().length < 10) {
      nextErrors.address = 'กรุณากรอกที่อยู่สำหรับให้บริการนอกสถานที่อย่างน้อย 10 ตัวอักษร';
    }
    if (!form.message.trim() || form.message.trim().length < 8) {
      nextErrors.message = 'กรุณาระบุอาการที่พบ หรือรายการที่ต้องการสอบถามอย่างน้อย 8 ตัวอักษร';
    }
    return nextErrors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    if (user) {
      setSubmitting(true);
      try {
        const ticketId = await createServiceTicket({
          customerName: form.name,
          contactInfo: form.contactInfo,
          serviceType: form.service,
          deviceModel: form.deviceModel,
          symptom: form.message,
          serviceLocation: form.serviceLocation,
          address: form.address,
        });
        setSubmittedServiceLocation(form.serviceLocation);
        setSavedOnline(true);
        setSubmittedRef(ticketId);
      } catch (err) {
        setSubmitError(err instanceof Error ? err.message : 'ไม่สามารถบันทึกใบแจ้งซ่อมได้');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const code = `TAR-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedServiceLocation(form.serviceLocation);
    setSavedOnline(false);
    setSubmittedRef(code);
  };

  const handleReset = () => {
    setSubmittedRef(null);
    setSavedOnline(false);
    setSubmitError(null);
    setForm({
      name: '',
      contactInfo: '',
      deviceModel: '',
      service: preselectedService,
      serviceLocation: 'shop',
      address: '',
      message: '',
    });
    setErrors({});
  };

  const selectedServiceTitle =
    SHOP_SERVICES.find((s) => s.id === form.service)?.title ?? 'รับซ่อมคอมและโน้ตบุ๊ก';

  return (
    <section id="contact" className="py-16 lg:py-24 border-t border-sky-500/15 bg-[#050A18]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: 4 Exact Channels from Poster & Flowchart */}
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-sky-400">ติดต่อสอบถามได้ที่</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white">
              ให้เราดูแลทุกปัญหาด้านไอทีของคุณ!
            </h2>
            <p className="mt-3 text-base text-slate-300 leading-relaxed">
              บริการดี เป็นกันเอง ซ่อมไว รวดเร็ว ราคายุติธรรม ติดต่อได้ทั้งทางโทรศัพท์ 098-123-4567, Facebook, TikTok และ LINE
            </p>

            <div className="mt-8 space-y-3">
              {CONTACT_CHANNELS.map((ch) => {
                const Icon = CHANNEL_ICONS[ch.id] ?? Phone;
                const isCopied = copiedId === ch.id;
                return (
                  <div
                    key={ch.id}
                    className="bg-[#0B1224] border border-sky-500/20 rounded-xl p-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-[#102046] border border-sky-500/35 flex items-center justify-center text-sky-400 shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-slate-400">{ch.label}</p>
                        <p className="text-sm font-bold text-white truncate">{ch.handle}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{ch.description}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(ch.id, ch.copyValue)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 hover:text-white bg-[#060B19] hover:bg-[#102046] border border-sky-500/25 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
                      aria-label={`คัดลอก${ch.label}`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-sky-400" />
                          <span className="text-sky-300">คัดลอกแล้ว</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>คัดลอก</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Problem Assessment & Booking Form + Ticket Status */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-[#0B1224] border border-sky-500/20 rounded-xl p-6 sm:p-8">
              {submittedRef ? (
                <div className="py-6" role="status" aria-live="polite">
                  <div className="w-12 h-12 rounded-xl bg-sky-500/15 border border-sky-400/40 flex items-center justify-center text-sky-300">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-white">
                    ส่งข้อมูลประเมินปัญหาเรียบร้อยแล้ว
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
                    ขอบคุณคุณ {form.name} ทีมช่างของ TAR TECH จะตรวจข้อมูลและแจ้งราคายุติธรรมให้พิจารณาก่อนเริ่มงานผ่านช่องทาง{' '}
                    <span className="font-mono text-sky-300">{form.contactInfo}</span>
                  </p>

                  <div className="mt-6 bg-[#060B19] border border-sky-500/20 rounded-lg p-4 space-y-2 text-sm">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-slate-400">รหัสอ้างอิงคิวประเมิน</span>
                      <span className="font-mono font-semibold text-sky-300 tabular-nums">
                        {submittedRef}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-slate-400">ประเภทบริการ</span>
                      <span className="font-medium text-white">{selectedServiceTitle}</span>
                    </div>
                    {form.deviceModel && (
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-slate-400">รุ่นอุปกรณ์</span>
                        <span className="font-medium text-white">{form.deviceModel}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-slate-400">รูปแบบบริการ</span>
                      <span className="font-medium text-white">
                        {submittedServiceLocation === 'onsite'
                          ? 'เรียกช่างบริการนอกสถานที่'
                          : 'นำเครื่องเข้ารับบริการที่ร้าน'}
                      </span>
                    </div>
                    {submittedServiceLocation === 'onsite' && form.address.trim() && (
                      <div className="pt-2 border-t border-sky-500/15">
                        <span className="text-slate-400 block mb-0.5">ที่อยู่ให้บริการนอกสถานที่</span>
                        <span className="text-slate-200 leading-relaxed">{form.address}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-slate-400">การติดตามสถานะ</span>
                      <span className="font-medium text-sky-400">
                        {savedOnline ? 'บันทึกลงบัญชีสมาชิกแล้ว' : 'แจ้งคิวเบื้องต้น'}
                      </span>
                    </div>
                  </div>

                  {!user && (
                    <div className="mt-4 p-3.5 rounded-lg bg-[#102046] border border-sky-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-xs text-slate-200">
                        เข้าสู่ระบบสมาชิกเพื่อติดตามใบแจ้งซ่อมและยืนยันราคาประเมินออนไลน์ได้ตลอดเวลา
                      </p>
                      <button
                        type="button"
                        onClick={onOpenAuth}
                        className="px-3.5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg whitespace-nowrap cursor-pointer"
                      >
                        เข้าสู่ระบบ
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#102046] hover:bg-[#162B5C] border border-sky-500/30 rounded-lg transition-colors cursor-pointer min-h-[44px]"
                  >
                    แจ้งอาการเครื่องอื่นเพิ่มเติม
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="pb-4 border-b border-sky-500/15 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-white">
                        แบบฟอร์มฝากข้อมูลประเมินอาการและราคา
                      </h3>
                      <p className="text-sm text-slate-400 mt-0.5">
                        ประเมินฟรี แจ้งราคาก่อนซ่อม หากยังไม่ตกลงไม่มีค่าใช้จ่าย
                      </p>
                    </div>
                    {!user && (
                      <button
                        type="button"
                        onClick={onOpenAuth}
                        className="text-xs font-semibold text-sky-400 hover:text-sky-300 underline underline-offset-4 cursor-pointer"
                      >
                        เข้าสู่ระบบเพื่อติดตามงานซ่อม
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        ชื่อผู้ติดต่อ <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="เช่น คุณต้า / คุณนัท"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-[#060B19] text-white placeholder:text-slate-500 min-h-[44px] ${
                          errors.name ? 'border-red-500' : 'border-sky-500/25 focus:border-sky-400'
                        }`}
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-xs text-red-300 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-400" />
                          <span>{errors.name}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-info"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        เบอร์โทร หรือ LINE ID <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="contact-info"
                        type="text"
                        value={form.contactInfo}
                        onChange={(e) => setForm({ ...form, contactInfo: e.target.value })}
                        placeholder="เช่น 098-123-4567 หรือ @TARTECH"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-[#060B19] text-white placeholder:text-slate-500 min-h-[44px] ${
                          errors.contactInfo
                            ? 'border-red-500'
                            : 'border-sky-500/25 focus:border-sky-400'
                        }`}
                      />
                      {errors.contactInfo && (
                        <p className="mt-1.5 text-xs text-red-300 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-400" />
                          <span>{errors.contactInfo}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-service"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        บริการที่ต้องการ
                      </label>
                      <select
                        id="contact-service"
                        value={form.service}
                        onChange={(e) => setForm({ ...form, service: e.target.value as ServiceId })}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-sky-500/25 focus:border-sky-400 bg-[#060B19] text-white min-h-[44px]"
                      >
                        {SHOP_SERVICES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.index}. {s.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-device"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        ยี่ห้อ / รุ่นอุปกรณ์ (ถ้าทราบ)
                      </label>
                      <input
                        id="contact-device"
                        type="text"
                        value={form.deviceModel}
                        onChange={(e) => setForm({ ...form, deviceModel: e.target.value })}
                        placeholder="เช่น ASUS TUF, Lenovo, คอมประกอบ"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-sky-500/25 focus:border-sky-400 bg-[#060B19] text-white placeholder:text-slate-500 min-h-[44px]"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-sm font-medium text-slate-200 mb-2">
                      รูปแบบการเข้ารับบริการ
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, serviceLocation: 'shop' })}
                        className={`flex items-center gap-2.5 px-3.5 py-3 rounded-lg border text-left text-sm font-medium cursor-pointer transition-colors min-h-[44px] ${
                          form.serviceLocation === 'shop'
                            ? 'bg-[#102046] border-sky-400 text-white'
                            : 'bg-[#060B19] border-sky-500/20 text-slate-300'
                        }`}
                      >
                        <Store className="w-4 h-4 text-sky-400 shrink-0" />
                        <span>นำเครื่องมาที่ร้าน</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, serviceLocation: 'onsite' })}
                        className={`flex items-center gap-2.5 px-3.5 py-3 rounded-lg border text-left text-sm font-medium cursor-pointer transition-colors min-h-[44px] ${
                          form.serviceLocation === 'onsite'
                            ? 'bg-[#102046] border-sky-400 text-white'
                            : 'bg-[#060B19] border-sky-500/20 text-slate-300'
                        }`}
                      >
                        <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                        <span>บริการนอกสถานที่</span>
                      </button>
                    </div>
                  </div>

                  {form.serviceLocation === 'onsite' && (
                    <div>
                      <label
                        htmlFor="contact-address"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        ที่อยู่สำหรับบริการนอกสถานที่ <span className="text-rose-400">*</span>
                      </label>
                      <textarea
                        id="contact-address"
                        rows={3}
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                        placeholder="บ้านเลขที่ หมู่ ซอย ถนน ตำบล/แขวง อำเภอ/เขต จังหวัด จุดสังเกต และช่วงเวลาที่สะดวก..."
                        className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-[#060B19] text-white placeholder:text-slate-500 ${
                          errors.address
                            ? 'border-red-500'
                            : 'border-sky-500/25 focus:border-sky-400'
                        }`}
                      />
                      {errors.address && (
                        <p className="mt-1.5 text-xs text-red-300 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-400" />
                          <span>{errors.address}</span>
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-slate-200 mb-1.5"
                    >
                      อาการที่พบ หรือรายละเอียดที่ต้องการ <span className="text-rose-400">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="เช่น เปิดเครื่องไม่ติด, อยากอัปเกรด SSD และ RAM, หรือต้องการลง Windows 11 ใหม่..."
                      className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-[#060B19] text-white placeholder:text-slate-500 ${
                        errors.message
                          ? 'border-red-500'
                          : 'border-sky-500/25 focus:border-sky-400'
                      }`}
                    />
                    {errors.message && (
                      <p className="mt-1.5 text-xs text-red-300 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-400" />
                        <span>{errors.message}</span>
                      </p>
                    )}
                  </div>

                  {submitError && (
                    <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-200 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-xs text-slate-400">
                      ทดสอบการใช้งานจริงก่อนส่งมอบ พร้อมดูแลหลังการขาย
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 min-h-[44px]"
                    >
                      {submitting ? 'กำลังส่งข้อมูล...' : 'ส่งข้อมูลให้ช่างประเมิน'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {user && myTickets.length > 0 && (
              <div className="bg-[#0B1224] border border-sky-500/20 rounded-xl p-6">
                <h3 className="text-base font-bold text-white tabular-nums">
                  ใบแจ้งซ่อมและประเมินราคาของคุณ ({myTickets.length})
                </h3>
                <div className="mt-4 divide-y divide-sky-500/15">
                  {myTickets.map((tkt) => (
                    <div key={tkt.id} className="py-3.5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-white">
                          {SHOP_SERVICES.find((s) => s.id === tkt.serviceType)?.title ??
                            tkt.serviceType}
                          {tkt.deviceModel ? ` · ${tkt.deviceModel}` : ''}
                        </p>
                        <span className="text-xs font-mono text-slate-400">{tkt.id}</span>
                      </div>
                      <p className="text-xs text-slate-300">{tkt.symptom}</p>
                      {tkt.serviceLocation === 'onsite' && tkt.address && (
                        <p className="text-xs text-slate-400">
                          บริการนอกสถานที่: <span className="text-slate-200">{tkt.address}</span>
                        </p>
                      )}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <p className="text-xs font-medium text-sky-400">
                          สถานะ: {TICKET_STATUS_LABELS[tkt.status] ?? tkt.status}
                          {tkt.quotedPrice > 0 && (
                            <span className="ml-2 font-mono text-white tabular-nums">
                              · ราคาประเมิน ฿{tkt.quotedPrice.toLocaleString('th-TH')}
                            </span>
                          )}
                        </p>

                        {tkt.status === 'quoted' && (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={respondingId === tkt.id}
                              onClick={async () => {
                                setRespondingId(tkt.id);
                                try {
                                  await respondToQuotedTicket(tkt.id, 'in_progress');
                                } finally {
                                  setRespondingId(null);
                                }
                              }}
                              className="px-3 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-md cursor-pointer"
                            >
                              ตกลงซ่อม
                            </button>
                            <button
                              type="button"
                              disabled={respondingId === tkt.id}
                              onClick={async () => {
                                setRespondingId(tkt.id);
                                try {
                                  await respondToQuotedTicket(tkt.id, 'cancelled');
                                } finally {
                                  setRespondingId(null);
                                }
                              }}
                              className="px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#060B19] border border-sky-500/25 hover:bg-[#102046] rounded-md cursor-pointer"
                            >
                              ยังไม่ซ่อม
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
