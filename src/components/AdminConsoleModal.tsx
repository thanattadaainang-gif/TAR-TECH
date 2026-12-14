import { FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Package,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  UserCog,
  Wallet,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import {
  AdminRecord,
  INITIAL_TARTECH_PRODUCTS,
  OrderRecord,
  PRODUCT_CATEGORY_LABELS,
  PRODUCT_IMAGE_PRESETS,
  ProductCategory,
  ServiceTicketRecord,
  StoreProduct,
  TopupRequestRecord,
  addAdminMember,
  approveTopupRequest,
  deleteProductAsAdmin,
  rejectTopupRequest,
  removeAdminMember,
  resolveProductImage,
  saveProductAsAdmin,
  seedInitialProductsAsAdmin,
  updateOrderStatus,
  updateServiceTicketAsAdmin,
} from '../lib/tartechDb';
import { ResilientImage } from './ResilientImage';

interface AdminConsoleModalProps {
  open: boolean;
  onClose: () => void;
}

type AdminTab = 'topups' | 'products' | 'orders_tickets' | 'developers';

export function AdminConsoleModal({ open, onClose }: AdminConsoleModalProps) {
  const { user, isAdmin, adminRoleLabel, products } = useAuth();
  const [tab, setTab] = useState<AdminTab>('topups');
  const [allTopups, setAllTopups] = useState<TopupRequestRecord[]>([]);
  const [allOrders, setAllOrders] = useState<OrderRecord[]>([]);
  const [allTickets, setAllTickets] = useState<ServiceTicketRecord[]>([]);
  const [adminsList, setAdminsList] = useState<AdminRecord[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Product Form state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState<ProductCategory>('custom_pc');
  const [prodPrice, setProdPrice] = useState('13900');
  const [prodStock, setProdStock] = useState('5');
  const [prodWarranty, setProdWarranty] = useState('รับประกันศูนย์ 3 ปี');
  const [prodSpecs, setProdSpecs] = useState('');
  const [prodImageUrl, setProdImageUrl] = useState('/src/assets/images/pc_gaming_build_1797216633045.jpg');
  const [prodDesc, setProdDesc] = useState('');

  // Add Admin / Developer state
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'admin' | 'developer'>('developer');
  const [newAdminLabel, setNewAdminLabel] = useState('');

  useEffect(() => {
    if (!open || !isAdmin || !user) return;

    const unsubTopups = onSnapshot(
      query(collection(db, 'topupRequests'), orderBy('createdAt', 'desc'), limit(40)),
      (snap) => {
        setAllTopups(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: String(data.userId),
              userName: String(data.userName || ''),
              amount: Number(data.amount || 0),
              channel: data.channel,
              slipRef: String(data.slipRef || ''),
              status: data.status,
              reviewedBy: String(data.reviewedBy || ''),
              createdAtMs: data.createdAt?.toMillis?.() ?? Date.now(),
            };
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'topupRequests')
    );

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(40)),
      (snap) => {
        setAllOrders(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: String(data.userId),
              userName: String(data.userName || ''),
              productId: String(data.productId || ''),
              productName: String(data.productName || ''),
              quantity: Number(data.quantity || 1),
              totalAmount: Number(data.totalAmount || 0),
              note: String(data.note || ''),
              deliveryMethod: data.deliveryMethod === 'delivery' ? 'delivery' : 'pickup',
              address: String(data.address || ''),
              status: data.status,
              createdAtMs: data.createdAt?.toMillis?.() ?? Date.now(),
            };
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const unsubTickets = onSnapshot(
      query(collection(db, 'serviceTickets'), orderBy('createdAt', 'desc'), limit(40)),
      (snap) => {
        setAllTickets(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: String(data.userId),
              customerName: String(data.customerName || ''),
              contactInfo: String(data.contactInfo || ''),
              serviceType: data.serviceType,
              deviceModel: String(data.deviceModel || ''),
              symptom: String(data.symptom || ''),
              serviceLocation: data.serviceLocation === 'onsite' ? 'onsite' : 'shop',
              address: String(data.address || ''),
              status: data.status,
              quotedPrice: Number(data.quotedPrice || 0),
              createdAtMs: data.createdAt?.toMillis?.() ?? Date.now(),
            };
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'serviceTickets')
    );

    const unsubAdmins = onSnapshot(
      query(collection(db, 'admins'), limit(30)),
      (snap) => {
        setAdminsList(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              uid: d.id,
              email: String(data.email || ''),
              role: data.role === 'developer' ? 'developer' : 'admin',
              label: String(data.label || ''),
            };
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'admins')
    );

    return () => {
      unsubTopups();
      unsubOrders();
      unsubTickets();
      unsubAdmins();
    };
  }, [open, isAdmin, user]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !isAdmin) return null;

  const startEditProduct = (p: StoreProduct) => {
    setEditingProductId(p.id);
    setProdName(p.name);
    setProdCategory(p.category);
    setProdPrice(String(p.price));
    setProdStock(String(p.stock));
    setProdWarranty(p.warranty);
    setProdSpecs(p.specs);
    setProdImageUrl(p.imageUrl || resolveProductImage(p));
    setProdDesc(p.description);
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdName('');
    setProdCategory('custom_pc');
    setProdPrice('13900');
    setProdStock('5');
    setProdWarranty('รับประกันศูนย์ 3 ปี');
    setProdSpecs('');
    setProdImageUrl('/src/assets/images/pc_gaming_build_1797216633045.jpg');
    setProdDesc('');
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || !prodDesc.trim()) return;
    setActionError(null);
    setBusyId('save-product');
    try {
      await saveProductAsAdmin(
        {
          name: prodName,
          category: prodCategory,
          price: Math.max(1, Number(prodPrice) || 1),
          stock: Math.max(0, Number(prodStock) || 0),
          warranty: prodWarranty || 'รับประกันร้าน',
          specs: prodSpecs,
          imageUrl: prodImageUrl,
          description: prodDesc,
          active: true,
        },
        editingProductId ?? undefined
      );
      resetProductForm();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'ไม่สามารถบันทึกสินค้าได้');
    } finally {
      setBusyId(null);
    }
  };

  const handleAddAdmin = async (e: FormEvent) => {
    e.preventDefault();
    if (!newAdminUid.trim() || !newAdminEmail.trim()) return;
    setActionError(null);
    setBusyId('add-admin');
    try {
      await addAdminMember({
        uid: newAdminUid,
        email: newAdminEmail,
        role: newAdminRole,
        label: newAdminLabel || newAdminEmail,
      });
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminLabel('');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'ไม่สามารถเพิ่มสิทธิ์ได้');
    } finally {
      setBusyId(null);
    }
  };

  const pendingTopupsCount = allTopups.filter((t) => t.status === 'pending').length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-console-title"
    >
      <div
        className="bg-[#0B1224] border border-sky-500/30 text-slate-100 rounded-xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Console Header */}
        <div className="px-6 py-4 bg-[#060B19] border-b border-sky-500/20 text-white flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-mono text-sky-400">
              {adminRoleLabel || 'Admin & Developer Console'}
            </p>
            <h2 id="admin-console-title" className="text-lg font-bold truncate">
              ระบบจัดการร้าน TAR TECH
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-lg border border-sky-500/25 flex items-center justify-center text-slate-300 hover:text-white hover:bg-sky-500/15 cursor-pointer shrink-0"
            aria-label="ปิดหน้าต่างแอดมิน"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Console Tab Navigation */}
        <div className="px-6 py-3 bg-[#070D1E] border-b border-sky-500/20 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setActionError(null);
              setTab('topups');
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg cursor-pointer whitespace-nowrap min-h-[40px] tabular-nums ${
              tab === 'topups'
                ? 'bg-[#2563EB] text-white'
                : 'bg-[#0B1224] border border-sky-500/20 text-slate-300 hover:text-white hover:bg-[#102046]'
            }`}
          >
            <Wallet className="w-4 h-4" />
            <span>อนุมัติเติมเงิน ({pendingTopupsCount})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActionError(null);
              setTab('products');
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg cursor-pointer whitespace-nowrap min-h-[40px] tabular-nums ${
              tab === 'products'
                ? 'bg-[#2563EB] text-white'
                : 'bg-[#0B1224] border border-sky-500/20 text-slate-300 hover:text-white hover:bg-[#102046]'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>จัดการสินค้า ({products.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActionError(null);
              setTab('orders_tickets');
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg cursor-pointer whitespace-nowrap min-h-[40px] ${
              tab === 'orders_tickets'
                ? 'bg-[#2563EB] text-white'
                : 'bg-[#0B1224] border border-sky-500/20 text-slate-300 hover:text-white hover:bg-[#102046]'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>คำสั่งซื้อและใบแจ้งซ่อม</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActionError(null);
              setTab('developers');
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg cursor-pointer whitespace-nowrap min-h-[40px] ${
              tab === 'developers'
                ? 'bg-[#2563EB] text-white'
                : 'bg-[#0B1224] border border-sky-500/20 text-slate-300 hover:text-white hover:bg-[#102046]'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>ผู้พัฒนา & สิทธิ์แอดมิน</span>
          </button>
        </div>

        {/* Console Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {actionError && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{actionError}</span>
            </div>
          )}

          {tab === 'topups' && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-white">รายการแจ้งเติมเงินจากสมาชิก</h3>
              {allTopups.length === 0 ? (
                <p className="text-sm text-slate-400 py-8 text-center">ยังไม่มีรายการแจ้งเติมเงิน</p>
              ) : (
                <div className="border border-sky-500/20 bg-[#060B19] rounded-xl divide-y divide-sky-500/15">
                  {allTopups.map((req) => (
                    <div
                      key={req.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-white">
                          {req.userName} ·{' '}
                          <span className="font-mono text-sky-400 tabular-nums">
                            +฿{req.amount.toLocaleString('th-TH')}
                          </span>
                        </p>
                        <p className="text-xs font-mono text-slate-400 mt-0.5">
                          {req.channel} · สลิป: {req.slipRef}
                        </p>
                      </div>

                      {req.status === 'pending' ? (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={busyId === req.id}
                            onClick={async () => {
                              setActionError(null);
                              setBusyId(req.id);
                              try {
                                await approveTopupRequest(req);
                              } catch (err) {
                                setActionError(
                                  err instanceof Error ? err.message : 'ไม่สามารถอนุมัติได้'
                                );
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer min-h-[38px]"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>อนุมัติเติมเงิน</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyId === req.id}
                            onClick={async () => {
                              setActionError(null);
                              setBusyId(req.id);
                              try {
                                await rejectTopupRequest(req.id);
                              } catch (err) {
                                setActionError(
                                  err instanceof Error ? err.message : 'ไม่สามารถปฏิเสธได้'
                                );
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-300 bg-rose-950/60 hover:bg-rose-950 border border-rose-500/40 rounded-lg cursor-pointer min-h-[38px]"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>ปฏิเสธ</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-slate-400">
                          {req.status === 'approved' ? 'อนุมัติแล้ว' : 'ปฏิเสธแล้ว'}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'products' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Add / Edit Product Form */}
              <form
                onSubmit={handleSaveProduct}
                className="lg:col-span-5 bg-[#060B19] border border-sky-500/20 rounded-xl p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white">
                    {editingProductId ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าใหม่'}
                  </h3>
                  {editingProductId && (
                    <button
                      type="button"
                      onClick={resetProductForm}
                      className="text-xs text-sky-400 underline cursor-pointer"
                    >
                      ยกเลิกแก้ไข
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="ชื่อสินค้า *"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-sky-500/25 bg-[#0B1224] text-white placeholder:text-slate-500 min-h-[40px]"
                />

                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value as ProductCategory)}
                    className="px-3 py-2 text-sm rounded-lg border border-sky-500/25 bg-[#0B1224] text-white min-h-[40px]"
                  >
                    {Object.entries(PRODUCT_CATEGORY_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={prodWarranty}
                    onChange={(e) => setProdWarranty(e.target.value)}
                    placeholder="การรับประกัน"
                    className="px-3 py-2 text-sm rounded-lg border border-sky-500/25 bg-[#0B1224] text-white placeholder:text-slate-500 min-h-[40px]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    min={1}
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder="ราคา (บาท)"
                    className="px-3 py-2 text-sm font-mono rounded-lg border border-sky-500/25 bg-[#0B1224] text-white min-h-[40px]"
                  />
                  <input
                    type="number"
                    min={0}
                    required
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    placeholder="จำนวนสต็อก"
                    className="px-3 py-2 text-sm font-mono rounded-lg border border-sky-500/25 bg-[#0B1224] text-white min-h-[40px]"
                  />
                </div>

                <input
                  type="text"
                  value={prodSpecs}
                  onChange={(e) => setProdSpecs(e.target.value)}
                  placeholder="สเปกย่อ (เช่น Ryzen 5 · RTX 4060 · RAM 16GB)"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-sky-500/25 bg-[#0B1224] text-white placeholder:text-slate-500 min-h-[40px]"
                />

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="admin-prod-image" className="text-xs font-medium text-slate-300">
                      รูปภาพสินค้า (URL หรือเลือกจากรูปหน้าร้าน)
                    </label>
                    {prodImageUrl.trim() && (
                      <button
                        type="button"
                        onClick={() => setProdImageUrl('')}
                        className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                      >
                        ล้างรูป
                      </button>
                    )}
                  </div>
                  <input
                    id="admin-prod-image"
                    type="text"
                    value={prodImageUrl}
                    onChange={(e) => setProdImageUrl(e.target.value)}
                    placeholder="https://... หรือ /src/assets/images/..."
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-sky-500/25 bg-[#0B1224] text-white placeholder:text-slate-500 min-h-[38px]"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {PRODUCT_IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setProdImageUrl(preset.url)}
                        className={`px-2 py-1 text-[11px] rounded border cursor-pointer transition-colors ${
                          prodImageUrl === preset.url
                            ? 'bg-[#102046] border-sky-400 text-sky-200'
                            : 'bg-[#0B1224] border-sky-500/20 text-slate-300 hover:text-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  {prodImageUrl.trim() && (
                    <div className="w-28 aspect-[4/3] rounded-lg overflow-hidden border border-sky-500/25 bg-[#0B1224]">
                      <ResilientImage
                        src={prodImageUrl.trim()}
                        alt={prodName || 'ตัวอย่างรูปสินค้า'}
                        fallbackTitle={prodName || 'ตัวอย่างรูปสินค้า'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>

                <textarea
                  rows={3}
                  required
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder="รายละเอียดสินค้า *"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-sky-500/25 bg-[#0B1224] text-white placeholder:text-slate-500"
                />

                <button
                  type="submit"
                  disabled={busyId === 'save-product'}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer min-h-[42px]"
                >
                  <Plus className="w-4 h-4" />
                  <span>{editingProductId ? 'บันทึกการแก้ไข' : 'เพิ่มสินค้าลงหน้าร้าน'}</span>
                </button>
              </form>

              {/* Product List */}
              <div className="lg:col-span-7 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-base font-bold text-white">รายการสินค้าในฐานข้อมูล</h3>
                  {(products.length === 0 ||
                    !INITIAL_TARTECH_PRODUCTS.every((seed) =>
                      products.some((p) => p.id === seed.id)
                    ) ||
                    products.some((p) => !p.imageUrl && p.category !== 'software')) && (
                    <button
                      type="button"
                      disabled={busyId === 'seed-products'}
                      onClick={async () => {
                        setActionError(null);
                        setBusyId('seed-products');
                        try {
                          await seedInitialProductsAsAdmin(products.map((p) => p.id));
                        } catch (err) {
                          setActionError(
                            err instanceof Error ? err.message : 'ไม่สามารถอัปเดตสินค้าตั้งต้นได้'
                          );
                        } finally {
                          setBusyId(null);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-300 bg-[#102046] hover:bg-[#162B5C] border border-sky-500/35 rounded-lg cursor-pointer"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${busyId === 'seed-products' ? 'animate-spin' : ''}`}
                      />
                      <span>
                        {products.length === 0
                          ? `สร้างสินค้า & อะไหล่ครบชุด (${INITIAL_TARTECH_PRODUCTS.length} รายการ)`
                          : `อัปเดตสินค้าพร้อมส่ง & อะไหล่ครบชุด (${INITIAL_TARTECH_PRODUCTS.length} รายการ)`}
                      </span>
                    </button>
                  )}
                </div>

                <div className="border border-sky-500/20 bg-[#060B19] rounded-xl divide-y divide-sky-500/15">
                  {products.map((p) => {
                    const thumb = resolveProductImage(p);
                    return (
                      <div key={p.id} className="p-4 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-16 aspect-[4/3] rounded-md overflow-hidden border border-sky-500/20 bg-[#0B1224] shrink-0 flex items-center justify-center">
                            {thumb ? (
                              <ResilientImage
                                src={thumb}
                                alt={p.name}
                                fallbackTitle={p.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Package className="w-5 h-5 text-sky-400" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-white truncate">{p.name}</p>
                            <p className="text-xs font-mono text-slate-400 tabular-nums mt-0.5">
                              {PRODUCT_CATEGORY_LABELS[p.category]} · ฿{p.price.toLocaleString('th-TH')} · คงเหลือ {p.stock} ชิ้น
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditProduct(p)}
                            className="px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#0B1224] border border-sky-500/25 hover:bg-[#102046] rounded-md cursor-pointer"
                          >
                            แก้ไข
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProductAsAdmin(p.id)}
                            className="p-1.5 text-rose-400 hover:bg-rose-950/60 rounded-md cursor-pointer"
                            aria-label={`ลบสินค้า ${p.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'orders_tickets' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h3 className="text-base font-bold text-white mb-3 tabular-nums">
                  คำสั่งซื้อสินค้า ({allOrders.length})
                </h3>
                {allOrders.length === 0 ? (
                  <p className="text-sm text-slate-400 py-6 border border-sky-500/20 bg-[#060B19] rounded-xl text-center">
                    ยังไม่มีคำสั่งซื้อ
                  </p>
                ) : (
                  <div className="border border-sky-500/20 bg-[#060B19] rounded-xl divide-y divide-sky-500/15">
                    {allOrders.map((ord) => (
                      <div key={ord.id} className="p-4 space-y-2">
                        <div className="flex justify-between gap-2">
                          <p className="text-sm font-bold text-white">
                            {ord.productName} × {ord.quantity}
                          </p>
                          <span className="font-mono text-sm font-bold text-sky-400 tabular-nums">
                            ฿{ord.totalAmount.toLocaleString('th-TH')}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">
                          ผู้สั่งซื้อ: {ord.userName} {ord.note ? `· ${ord.note}` : ''}
                        </p>
                        <p className="text-xs text-sky-300">
                          {ord.deliveryMethod === 'delivery'
                            ? `จัดส่ง / นอกสถานที่: ${ord.address}`
                            : 'รับสินค้าที่หน้าร้าน'}
                        </p>
                        <select
                          value={ord.status}
                          onChange={(e) =>
                            updateOrderStatus(
                              ord.id,
                              e.target.value as 'paid' | 'preparing' | 'completed'
                            )
                          }
                          aria-label={`อัปเดตสถานะคำสั่งซื้อ ${ord.id}`}
                          className="px-2.5 py-1.5 text-xs rounded border border-sky-500/25 bg-[#0B1224] text-white"
                        >
                          <option value="paid">ชำระเงินแล้ว</option>
                          <option value="preparing">กำลังจัดเตรียม / ติดตั้ง</option>
                          <option value="completed">ส่งมอบเสร็จสิ้น</option>
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-base font-bold text-white mb-3 tabular-nums">
                  ใบแจ้งซ่อมและประเมินอาการ ({allTickets.length})
                </h3>
                {allTickets.length === 0 ? (
                  <p className="text-sm text-slate-400 py-6 border border-sky-500/20 bg-[#060B19] rounded-xl text-center">
                    ยังไม่มีใบแจ้งซ่อมในระบบ
                  </p>
                ) : (
                  <div className="border border-sky-500/20 bg-[#060B19] rounded-xl divide-y divide-sky-500/15">
                    {allTickets.map((tkt) => (
                      <div key={tkt.id} className="p-4 space-y-2">
                        <div className="flex justify-between gap-2">
                          <p className="text-sm font-bold text-white">
                            {tkt.customerName} ({tkt.contactInfo})
                          </p>
                          <span className="text-xs font-mono text-slate-400">{tkt.id}</span>
                        </div>
                        <p className="text-xs text-slate-300">{tkt.symptom}</p>
                        <p className="text-xs text-sky-300">
                          {tkt.serviceLocation === 'onsite'
                            ? `บริการนอกสถานที่: ${tkt.address}`
                            : 'นำเครื่องเข้ารับบริการที่ร้าน'}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <select
                            value={tkt.status}
                            onChange={(e) =>
                              updateServiceTicketAsAdmin(
                                tkt.id,
                                e.target.value as ServiceTicketRecord['status'],
                                tkt.quotedPrice
                              )
                            }
                            aria-label={`อัปเดตสถานะใบแจ้งซ่อม ${tkt.id}`}
                            className="px-2.5 py-1.5 text-xs rounded border border-sky-500/25 bg-[#0B1224] text-white"
                          >
                            <option value="pending">รอประเมิน</option>
                            <option value="quoted">แจ้งราคาแล้ว</option>
                            <option value="in_progress">กำลังซ่อม/ติดตั้ง</option>
                            <option value="completed">ส่งมอบ + ดูแลหลังขาย</option>
                            <option value="cancelled">ปิดงาน (ไม่ซ่อม)</option>
                          </select>
                          <input
                            type="number"
                            min={0}
                            defaultValue={tkt.quotedPrice}
                            onBlur={(e) =>
                              updateServiceTicketAsAdmin(
                                tkt.id,
                                tkt.status,
                                Number(e.target.value) || 0
                              )
                            }
                            aria-label={`ราคาประเมินสำหรับ ${tkt.id}`}
                            className="w-28 px-2.5 py-1.5 text-xs font-mono rounded border border-sky-500/25 bg-[#0B1224] text-white"
                            placeholder="ราคาประเมิน"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'developers' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-[#0E1B3A] text-slate-100 border border-sky-400/35 rounded-xl p-5 space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-sky-300 text-sm font-semibold">
                    <UserCog className="w-4 h-4" />
                    <span>ผู้ดูแลระบบที่เข้าใช้งานอยู่</span>
                  </div>
                  <p className="text-white font-medium">{user?.email}</p>
                  <p className="text-slate-300 font-mono break-all">UID: {user?.uid}</p>
                </div>

                <form
                  onSubmit={handleAddAdmin}
                  className="bg-[#060B19] border border-sky-500/20 rounded-xl p-5 space-y-3"
                >
                  <h3 className="text-sm font-bold text-white">
                    เพิ่มสิทธิ์แอดมินหรือผู้พัฒนา
                  </h3>
                  <input
                    type="text"
                    required
                    value={newAdminUid}
                    onChange={(e) => setNewAdminUid(e.target.value)}
                    placeholder="UID ของผู้ใช้ (คัดลอกได้จากหน้าโปรไฟล์)"
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-sky-500/25 bg-[#0B1224] text-white placeholder:text-slate-500 min-h-[40px]"
                  />
                  <input
                    type="email"
                    required
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="อีเมลบัญชี Google"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-sky-500/25 bg-[#0B1224] text-white placeholder:text-slate-500 min-h-[40px]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={newAdminRole}
                      onChange={(e) => setNewAdminRole(e.target.value as 'admin' | 'developer')}
                      className="px-3 py-2 text-xs rounded-lg border border-sky-500/25 bg-[#0B1224] text-white min-h-[40px]"
                    >
                      <option value="developer">ผู้พัฒนา (Developer)</option>
                      <option value="admin">แอดมิน (Admin)</option>
                    </select>
                    <input
                      type="text"
                      value={newAdminLabel}
                      onChange={(e) => setNewAdminLabel(e.target.value)}
                      placeholder="ชื่อเรียก / ตำแหน่ง"
                      className="px-3 py-2 text-xs rounded-lg border border-sky-500/25 bg-[#0B1224] text-white placeholder:text-slate-500 min-h-[40px]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busyId === 'add-admin'}
                    className="w-full px-4 py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer min-h-[40px]"
                  >
                    บันทึกสิทธิ์ทีมงาน
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7">
                <h3 className="text-base font-bold text-white mb-3">
                  รายชื่อแอดมินและผู้พัฒนาที่ได้รับอนุญาต
                </h3>
                <div className="border border-sky-500/20 bg-[#060B19] rounded-xl divide-y divide-sky-500/15">
                  <div className="p-4 flex items-center justify-between gap-4 bg-[#0E1730]">
                    <div>
                      <p className="text-sm font-bold text-white">thanattadaainang57@gmail.com</p>
                      <p className="text-xs text-sky-400">ผู้พัฒนา / แอดมินหลัก (Bootstrapped)</p>
                    </div>
                  </div>
                  {adminsList.map((adm) => (
                    <div key={adm.uid} className="p-4 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">
                          {adm.label} ({adm.role})
                        </p>
                        <p className="text-xs font-mono text-slate-400 truncate">{adm.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAdminMember(adm.uid)}
                        className="px-3 py-1.5 text-xs font-medium text-rose-300 bg-rose-950/60 hover:bg-rose-950 border border-rose-500/35 rounded-md cursor-pointer shrink-0"
                      >
                        ถอนสิทธิ์
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
