import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  HardDrive,
  Laptop,
  MapPin,
  Monitor,
  MonitorCheck,
  MonitorDown,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
  Store,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  INITIAL_TARTECH_PRODUCTS,
  PRODUCT_CATEGORY_LABELS,
  ProductCategory,
  StoreProduct,
  purchaseProductWithWallet,
  resolveProductImage,
  seedInitialProductsAsAdmin,
} from '../lib/tartechDb';
import { ResilientImage } from './ResilientImage';

interface ProductsSectionProps {
  onOpenAuth: () => void;
  onGoToTopup: () => void;
}

type CategoryFilter = 'all' | ProductCategory;

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'ready_pc', label: 'คอมประกอบพร้อมส่ง' },
  { id: 'custom_pc', label: 'คอมประกอบสั่งจัดสเปก' },
  { id: 'laptop', label: 'โน้ตบุ๊ค' },
  { id: 'hardware', label: 'ชิ้นส่วนหลัก PC' },
  { id: 'upgrade', label: 'ชุดอัปเกรด' },
  { id: 'repair_part', label: 'อะไหล่ซ่อม' },
  { id: 'software', label: 'Windows & ซอฟต์แวร์' },
];

const CATEGORY_SORT_ORDER: Record<ProductCategory, number> = {
  ready_pc: 0,
  custom_pc: 1,
  laptop: 2,
  upgrade: 3,
  hardware: 4,
  repair_part: 5,
  software: 6,
};

const CATEGORY_ICONS: Record<ProductCategory, typeof Cpu> = {
  ready_pc: MonitorCheck,
  custom_pc: Monitor,
  laptop: Laptop,
  repair_part: Wrench,
  upgrade: Cpu,
  hardware: HardDrive,
  software: MonitorDown,
};

export function ProductsSection({ onOpenAuth, onGoToTopup }: ProductsSectionProps) {
  const { user, isAdmin, wallet, products, productsLoading } = useAuth();
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [checkoutProduct, setCheckoutProduct] = useState<StoreProduct | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [deliveryMethod, setDeliveryMethod] = useState<'pickup' | 'delivery'>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  const activeProducts = products.filter((p) => p.active);
  const needsCatalogSync =
    isAdmin &&
    !productsLoading &&
    activeProducts.length > 0 &&
    (!INITIAL_TARTECH_PRODUCTS.every((seed) => products.some((p) => p.id === seed.id)) ||
      products.some((p) => !p.imageUrl && p.category !== 'software'));

  const filteredProducts = activeProducts
    .filter((item) => {
      const matchesCategory = category === 'all' || item.category === category;
      const q = searchTerm.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.specs.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    })
    .sort((a, b) => {
      const catDiff = (CATEGORY_SORT_ORDER[a.category] ?? 9) - (CATEGORY_SORT_ORDER[b.category] ?? 9);
      if (catDiff !== 0) return catDiff;
      return b.price - a.price;
    });

  useEffect(() => {
    if (!checkoutProduct) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCheckoutProduct(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [checkoutProduct]);

  const openCheckout = (product: StoreProduct) => {
    setCheckoutProduct(product);
    setQuantity(1);
    setDeliveryMethod(
      product.category === 'ready_pc' ||
        product.category === 'custom_pc' ||
        product.category === 'laptop' ||
        product.category === 'hardware' ||
        product.category === 'upgrade'
        ? 'delivery'
        : 'pickup'
    );
    setPurchaseError(null);
    setConfirmedOrderId(null);
  };

  const handleConfirmPurchase = async () => {
    if (!checkoutProduct) return;
    if (!user) {
      setCheckoutProduct(null);
      onOpenAuth();
      return;
    }

    if (deliveryMethod === 'delivery' && deliveryAddress.trim().length < 10) {
      setPurchaseError('กรุณากรอกที่อยู่สำหรับจัดส่งหรือบริการนอกสถานที่อย่างน้อย 10 ตัวอักษร');
      return;
    }

    const balance = wallet?.balance ?? 0;
    const total = checkoutProduct.price * quantity;
    if (balance < total) {
      setPurchaseError('ยอดเงินในกระเป๋าไม่เพียงพอ กรุณาเติมเงินก่อนสั่งซื้อ');
      return;
    }

    setSubmitting(true);
    setPurchaseError(null);
    try {
      const orderId = await purchaseProductWithWallet({
        product: checkoutProduct,
        quantity,
        currentBalance: balance,
        note: orderNote,
        deliveryMethod,
        address: deliveryAddress,
      });
      setConfirmedOrderId(orderId);
    } catch (err) {
      setPurchaseError(err instanceof Error ? err.message : 'ไม่สามารถทำรายการสั่งซื้อได้');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSeedProducts = async () => {
    setSeeding(true);
    try {
      await seedInitialProductsAsAdmin(products.map((p) => p.id));
    } finally {
      setSeeding(false);
    }
  };

  return (
    <section id="products" className="py-16 lg:py-24 border-t border-sky-500/15 bg-[#050A18]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-sky-400">
              คอมพร้อมส่ง · คอมประกอบ · โน้ตบุ๊ค · อะไหล่แท้
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
              จำหน่ายคอมพร้อมส่ง คอมประกอบ โน้ตบุ๊ค และอุปกรณ์ไอที
            </h2>
            <p className="mt-3 text-base text-slate-300 leading-relaxed">
              เลือกชมคอมแบบพร้อมส่ง คอมประกอบตามงบ โน้ตบุ๊คทำงานและเกมมิ่ง พร้อมอะไหล่และชุดอัปเกรด ชำระผ่านยอดเงินสมาชิกได้ทันที
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ค้นหา คอมพร้อมส่ง, โน้ตบุ๊ค, SSD..."
              aria-label="ค้นหารายการสินค้า"
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-sky-500/25 focus:border-sky-400 bg-[#0B1224] text-white placeholder:text-slate-400 min-h-[44px]"
            />
          </div>
        </div>

        {/* Category Filter Segmented Control + Admin Quick Sync */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div
            className="inline-flex flex-wrap gap-1.5 p-1 bg-[#0B1224] rounded-lg border border-sky-500/20"
            role="group"
            aria-label="หมวดหมู่สินค้า"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-300 hover:text-white hover:bg-sky-500/10'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {needsCatalogSync && (
            <button
              type="button"
              onClick={handleSeedProducts}
              disabled={seeding}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-sky-200 bg-[#102046] hover:bg-[#162B5C] border border-sky-400/40 rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[42px]"
            >
              <RefreshCw className={`w-4 h-4 text-sky-400 ${seeding ? 'animate-spin' : ''}`} />
              <span>
                {seeding
                  ? 'กำลังสร้างสินค้า & อะไหล่...'
                  : `สร้างสินค้าพร้อมส่ง & อะไหล่ครบชุด (${INITIAL_TARTECH_PRODUCTS.length} รายการ)`}
              </span>
            </button>
          )}
        </div>

        {/* Product Grid */}
        {productsLoading ? (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-[#0B1224] border border-sky-500/20 rounded-xl overflow-hidden h-[420px] animate-pulse"
              />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="mt-8 bg-[#0B1224] border border-sky-500/20 rounded-xl p-8 sm:p-10 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#102046] border border-sky-500/30 flex items-center justify-center text-sky-400 mx-auto">
              <Package className="w-6 h-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-white">
              {activeProducts.length === 0
                ? 'ยังไม่มีสินค้าในระบบฐานข้อมูล'
                : 'ไม่พบสินค้าที่ตรงกับคำค้นหา'}
            </h3>
            <p className="mt-2 text-sm text-slate-300 max-w-md mx-auto">
              {activeProducts.length === 0
                ? `แอดมินหรือผู้พัฒนาสามารถกดสร้างสินค้าคอมประกอบพร้อมส่ง โน้ตบุ๊ค และอะไหล่ครบชุด ${INITIAL_TARTECH_PRODUCTS.length} รายการได้ทันที`
                : 'ลองเปลี่ยนหมวดหมู่หรือล้างคำค้นหาเพื่อดูรายการสินค้าทั้งหมด'}
            </p>
            {activeProducts.length === 0 && isAdmin && (
              <button
                type="button"
                onClick={handleSeedProducts}
                disabled={seeding}
                className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg transition-colors cursor-pointer min-h-[44px]"
              >
                {seeding
                  ? 'กำลังสร้างสินค้า...'
                  : `สร้างสินค้า & อะไหล่ครบชุด ${INITIAL_TARTECH_PRODUCTS.length} รายการ`}
              </button>
            )}
            {activeProducts.length === 0 && !isAdmin && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="mt-5 px-5 py-2.5 text-sm font-semibold text-sky-300 bg-[#102046] border border-sky-500/35 hover:bg-[#162B5C] rounded-lg transition-colors cursor-pointer min-h-[44px]"
              >
                สำหรับแอดมิน: เข้าสู่ระบบเพื่อเพิ่มสินค้า
              </button>
            )}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const Icon = CATEGORY_ICONS[product.category] ?? Package;
              const outOfStock = product.stock <= 0;
              const imgSrc = resolveProductImage(product);

              return (
                <article
                  key={product.id}
                  className="bg-[#0B1224] border border-sky-500/20 rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5 hover:border-sky-400/45"
                >
                  <div>
                    {/* 4:3 Product Studio Image / Software Visual */}
                    <div className="aspect-[4/3] w-full bg-[#060B19] border-b border-sky-500/15 overflow-hidden">
                      {imgSrc ? (
                        <ResilientImage
                          src={imgSrc}
                          alt={product.name}
                          fallbackTitle={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-[#0E1B3A] via-[#091229] to-[#060B19]">
                          <div className="w-14 h-14 rounded-xl bg-[#102046] border border-sky-500/35 flex items-center justify-center text-sky-400">
                            <Icon className="w-7 h-7" />
                          </div>
                          <p className="mt-3 text-sm font-semibold text-white">
                            {PRODUCT_CATEGORY_LABELS[product.category]}
                          </p>
                          <p className="mt-1 text-xs font-mono text-sky-300/80 text-center">
                            {product.specs || 'ติดตั้งพร้อมใช้งานครบชุด'}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-sky-400">
                          {PRODUCT_CATEGORY_LABELS[product.category]}
                        </span>
                        <span className="font-mono text-slate-400 tabular-nums">
                          {outOfStock ? 'หมดชั่วคราว' : `คงเหลือ ${product.stock} ชิ้น`}
                        </span>
                      </div>
                      <h3 className="mt-2 text-lg font-bold text-white leading-snug">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">{product.warranty}</p>
                      <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                        {product.description}
                      </p>
                      {product.specs && (
                        <p className="mt-3 text-xs font-mono text-sky-300/85">{product.specs}</p>
                      )}
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-4 border-t border-sky-500/15 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-400">ราคา</p>
                      <p className="font-display text-2xl font-bold text-white tabular-nums">
                        ฿{product.price.toLocaleString('th-TH')}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => openCheckout(product)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-800 disabled:text-slate-500 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[44px]"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{outOfStock ? 'หมดชั่วคราว' : 'สั่งซื้อ'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Wallet Checkout Modal */}
      {checkoutProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
          onClick={() => setCheckoutProduct(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
        >
          <div
            className="bg-[#0B1224] border border-sky-500/30 text-slate-100 rounded-xl max-w-md w-full p-6 sm:p-7 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                {resolveProductImage(checkoutProduct) && (
                  <div className="w-16 aspect-[4/3] rounded-lg overflow-hidden border border-sky-500/25 shrink-0 bg-[#060B19]">
                    <ResilientImage
                      src={resolveProductImage(checkoutProduct)}
                      alt={checkoutProduct.name}
                      fallbackTitle={checkoutProduct.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-medium text-sky-400">ชำระผ่านยอดเงินสมาชิก</p>
                  <h3 id="checkout-modal-title" className="mt-1 text-base sm:text-lg font-bold text-white leading-snug">
                    {checkoutProduct.name}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutProduct(null)}
                className="w-10 h-10 rounded-lg border border-sky-500/25 flex items-center justify-center text-slate-300 hover:text-white hover:bg-sky-500/15 cursor-pointer shrink-0"
                aria-label="ปิดหน้าต่าง"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {confirmedOrderId ? (
              <div className="mt-5 py-2" role="status">
                <div className="w-11 h-11 rounded-xl bg-sky-500/15 border border-sky-400/40 flex items-center justify-center text-sky-300">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="mt-3 text-lg font-bold text-white">สั่งซื้อสินค้าสำเร็จ</h4>
                <p className="mt-1.5 text-sm text-slate-300">
                  หักยอดเงินจำนวน{' '}
                  <span className="font-mono font-semibold text-white tabular-nums">
                    ฿{(checkoutProduct.price * quantity).toLocaleString('th-TH')}
                  </span>{' '}
                  เรียบร้อยแล้ว ทีมช่างจะเตรียมสินค้าและติดต่อแจ้งนัดรับ/ติดตั้ง
                </p>
                <div className="mt-4 bg-[#060B19] border border-sky-500/20 rounded-lg p-3.5 text-xs space-y-2">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">รหัสคำสั่งซื้อ</span>
                    <span className="font-mono font-semibold text-sky-300">{confirmedOrderId}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">การรับสินค้า</span>
                    <span className="text-white font-medium">
                      {deliveryMethod === 'delivery'
                        ? 'จัดส่งตามที่อยู่ / นอกสถานที่'
                        : 'รับสินค้าที่หน้าร้าน'}
                    </span>
                  </div>
                  {deliveryMethod === 'delivery' && deliveryAddress.trim() && (
                    <div className="pt-2 border-t border-sky-500/15">
                      <span className="text-slate-400 block mb-0.5">ที่อยู่จัดส่ง / นอกสถานที่</span>
                      <span className="text-slate-200 leading-relaxed">{deliveryAddress}</span>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setCheckoutProduct(null)}
                  className="mt-5 w-full px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer min-h-[44px]"
                >
                  ตกลง
                </button>
              </div>
            ) : !user ? (
              <div className="mt-5 space-y-4">
                <p className="text-sm text-slate-300 leading-relaxed">
                  กรุณาเข้าสู่ระบบสมาชิกก่อนทำการสั่งซื้อ เพื่อใช้ยอดเงินในกระเป๋าและติดตามสถานะคำสั่งซื้อของคุณ
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutProduct(null);
                    onOpenAuth();
                  }}
                  className="w-full px-4 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer min-h-[44px]"
                >
                  เข้าสู่ระบบเพื่อสั่งซื้อ
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="bg-[#060B19] border border-sky-500/20 rounded-lg p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">ยอดเงินในกระเป๋าของคุณ</span>
                    <span className="font-mono font-semibold text-white tabular-nums">
                      ฿{(wallet?.balance ?? 0).toLocaleString('th-TH')}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-sky-500/15">
                    <span className="text-slate-400">จำนวน</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="w-8 h-8 rounded border border-sky-500/30 bg-[#0B1224] text-white font-bold cursor-pointer"
                      >
                        -
                      </button>
                      <span className="font-mono font-semibold w-6 text-center tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((q) => Math.min(checkoutProduct.stock, q + 1))
                        }
                        className="w-8 h-8 rounded border border-sky-500/30 bg-[#0B1224] text-white font-bold cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-sky-500/15 font-bold text-white">
                    <span>ยอดชำระรวม</span>
                    <span className="font-mono text-lg text-sky-400 tabular-nums">
                      ฿{(checkoutProduct.price * quantity).toLocaleString('th-TH')}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-300 mb-1.5">
                    รูปแบบการรับสินค้า / ติดตั้ง
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('delivery')}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors min-h-[42px] ${
                        deliveryMethod === 'delivery'
                          ? 'bg-[#102046] border-sky-400 text-white'
                          : 'bg-[#060B19] border-sky-500/20 text-slate-300'
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <span>จัดส่ง / นอกสถานที่</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('pickup')}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors min-h-[42px] ${
                        deliveryMethod === 'pickup'
                          ? 'bg-[#102046] border-sky-400 text-white'
                          : 'bg-[#060B19] border-sky-500/20 text-slate-300'
                      }`}
                    >
                      <Store className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <span>รับสินค้าที่หน้าร้าน</span>
                    </button>
                  </div>
                </div>

                {deliveryMethod === 'delivery' && (
                  <div>
                    <label
                      htmlFor="order-address"
                      className="block text-xs font-medium text-slate-300 mb-1"
                    >
                      ที่อยู่สำหรับจัดส่งสินค้า / บริการนอกสถานที่{' '}
                      <span className="text-rose-400">*</span>
                    </label>
                    <textarea
                      id="order-address"
                      rows={3}
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="บ้านเลขที่ หมู่ ซอย ถนน ตำบล/แขวง อำเภอ/เขต จังหวัด รหัสไปรษณีย์ และจุดสังเกต..."
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-sky-500/25 focus:border-sky-400 bg-[#060B19] text-white placeholder:text-slate-500"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="order-note"
                    className="block text-xs font-medium text-slate-300 mb-1"
                  >
                    หมายเหตุเพิ่มเติม (เช่น ช่วงเวลาที่สะดวก / ให้ช่างติดตั้งให้)
                  </label>
                  <input
                    id="order-note"
                    type="text"
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                    placeholder="ระบุรายละเอียดเพิ่มเติม..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-sky-500/25 focus:border-sky-400 bg-[#060B19] text-white placeholder:text-slate-500 min-h-[44px]"
                  />
                </div>

                {purchaseError && (
                  <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-200 space-y-2">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                      <span>{purchaseError}</span>
                    </div>
                    {(wallet?.balance ?? 0) < checkoutProduct.price * quantity && (
                      <button
                        type="button"
                        onClick={() => {
                          setCheckoutProduct(null);
                          onGoToTopup();
                        }}
                        className="text-xs font-semibold text-sky-300 underline cursor-pointer"
                      >
                        ไปหน้าเติมเงินเข้ากระเป๋า
                      </button>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmPurchase}
                  className="w-full px-4 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg transition-colors cursor-pointer min-h-[44px]"
                >
                  {submitting ? 'กำลังดำเนินการ...' : 'ยืนยันชำระด้วยยอดเงินในกระเป๋า'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
