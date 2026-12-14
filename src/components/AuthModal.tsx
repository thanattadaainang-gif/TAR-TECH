import { useEffect, useState } from 'react';
import { AlertCircle, Check, Copy, LogOut, ShieldCheck, Terminal, UserCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export type AuthModalTab = 'member' | 'admin';

interface AuthModalProps {
  open: boolean;
  initialTab: AuthModalTab;
  onClose: () => void;
  onOpenAdminConsole: () => void;
}

export function AuthModal({
  open,
  initialTab,
  onClose,
  onOpenAdminConsole,
}: AuthModalProps) {
  const {
    user,
    isAdmin,
    adminRoleLabel,
    wallet,
    loginWithGoogle,
    logout,
    authError,
    clearAuthError,
  } = useAuth();
  const [tab, setTab] = useState<AuthModalTab>(initialTab);
  const [copiedUid, setCopiedUid] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      setCopiedUid(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div
        className="bg-[#0B1224] border border-sky-500/30 text-slate-100 rounded-xl max-w-md w-full p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-sky-400">บัญชีผู้ใช้งาน TAR TECH</p>
            <h2 id="auth-modal-title" className="mt-1 text-xl font-bold text-white">
              {user ? 'ข้อมูลบัญชีของคุณ' : 'เข้าสู่ระบบ'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-lg border border-sky-500/25 flex items-center justify-center text-slate-300 hover:text-white hover:bg-sky-500/15 cursor-pointer"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher: Member vs Admin / Developer */}
        {!user && (
          <div
            className="mt-5 grid grid-cols-2 gap-1 p-1 bg-[#060B19] rounded-lg border border-sky-500/20"
            role="tablist"
            aria-label="เลือกประเภทการเข้าสู่ระบบ"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'member'}
              onClick={() => {
                clearAuthError();
                setTab('member');
              }}
              className={`px-3 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                tab === 'member'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              สมาชิกทั่วไป
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'admin'}
              onClick={() => {
                clearAuthError();
                setTab('admin');
              }}
              className={`px-3 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                tab === 'admin'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              แอดมิน / ผู้พัฒนา
            </button>
          </div>
        )}

        {authError && (
          <div className="mt-4 p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-200 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
            <span>{authError}</span>
          </div>
        )}

        {user ? (
          <div className="mt-5 space-y-4">
            <div className="bg-[#060B19] border border-sky-500/20 rounded-xl p-4 flex items-center gap-3.5">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'รูปโปรไฟล์'}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-full border border-sky-400/40 object-cover shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-full bg-[#102046] border border-sky-400/40 flex items-center justify-center text-sky-300 font-bold shrink-0">
                  {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">
                  {user.displayName || 'สมาชิก TAR TECH'}
                </p>
                <p className="text-xs font-mono text-slate-400 truncate">{user.email}</p>
                {adminRoleLabel && (
                  <p className="text-xs font-medium text-sky-400 mt-0.5">{adminRoleLabel}</p>
                )}
              </div>
            </div>

            <div className="bg-[#060B19] border border-sky-500/20 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">ยอดเงินในกระเป๋า</p>
                <p className="font-display text-2xl font-bold text-white tabular-nums mt-0.5">
                  ฿{(wallet?.balance ?? 0).toLocaleString('th-TH')}
                </p>
              </div>
              <a
                href="#wallet"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap min-h-[38px] inline-flex items-center"
              >
                เติมเงิน
              </a>
            </div>

            <div className="bg-[#060B19] border border-sky-500/20 rounded-xl p-3.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs text-slate-400">รหัสผู้ใช้งาน (UID สำหรับตั้งสิทธิ์)</p>
                <p className="text-xs font-mono text-slate-200 truncate mt-0.5">{user.uid}</p>
              </div>
              <button
                type="button"
                onClick={handleCopyUid}
                className="px-2.5 py-1.5 text-xs font-medium text-slate-200 bg-[#0B1224] border border-sky-500/25 rounded-md hover:bg-[#102046] cursor-pointer shrink-0 inline-flex items-center gap-1"
              >
                {copiedUid ? (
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

            {isAdmin ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAdminConsole();
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer min-h-[44px]"
              >
                <Terminal className="w-4 h-4" />
                <span>เปิดระบบจัดการแอดมิน / ผู้พัฒนา</span>
              </button>
            ) : (
              <p className="text-xs text-slate-400 leading-relaxed">
                หากต้องการสิทธิ์แอดมินหรือผู้พัฒนา สามารถนำรหัส UID ด้านบนไปเพิ่มในหน้าจัดการสิทธิ์ของผู้พัฒนาหลักได้
              </p>
            )}

            <button
              type="button"
              onClick={async () => {
                await logout();
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 bg-[#060B19] border border-sky-500/20 hover:bg-[#102046] rounded-lg transition-colors cursor-pointer min-h-[44px]"
            >
              <LogOut className="w-4 h-4" />
              <span>ออกจากระบบ</span>
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            {tab === 'member' ? (
              <div className="bg-[#060B19] border border-sky-500/20 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <UserCheck className="w-4 h-4 text-sky-400" />
                  <span>สิทธิประโยชน์สำหรับสมาชิก</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  เข้าสู่ระบบเพื่อเติมเงินเข้ากระเป๋า สั่งซื้อสินค้าและอุปกรณ์ไอที พร้อมตรวจสอบสถานะรายการเติมเงินและงานซ่อมได้ตลอดเวลา
                </p>
              </div>
            ) : (
              <div className="bg-[#0E1B3A] border border-sky-400/35 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <ShieldCheck className="w-4 h-4 text-sky-300" />
                  <span>พอร์ทัลแอดมินและผู้พัฒนา</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  เข้าสู่ระบบด้วยบัญชี Google ที่ได้รับสิทธิ์แอดมินหรือผู้พัฒนา เพื่ออนุมัติยอดเติมเงิน เพิ่ม/แก้ไขรายการสินค้า จัดการคำสั่งซื้อ และตั้งค่าสิทธิ์ทีมงาน
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={loginWithGoogle}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer min-h-[44px]"
            >
              <span>
                {tab === 'admin'
                  ? 'เข้าสู่ระบบแอดมิน / ผู้พัฒนาด้วย Google'
                  : 'เข้าสู่ระบบสมาชิกด้วย Google'}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
