import { FormEvent, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  Edit3,
  QrCode,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { submitTopupRequest } from '../lib/tartechDb';

interface WalletSectionProps {
  onOpenAuth: () => void;
}

const PRESET_AMOUNTS = [100, 300, 500, 1000, 2000];
const MIN_TOPUP = 20;
const MAX_TOPUP = 100000;

export function WalletSection({ onOpenAuth }: WalletSectionProps) {
  const { user, wallet, myTopups, myOrders } = useAuth();
  const [amount, setAmount] = useState<string>('500');
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [channel, setChannel] = useState<'PromptPay' | 'BankTransfer'>('PromptPay');
  const [slipRef, setSlipRef] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [historyTab, setHistoryTab] = useState<'topups' | 'orders'>('topups');
  const customInputRef = useRef<HTMLInputElement>(null);

  const numericAmount = amount.trim() === '' ? 0 : Number(amount);
  const isValidAmount =
    Number.isInteger(numericAmount) && numericAmount >= MIN_TOPUP && numericAmount <= MAX_TOPUP;
  const currentBalance = wallet?.balance ?? 0;

  const handleSelectPreset = (val: number) => {
    setIsCustomMode(false);
    setAmount(String(val));
    setFormError(null);
  };

  const handleEnableCustomMode = () => {
    setIsCustomMode(true);
    setFormError(null);
    if (PRESET_AMOUNTS.includes(Number(amount))) {
      setAmount('');
    }
    requestAnimationFrame(() => {
      customInputRef.current?.focus();
    });
  };

  const handleAmountChange = (raw: string) => {
    const digitsOnly = raw.replace(/[^0-9]/g, '');
    if (digitsOnly.length > 6) return;
    const normalized = digitsOnly.replace(/^0+(?=\d)/, '');
    setAmount(normalized);
    setIsCustomMode(!PRESET_AMOUNTS.includes(Number(normalized)) || normalized === '');
    setFormError(null);
  };

  const handleSubmitTopup = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessId(null);

    if (!user) {
      onOpenAuth();
      return;
    }

    if (!isValidAmount) {
      setFormError(
        `กรุณากรอกจำนวนเงินเป็นตัวเลขตั้งแต่ ${MIN_TOPUP.toLocaleString('th-TH')} ถึง ${MAX_TOPUP.toLocaleString('th-TH')} บาท`
      );
      return;
    }
    if (slipRef.trim().length < 4) {
      setFormError('กรุณากรอกหมายเลขอ้างอิงสลิปหรือเวลาที่โอนอย่างน้อย 4 ตัวอักษร');
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitTopupRequest({
        amount: numericAmount,
        channel,
        slipRef: slipRef.trim(),
      });
      setSuccessId(id);
      setSlipRef('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'ไม่สามารถส่งคำขอเติมเงินได้');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="wallet" className="py-16 lg:py-24 border-t border-sky-500/15 bg-[#070D1E]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-sky-400">ระบบกระเป๋าเงินสมาชิก</p>
          <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
            เติมเงินเพื่อสั่งซื้อสินค้าและจองบริการ
          </h2>
          <p className="mt-3 text-base text-slate-300 leading-relaxed">
            เลือกยอดเงินด่วนหรือกรอกตัวเลขจำนวนเงินที่ต้องการเติมเองได้ตั้งแต่ 20 – 100,000 บาท แอดมินตรวจสอบแล้วระบบจะเพิ่มยอดเข้ากระเป๋าของคุณทันที
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Top-up Form & Wallet Balance */}
          <div className="lg:col-span-6 bg-[#0B1224] border border-sky-500/20 rounded-xl p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-sky-500/15">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-lg bg-[#102046] border border-sky-500/35 flex items-center justify-center text-sky-400">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">ยอดเงินคงเหลือปัจจุบัน</p>
                  <p className="font-display text-2xl font-bold text-white tabular-nums">
                    {user ? `฿${currentBalance.toLocaleString('th-TH')}` : 'ยังไม่เข้าสู่ระบบ'}
                  </p>
                </div>
              </div>

              {!user && (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer whitespace-nowrap min-h-[40px]"
                >
                  เข้าสู่ระบบ
                </button>
              )}
            </div>

            <form onSubmit={handleSubmitTopup} className="mt-6 space-y-5" noValidate>
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label htmlFor="custom-topup-amount" className="block text-sm font-medium text-slate-200">
                    จำนวนเงินที่ต้องการเติม (บาท)
                  </label>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">
                    ฿20 – ฿100,000
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-3">
                  {PRESET_AMOUNTS.map((val) => {
                    const selected = !isCustomMode && Number(amount) === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => handleSelectPreset(val)}
                        className={`py-2 px-3 rounded-lg border text-sm font-mono font-semibold tabular-nums cursor-pointer transition-colors min-h-[42px] ${
                          selected
                            ? 'bg-[#102046] border-sky-400 text-sky-300'
                            : 'bg-[#060B19] border-sky-500/20 text-slate-300 hover:border-sky-500/40'
                        }`}
                      >
                        ฿{val.toLocaleString('th-TH')}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={handleEnableCustomMode}
                    className={`py-2 px-3 rounded-lg border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors min-h-[42px] whitespace-nowrap ${
                      isCustomMode
                        ? 'bg-[#2563EB] border-sky-400 text-white'
                        : 'bg-[#060B19] border-sky-500/20 text-sky-300 hover:border-sky-500/40'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5 shrink-0" />
                    <span>กรอกยอดเอง</span>
                  </button>
                </div>

                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-sm font-mono font-bold text-sky-400 pointer-events-none select-none">
                    ฿
                  </span>
                  <input
                    ref={customInputRef}
                    id="custom-topup-amount"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={amount}
                    onChange={(e) => handleAmountChange(e.target.value)}
                    placeholder="กรอกจำนวนเงิน เช่น 1500 หรือ 24900"
                    aria-label="กรอกจำนวนเงินที่ต้องการเติมเอง"
                    className="w-full pl-8 pr-20 py-3 text-base font-mono font-bold rounded-lg border border-sky-500/30 focus:border-sky-400 bg-[#060B19] text-white placeholder:text-slate-500 placeholder:font-sans placeholder:font-normal placeholder:text-sm tabular-nums min-h-[48px]"
                  />
                  <div className="absolute right-2.5 flex items-center gap-1.5">
                    {amount && (
                      <button
                        type="button"
                        onClick={() => {
                          setAmount('');
                          setIsCustomMode(true);
                          customInputRef.current?.focus();
                        }}
                        className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
                        aria-label="ล้างจำนวนเงิน"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    <span className="text-xs text-slate-400 select-none">บาท</span>
                  </div>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  {isValidAmount ? (
                    <>
                      <span className="text-slate-300">
                        ยอดโอนสุทธิ:{' '}
                        <span className="font-mono font-bold text-sky-300 tabular-nums">
                          ฿{numericAmount.toLocaleString('th-TH')}
                        </span>
                      </span>
                      {user && (
                        <span className="text-slate-400 tabular-nums">
                          หลังอนุมัติรวม:{' '}
                          <span className="font-mono font-semibold text-white">
                            ฿{(currentBalance + numericAmount).toLocaleString('th-TH')}
                          </span>
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-amber-300">
                      ระบุตัวเลขจำนวนเต็มระหว่าง 20 – 100,000 บาท
                    </span>
                  )}
                </div>
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-200 mb-2">
                  ช่องทางการโอนเงิน
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setChannel('PromptPay')}
                    className={`flex items-center gap-2.5 p-3.5 rounded-lg border text-left cursor-pointer transition-colors min-h-[48px] ${
                      channel === 'PromptPay'
                        ? 'bg-[#102046] border-sky-400 text-white'
                        : 'bg-[#060B19] border-sky-500/20 text-slate-300'
                    }`}
                  >
                    <QrCode className="w-4 h-4 text-sky-400 shrink-0" />
                    <span className="text-sm font-semibold">PromptPay QR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setChannel('BankTransfer')}
                    className={`flex items-center gap-2.5 p-3.5 rounded-lg border text-left cursor-pointer transition-colors min-h-[48px] ${
                      channel === 'BankTransfer'
                        ? 'bg-[#102046] border-sky-400 text-white'
                        : 'bg-[#060B19] border-sky-500/20 text-slate-300'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-sky-400 shrink-0" />
                    <span className="text-sm font-semibold">โอนบัญชีธนาคาร</span>
                  </button>
                </div>

                <div className="mt-3 p-4 rounded-lg bg-[#060B19] border border-sky-500/20 text-xs text-slate-300 space-y-1">
                  {channel === 'PromptPay' ? (
                    <>
                      <p className="font-semibold text-white">
                        พร้อมเพย์ร้าน TAR TECH · 098-123-4567
                      </p>
                      <p>ชื่อบัญชี: ร้าน TAR TECH คอมพิวเตอร์และไอที (ตรวจสอบชื่อบัญชีก่อนโอนทุกครั้ง)</p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold text-white">
                        ธนาคารกสิกรไทย · เลขที่บัญชี 098-X-XXXXX-X
                      </p>
                      <p>ชื่อบัญชี: ร้าน TAR TECH คอมพิวเตอร์และไอที</p>
                    </>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="slip-ref"
                  className="block text-sm font-medium text-slate-200 mb-1.5"
                >
                  เลขอ้างอิงสลิป / เวลาที่โอน <span className="text-rose-400">*</span>
                </label>
                <input
                  id="slip-ref"
                  type="text"
                  value={slipRef}
                  onChange={(e) => setSlipRef(e.target.value)}
                  placeholder="เช่น REF98412 เวลา 14:25 น."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-sky-500/25 focus:border-sky-400 bg-[#060B19] text-white placeholder:text-slate-500 min-h-[44px]"
                />
              </div>

              {formError && (
                <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                  <span>{formError}</span>
                </div>
              )}

              {successId && (
                <div
                  className="p-3.5 rounded-lg bg-sky-950/60 border border-sky-400/40 text-xs text-sky-100 flex items-start gap-2"
                  role="status"
                >
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span>
                    ส่งแจ้งเติมเงินรหัส <span className="font-mono font-semibold">{successId}</span>{' '}
                    เรียบร้อยแล้ว รอแอดมินตรวจสอบและอนุมัติยอดเงินเข้ากระเป๋า
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full px-5 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg transition-colors cursor-pointer min-h-[44px]"
              >
                {user
                  ? submitting
                    ? 'กำลังส่งรายการ...'
                    : 'แจ้งเติมเงินเข้ากระเป๋า'
                  : 'เข้าสู่ระบบเพื่อแจ้งเติมเงิน'}
              </button>
            </form>
          </div>

          {/* Right: Live Transaction & Order History */}
          <div className="lg:col-span-6 bg-[#0B1224] border border-sky-500/20 rounded-xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-sky-500/15">
              <h3 className="text-lg font-bold text-white">ประวัติรายการของคุณ</h3>
              <div className="inline-flex gap-1 p-1 bg-[#060B19] rounded-lg border border-sky-500/20">
                <button
                  type="button"
                  onClick={() => setHistoryTab('topups')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer tabular-nums ${
                    historyTab === 'topups'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  การเติมเงิน ({myTopups.length})
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryTab('orders')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer tabular-nums ${
                    historyTab === 'orders'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  คำสั่งซื้อ ({myOrders.length})
                </button>
              </div>
            </div>

            {!user ? (
              <div className="py-12 text-center">
                <p className="text-sm text-slate-300">
                  เข้าสู่ระบบสมาชิกเพื่อดูประวัติการเติมเงินและรายการสั่งซื้อสินค้าของคุณ
                </p>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="mt-4 px-4 py-2.5 text-sm font-semibold text-sky-300 bg-[#102046] border border-sky-500/35 rounded-lg hover:bg-[#162B5C] cursor-pointer min-h-[40px]"
                >
                  เข้าสู่ระบบสมาชิก
                </button>
              </div>
            ) : historyTab === 'topups' ? (
              myTopups.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-400">
                  ยังไม่มีรายการแจ้งเติมเงิน
                </p>
              ) : (
                <div className="mt-4 divide-y divide-sky-500/15">
                  {myTopups.map((item) => (
                    <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white tabular-nums">
                          +฿{item.amount.toLocaleString('th-TH')} ·{' '}
                          <span className="font-normal text-slate-300">{item.channel}</span>
                        </p>
                        <p className="text-xs font-mono text-slate-400 truncate mt-0.5">
                          อ้างอิง: {item.slipRef}
                        </p>
                      </div>
                      <div className="shrink-0 flex items-center gap-1.5 text-xs font-medium">
                        {item.status === 'approved' && (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            <span className="text-emerald-300">อนุมัติแล้ว</span>
                          </>
                        )}
                        {item.status === 'pending' && (
                          <>
                            <Clock className="w-4 h-4 text-amber-400" />
                            <span className="text-amber-300">รอตรวจสอบ</span>
                          </>
                        )}
                        {item.status === 'rejected' && (
                          <>
                            <XCircle className="w-4 h-4 text-rose-400" />
                            <span className="text-rose-300">ไม่ผ่าน</span>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : myOrders.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-400">
                ยังไม่มีประวัติการสั่งซื้อสินค้า
              </p>
            ) : (
              <div className="mt-4 divide-y divide-sky-500/15">
                {myOrders.map((ord) => (
                  <div key={ord.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {ord.productName} × {ord.quantity}
                      </p>
                      <p className="text-xs font-mono text-slate-400 tabular-nums mt-0.5">
                        ฿{ord.totalAmount.toLocaleString('th-TH')} · {ord.id}
                      </p>
                      <p className="text-xs text-slate-300 mt-1">
                        {ord.deliveryMethod === 'delivery'
                          ? `จัดส่ง/นอกสถานที่: ${ord.address}`
                          : 'รับสินค้าที่หน้าร้าน'}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-sky-400">
                      {ord.status === 'paid'
                        ? 'ชำระแล้ว'
                        : ord.status === 'preparing'
                          ? 'กำลังจัดเตรียม'
                          : 'ส่งมอบแล้ว'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
