import {
  deleteDoc,
  doc,
  getDoc,
  increment,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { ServiceId } from '../data/tartechData';
import { OperationType, auth, db, handleFirestoreError } from './firebase';

export type ProductCategory =
  | 'ready_pc'
  | 'custom_pc'
  | 'laptop'
  | 'repair_part'
  | 'upgrade'
  | 'hardware'
  | 'software';

export interface StoreProduct {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  stock: number;
  warranty: string;
  description: string;
  specs: string;
  imageUrl: string;
  active: boolean;
}

export interface WalletRecord {
  userId: string;
  balance: number;
  lastOrderId: string;
}

export interface TopupRequestRecord {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  channel: 'PromptPay' | 'BankTransfer';
  slipRef: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy: string;
  createdAtMs: number;
}

export interface OrderRecord {
  id: string;
  userId: string;
  userName: string;
  productId: string;
  productName: string;
  quantity: number;
  totalAmount: number;
  note: string;
  deliveryMethod: 'pickup' | 'delivery';
  address: string;
  status: 'paid' | 'preparing' | 'completed';
  createdAtMs: number;
}

export interface ServiceTicketRecord {
  id: string;
  userId: string;
  customerName: string;
  contactInfo: string;
  serviceType: ServiceId;
  deviceModel: string;
  symptom: string;
  serviceLocation: 'shop' | 'onsite';
  address: string;
  status: 'pending' | 'quoted' | 'in_progress' | 'completed' | 'cancelled';
  quotedPrice: number;
  createdAtMs: number;
}

export interface AdminRecord {
  uid: string;
  email: string;
  role: 'admin' | 'developer';
  label: string;
}

export const PRODUCT_CATEGORY_LABELS: Record<ProductCategory, string> = {
  ready_pc: 'คอมประกอบพร้อมส่ง',
  custom_pc: 'คอมประกอบสั่งจัดสเปก',
  laptop: 'โน้ตบุ๊ค',
  upgrade: 'ชุดอัปเกรด',
  repair_part: 'อะไหล่ซ่อมครบวงจร',
  hardware: 'ชิ้นส่วนหลัก PC / ไอที',
  software: 'Windows และซอฟต์แวร์',
};

export const STOREFRONT_GALLERY = [
  {
    id: 'exterior',
    title: 'หน้าร้าน TAR TECH โซนแสดงคอมพร้อมส่งและโน้ตบุ๊ก',
    caption: 'เลือกชมเครื่องจริง ทดลองสเปก และรับสินค้าหน้าร้านได้ทุกวัน',
    src: '/src/assets/images/storefront_tartech_shop_1797216987191.jpg',
    alt: 'ภาพหน้าร้าน TAR TECH แสดงตู้โชว์คอมประกอบและโน้ตบุ๊กในโทนแสงสีน้ำเงิน',
  },
  {
    id: 'workbench',
    title: 'เคาน์เตอร์รับซ่อมและจุดทดสอบเครื่องก่อนส่งมอบ',
    caption: 'ช่างตรวจสอบและทดสอบเสถียรภาพจริงทุกเครื่องก่อนถึงมือลูกค้า',
    src: '/src/assets/images/storefront_workbench_display_1797216987567.jpg',
    alt: 'ภาพภายในร้าน TAR TECH แสดงเคาน์เตอร์บริการและชั้นวางคอมแบบพร้อมส่ง',
  },
];

export const PRODUCT_IMAGE_PRESETS: { id: string; label: string; url: string }[] = [
  {
    id: 'pc_ready',
    label: 'คอมพร้อมส่งครบชุด',
    url: '/src/assets/images/pc_ready_to_ship_1797216987348.jpg',
  },
  {
    id: 'pc_gaming',
    label: 'คอมประกอบเกมมิ่ง',
    url: '/src/assets/images/pc_gaming_build_1797216633045.jpg',
  },
  {
    id: 'pc_office',
    label: 'คอมประกอบทำงาน',
    url: '/src/assets/images/pc_workstation_build_1797216632825.jpg',
  },
  {
    id: 'laptop_gaming',
    label: 'โน้ตบุ๊กเกมมิ่ง',
    url: '/src/assets/images/laptop_gaming_pro_1797216988276.jpg',
  },
  {
    id: 'laptop_office',
    label: 'โน้ตบุ๊กทำงาน',
    url: '/src/assets/images/laptop_office_slim_1797216988629.jpg',
  },
  {
    id: 'cpu',
    label: 'ซีพียู CPU',
    url: '/src/assets/images/cpu_processor_product_1797217363024.jpg',
  },
  {
    id: 'gpu',
    label: 'การ์ดจอ GPU',
    url: '/src/assets/images/gpu_graphics_card_1797217364664.jpg',
  },
  {
    id: 'motherboard',
    label: 'เมนบอร์ด',
    url: '/src/assets/images/motherboard_product_1797217363891.jpg',
  },
  {
    id: 'case_cooler',
    label: 'เคส / ชุดระบายความร้อน',
    url: '/src/assets/images/pc_case_cooler_1797217363875.jpg',
  },
  {
    id: 'ssd',
    label: 'SSD NVMe',
    url: '/src/assets/images/ssd_nvme_product_1797216633181.jpg',
  },
  {
    id: 'ram',
    label: 'RAM DDR4',
    url: '/src/assets/images/ram_ddr4_product_1797216633695.jpg',
  },
  {
    id: 'psu',
    label: 'Power Supply',
    url: '/src/assets/images/psu_hardware_product_1797216633869.jpg',
  },
  {
    id: 'laptop_screen',
    label: 'จอโน้ตบุ๊ก',
    url: '/src/assets/images/laptop_screen_part_1797217365205.jpg',
  },
  {
    id: 'laptop_keyboard',
    label: 'คีย์บอร์ด / สายชาร์จ',
    url: '/src/assets/images/laptop_keyboard_charger_1797217364473.jpg',
  },
  {
    id: 'repair_kit',
    label: 'แบตเตอรี่ / ชุดซิลิโคน',
    url: '/src/assets/images/laptop_repair_kit_1797216634647.jpg',
  },
];

const DEFAULT_PRODUCT_IMAGE_BY_ID: Record<string, string> = {
  'pc-ready-set-i5': '/src/assets/images/pc_ready_to_ship_1797216987348.jpg',
  'pc-ready-gaming-rtx4060': '/src/assets/images/pc_gaming_build_1797216633045.jpg',
  'pc-ready-creator-i7': '/src/assets/images/pc_workstation_build_1797216632825.jpg',
  'pc-gaming-rtx4060': '/src/assets/images/pc_gaming_build_1797216633045.jpg',
  'pc-office-pro': '/src/assets/images/pc_workstation_build_1797216632825.jpg',
  'laptop-gaming-rtx4050': '/src/assets/images/laptop_gaming_pro_1797216988276.jpg',
  'laptop-office-slim': '/src/assets/images/laptop_office_slim_1797216988629.jpg',
  'cpu-core-i5-12400f': '/src/assets/images/cpu_processor_product_1797217363024.jpg',
  'gpu-rtx4060-8gb': '/src/assets/images/gpu_graphics_card_1797217364664.jpg',
  'mb-b760m-ddr4': '/src/assets/images/motherboard_product_1797217363891.jpg',
  'psu-650w-80plus': '/src/assets/images/psu_hardware_product_1797216633869.jpg',
  'case-airflow-fans': '/src/assets/images/pc_case_cooler_1797217363875.jpg',
  'ssd-nvme-1tb-gen4': '/src/assets/images/ssd_nvme_product_1797216633181.jpg',
  'ram-ddr4-16gb-3200': '/src/assets/images/ram_ddr4_product_1797216633695.jpg',
  'cooler-tower-argb': '/src/assets/images/pc_case_cooler_1797217363875.jpg',
  'laptop-screen-fhd': '/src/assets/images/laptop_screen_part_1797217365205.jpg',
  'laptop-keyboard-oem': '/src/assets/images/laptop_keyboard_charger_1797217364473.jpg',
  'laptop-battery-oem': '/src/assets/images/laptop_repair_kit_1797216634647.jpg',
  'laptop-charger-adapter': '/src/assets/images/laptop_keyboard_charger_1797217364473.jpg',
  'cooling-service-kit': '/src/assets/images/laptop_repair_kit_1797216634647.jpg',
};

const DEFAULT_PRODUCT_IMAGE_BY_CATEGORY: Record<ProductCategory, string> = {
  ready_pc: '/src/assets/images/pc_ready_to_ship_1797216987348.jpg',
  custom_pc: '/src/assets/images/pc_gaming_build_1797216633045.jpg',
  laptop: '/src/assets/images/laptop_gaming_pro_1797216988276.jpg',
  upgrade: '/src/assets/images/ssd_nvme_product_1797216633181.jpg',
  hardware: '/src/assets/images/gpu_graphics_card_1797217364664.jpg',
  repair_part: '/src/assets/images/laptop_screen_part_1797217365205.jpg',
  software: '',
};

export function resolveProductImage(product: Pick<StoreProduct, 'id' | 'category' | 'imageUrl'>): string {
  const explicit = product.imageUrl?.trim();
  if (explicit) return explicit;
  if (DEFAULT_PRODUCT_IMAGE_BY_ID[product.id]) {
    return DEFAULT_PRODUCT_IMAGE_BY_ID[product.id];
  }
  return DEFAULT_PRODUCT_IMAGE_BY_CATEGORY[product.category] ?? '';
}

export const INITIAL_TARTECH_PRODUCTS: StoreProduct[] = [
  {
    id: 'pc-ready-set-i5',
    name: 'คอมประกอบพร้อมส่ง ครบชุดพร้อมจอ 24" IPS (Core i5 / SSD 512GB)',
    category: 'ready_pc',
    price: 14900,
    stock: 6,
    warranty: 'รับประกัน 3 ปี · พร้อมส่งทันที',
    description: 'ประกอบและเทสผ่าน 100% ครบชุดพร้อมจอ 24 นิ้ว เมาส์ คีย์บอร์ด และลง Windows พร้อมเสียบปลั๊กใช้งานได้ทันที',
    specs: 'พร้อมส่ง · Core i5 · RAM 16GB · SSD 512GB + จอ 24"',
    imageUrl: '/src/assets/images/pc_ready_to_ship_1797216987348.jpg',
    active: true,
  },
  {
    id: 'pc-ready-gaming-rtx4060',
    name: 'คอมประกอบพร้อมส่ง Gaming Box (Ryzen 5 / RTX 4060 8GB)',
    category: 'ready_pc',
    price: 24900,
    stock: 4,
    warranty: 'รับประกันศูนย์ 3 ปี · ส่งด่วนทันที',
    description: 'เครื่องประกอบพร้อมส่งสำหรับสายเกมและสตรีม เคสกระจกใสจัดสายสวย ทดสอบอุณหภูมิและเฟรมเรตจริงก่อนจัดส่ง',
    specs: 'พร้อมส่ง · Ryzen 5 5600 · RTX 4060 · RAM 16GB · SSD 1TB',
    imageUrl: '/src/assets/images/pc_gaming_build_1797216633045.jpg',
    active: true,
  },
  {
    id: 'pc-ready-creator-i7',
    name: 'คอมประกอบพร้อมส่ง ตัดต่อ & 3D Pro (Core i7 / RTX 4070 / 32GB)',
    category: 'ready_pc',
    price: 38900,
    stock: 3,
    warranty: 'รับประกันศูนย์ 3 ปี · พร้อมส่งทันที',
    description: 'เวิร์กสเตชันประกอบสำเร็จพร้อมส่ง รองรับงานตัดต่อ 4K เรนเดอร์ 3D และรันงานหนักต่อเนื่องด้วยชุดระบายความร้อนเต็มระบบ',
    specs: 'พร้อมส่ง · Core i7 · RTX 4070 12GB · RAM 32GB · NVMe 1TB',
    imageUrl: '/src/assets/images/pc_workstation_build_1797216632825.jpg',
    active: true,
  },
  {
    id: 'pc-gaming-rtx4060',
    name: 'คอมประกอบ Gaming & ตัดต่อ (RTX 4060 / Ryzen 5)',
    category: 'custom_pc',
    price: 25900,
    stock: 5,
    warranty: 'รับประกันศูนย์ 3 ปี (ประกอบฟรี)',
    description: 'เซ็ตคอมประกอบสั่งปรับสเปกได้สำหรับเล่นเกม AAA และตัดต่อวิดีโอ จัดสายเนี๊ยบ พร้อมลงโปรแกรมพื้นฐาน',
    specs: 'Ryzen 5 · RTX 4060 8GB · RAM 16GB · SSD 1TB',
    imageUrl: '/src/assets/images/pc_gaming_build_1797216633045.jpg',
    active: true,
  },
  {
    id: 'pc-office-pro',
    name: 'คอมประกอบทำงาน / ออฟฟิศ (Core i5 / SSD 512GB)',
    category: 'custom_pc',
    price: 13900,
    stock: 7,
    warranty: 'รับประกันศูนย์ 3 ปี (ลง Windows ฟรี)',
    description: 'คอมประกอบเน้นความเร็ว คุ้มค่า เหมาะสำหรับงานเอกสาร บัญชี เรียนออนไลน์ และงานออฟฟิศ เสียงเงียบ ประหยัดไฟ',
    specs: 'Intel Core i5 · RAM 16GB · NVMe 512GB',
    imageUrl: '/src/assets/images/pc_workstation_build_1797216632825.jpg',
    active: true,
  },
  {
    id: 'laptop-gaming-rtx4050',
    name: 'โน้ตบุ๊กเกมมิ่ง & กราฟิก 15.6" 144Hz (Core i5 / RTX 4050)',
    category: 'laptop',
    price: 27900,
    stock: 4,
    warranty: 'รับประกันศูนย์ 2 ปี · เช็กพร้อมใช้',
    description: 'โน้ตบุ๊กสเปกแรงสำหรับเล่นเกม ตัดต่อ และงานออกแบบ 3D ตรวจเช็กหน้าจอ พอร์ตเชื่อมต่อ และลงไดรเวอร์ครบก่อนส่ง',
    specs: '15.6" 144Hz · RTX 4050 · RAM 16GB · SSD 512GB',
    imageUrl: '/src/assets/images/laptop_gaming_pro_1797216988276.jpg',
    active: true,
  },
  {
    id: 'laptop-office-slim',
    name: 'โน้ตบุ๊กทำงาน & เรียน 14" FHD น้ำหนักเบา (Ryzen 5 / 16GB)',
    category: 'laptop',
    price: 15900,
    stock: 5,
    warranty: 'รับประกันศูนย์ 2 ปี · ลงโปรแกรมฟรี',
    description: 'ตัวเครื่องบางเบาพกพาสะดวก แบตอึด จอถนอมสายตา พร้อมลง Windows และโปรแกรมทำงานพื้นฐานพร้อมใช้งานทันที',
    specs: '14" FHD IPS · Ryzen 5 · RAM 16GB · SSD 512GB',
    imageUrl: '/src/assets/images/laptop_office_slim_1797216988629.jpg',
    active: true,
  },
  {
    id: 'cpu-core-i5-12400f',
    name: 'ซีพียู Intel Core i5-12400F / Ryzen 5 5600 (6 Cores / 12 Threads)',
    category: 'hardware',
    price: 4290,
    stock: 10,
    warranty: 'รับประกันศูนย์ 3 ปี',
    description: 'ซีพียูยอดนิยมสำหรับเครื่องเล่นเกมและทำงาน ประมวลผลไว ประหยัดไฟ พร้อมบริการเปลี่ยนและทาซิลิโคนใหม่',
    specs: '6C / 12T · Boost 4.4GHz · Box + ซิงค์แท้',
    imageUrl: '/src/assets/images/cpu_processor_product_1797217363024.jpg',
    active: true,
  },
  {
    id: 'gpu-rtx4060-8gb',
    name: 'การ์ดจอ NVIDIA GeForce RTX 4060 8GB GDDR6 (พัดลมคู่)',
    category: 'hardware',
    price: 10900,
    stock: 6,
    warranty: 'รับประกันศูนย์ 3 ปี',
    description: 'การ์ดจอรองรับ DLSS 3 และงานเรนเดอร์ AI / วิดีโอ ระบายความร้อนเงียบ พร้อมตรวจเช็กกำลังไฟ PSU ให้ฟรี',
    specs: '8GB GDDR6 · Ray Tracing · DLSS 3 · Dual Fan',
    imageUrl: '/src/assets/images/gpu_graphics_card_1797217364664.jpg',
    active: true,
  },
  {
    id: 'mb-b760m-ddr4',
    name: 'เมนบอร์ด B760M / B550M รองรับ M.2 NVMe (พร้อมประกอบ)',
    category: 'hardware',
    price: 3290,
    stock: 9,
    warranty: 'รับประกันศูนย์ 3 ปี',
    description: 'เมนบอร์ดภาคจ่ายไฟแข็งแรง มีสล็อต M.2 NVMe ความเร็วสูง 2 ช่อง รองรับการอัปเกรดระยะยาว',
    specs: 'mATX · Dual M.2 · 4x RAM Slots · LAN/USB 3.2',
    imageUrl: '/src/assets/images/motherboard_product_1797217363891.jpg',
    active: true,
  },
  {
    id: 'psu-650w-80plus',
    name: 'Power Supply 650W 80+ Bronze',
    category: 'hardware',
    price: 1890,
    stock: 8,
    warranty: 'รับประกันศูนย์ 3 ปี',
    description: 'แหล่งจ่ายไฟเสถียร ป้องกันไฟกระชาก รองรับการ์ดจอเกมมิ่งและงานกราฟิก',
    specs: '650W · 80+ Bronze · OVP/SCP',
    imageUrl: '/src/assets/images/psu_hardware_product_1797216633869.jpg',
    active: true,
  },
  {
    id: 'case-airflow-fans',
    name: 'เคสคอมพิวเตอร์หน้ากากตะแกรง Airflow + กระจกใส',
    category: 'hardware',
    price: 1490,
    stock: 10,
    warranty: 'รับประกัน 1 ปี',
    description: 'เคสระบายอากาศดีเยี่ยม ถ่ายเทความร้อนได้รวดเร็ว พร้อมแผ่นกรองฝุ่นและพัดลมติดเคสครบชุด',
    specs: 'ATX / mATX · Tempered Glass · High Airflow',
    imageUrl: '/src/assets/images/pc_case_cooler_1797217363875.jpg',
    active: true,
  },
  {
    id: 'ssd-nvme-1tb-gen4',
    name: 'SSD NVMe M.2 1TB PCIe Gen4',
    category: 'upgrade',
    price: 2490,
    stock: 14,
    warranty: 'รับประกันศูนย์ 5 ปี',
    description: 'อัปเกรดความเร็วเปิดเครื่องและโอนไฟล์ 5,000 MB/s พร้อมบริการย้ายข้อมูลเดิมฟรีที่หน้าร้าน',
    specs: '1TB · M.2 2280 · Read 5,000 MB/s',
    imageUrl: '/src/assets/images/ssd_nvme_product_1797216633181.jpg',
    active: true,
  },
  {
    id: 'ram-ddr4-16gb-3200',
    name: 'RAM DDR4 16GB (3200MHz) สำหรับโน้ตบุ๊ก/PC',
    category: 'upgrade',
    price: 1290,
    stock: 20,
    warranty: 'รับประกัน Lifetime',
    description: 'เพิ่มหน่วยความจำให้เปิดหลายโปรแกรมพร้อมกันได้ลื่นไหล ไม่มีอาการค้าง',
    specs: '16GB · DDR4-3200 · CL22',
    imageUrl: '/src/assets/images/ram_ddr4_product_1797216633695.jpg',
    active: true,
  },
  {
    id: 'cooler-tower-argb',
    name: 'ชุดซิงค์ลมระบายความร้อน CPU Tower (ลดอุณหภูมิสูงสุด 15°C)',
    category: 'upgrade',
    price: 890,
    stock: 12,
    warranty: 'รับประกันศูนย์ 2 ปี',
    description: 'ชุดระบายความร้อนท่อทองแดง 4 เส้น พัดลมเงียบ ลดปัญหา CPU ร้อนจัดจนเฟรมตกหรือเครื่องดับ',
    specs: '4 Heatpipes · 120mm PWM Fan · Thermal Paste Included',
    imageUrl: '/src/assets/images/pc_case_cooler_1797217363875.jpg',
    active: true,
  },
  {
    id: 'laptop-screen-fhd',
    name: 'จอโน้ตบุ๊ก 14" / 15.6" Full HD IPS ตรงรุ่น (รวมค่าเปลี่ยน)',
    category: 'repair_part',
    price: 2690,
    stock: 8,
    warranty: 'รับประกัน 6 เดือน',
    description: 'แก้ปัญหาจอแตก จอเป็นเส้น จอมืด หรือสีเพี้ยน ใช้อะไหล่จอ IPS ภาพคมชัดสบายตา รวมค่าบริการเปลี่ยนให้เรียบร้อย',
    specs: '14" / 15.6" FHD IPS · 30/40 Pin · Anti-Glare',
    imageUrl: '/src/assets/images/laptop_screen_part_1797217365205.jpg',
    active: true,
  },
  {
    id: 'laptop-keyboard-oem',
    name: 'คีย์บอร์ดโน้ตบุ๊กตรงรุ่น (รวมเปลี่ยนแก้ปุ่มรวน/กดไม่ติด)',
    category: 'repair_part',
    price: 990,
    stock: 15,
    warranty: 'รับประกัน 6 เดือน',
    description: 'อะไหล่คีย์บอร์ดโน้ตบุ๊กไทย-อังกฤษตรงรุ่น แก้อาการปุ่มค้าง กดไม่ติด หรือโดนน้ำหกใส่ ทดสอบทุกปุ่มก่อนส่งคืน',
    specs: 'TH/EN Layout · OEM Grade · รวมติดตั้ง',
    imageUrl: '/src/assets/images/laptop_keyboard_charger_1797217364473.jpg',
    active: true,
  },
  {
    id: 'laptop-battery-oem',
    name: 'แบตเตอรี่โน้ตบุ๊กเกรด OEM ตรงรุ่น (รวมเปลี่ยน)',
    category: 'repair_part',
    price: 1590,
    stock: 12,
    warranty: 'รับประกันเปลี่ยนใหม่ 6 เดือน',
    description: 'แก้ปัญหาแบตบวม ชาร์จไม่เข้า หรือถอดสายชาร์จแล้วเครื่องดับ รองรับหลายรุ่นยอดนิยม',
    specs: 'Li-Ion OEM · ตรวจเช็กไฟก่อนส่งมอบ',
    imageUrl: '/src/assets/images/laptop_repair_kit_1797216634647.jpg',
    active: true,
  },
  {
    id: 'laptop-charger-adapter',
    name: 'อะแดปเตอร์ชาร์จโน้ตบุ๊ก 65W–150W + ชุดซิลิโคน & ถ่าน BIOS',
    category: 'repair_part',
    price: 890,
    stock: 18,
    warranty: 'รับประกันเปลี่ยนใหม่ 6 เดือน',
    description: 'สายชาร์จและอะแดปเตอร์จ่ายไฟตรงรุ่น จ่ายไฟนิ่งปลอดภัย พร้อมบริการตรวจเช็กพอร์ตชาร์จ ล้างเครื่อง และเปลี่ยนถ่าน BIOS',
    specs: '65W / 90W / 150W · Type-C / DC Jack · OVP Safe',
    imageUrl: '/src/assets/images/laptop_keyboard_charger_1797217364473.jpg',
    active: true,
  },
  {
    id: 'win11-pro-setup',
    name: 'แพ็กเกจลง Windows 11 Pro + ไดรเวอร์ครบชุด',
    category: 'software',
    price: 590,
    stock: 99,
    warranty: 'ดูแลหลังติดตั้ง 30 วัน',
    description: 'ติดตั้งระบบสะอาด อัปเดตไดรเวอร์การ์ดจอ/เสียง/Wi-Fi และโปรแกรมพื้นฐานพร้อมสำรองข้อมูล',
    specs: 'Windows 11 Pro · Drivers · Backup',
    imageUrl: '',
    active: true,
  },
];

export function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export async function ensureUserDocuments(): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const uid = user.uid;
  const displayName = (user.displayName || user.email?.split('@')[0] || 'สมาชิก TAR TECH').slice(
    0,
    80
  );
  const photoURL = (user.photoURL || '').slice(0, 500);
  const email = (user.email || '').slice(0, 160);

  const userRef = doc(db, 'users', uid);
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid,
        displayName,
        photoURL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
  }

  const privRef = doc(db, 'users', uid, 'private', 'info');
  try {
    const privSnap = await getDoc(privRef);
    if (!privSnap.exists()) {
      await setDoc(privRef, {
        uid,
        email,
        phone: '',
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/private/info`);
  }

  const walletRef = doc(db, 'wallets', uid);
  try {
    const walletSnap = await getDoc(walletRef);
    if (!walletSnap.exists()) {
      await setDoc(walletRef, {
        userId: uid,
        balance: 0,
        lastOrderId: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `wallets/${uid}`);
  }
}

export async function submitTopupRequest(params: {
  amount: number;
  channel: 'PromptPay' | 'BankTransfer';
  slipRef: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('กรุณาเข้าสู่ระบบก่อนทำรายการเติมเงิน');

  const id = makeSafeId('topup');
  const path = `topupRequests/${id}`;
  const userName = (user.displayName || user.email?.split('@')[0] || 'สมาชิก').slice(0, 80);

  try {
    await setDoc(doc(db, 'topupRequests', id), {
      id,
      userId: user.uid,
      userName,
      amount: Math.round(params.amount),
      channel: params.channel,
      slipRef: params.slipRef.trim().slice(0, 80),
      status: 'pending',
      reviewedBy: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function approveTopupRequest(request: TopupRequestRecord): Promise<void> {
  const admin = auth.currentUser;
  if (!admin) throw new Error('กรุณาเข้าสู่ระบบแอดมิน');

  const batch = writeBatch(db);
  const reqRef = doc(db, 'topupRequests', request.id);
  const walletRef = doc(db, 'wallets', request.userId);

  batch.update(reqRef, {
    status: 'approved',
    reviewedBy: admin.uid,
    updatedAt: serverTimestamp(),
  });

  batch.update(walletRef, {
    balance: increment(request.amount),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `topupRequests/${request.id}`);
  }
}

export async function rejectTopupRequest(requestId: string): Promise<void> {
  const admin = auth.currentUser;
  if (!admin) throw new Error('กรุณาเข้าสู่ระบบแอดมิน');

  try {
    await updateDoc(doc(db, 'topupRequests', requestId), {
      status: 'rejected',
      reviewedBy: admin.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `topupRequests/${requestId}`);
  }
}

export async function purchaseProductWithWallet(params: {
  product: StoreProduct;
  quantity: number;
  currentBalance: number;
  note: string;
  deliveryMethod: 'pickup' | 'delivery';
  address: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('กรุณาเข้าสู่ระบบก่อนสั่งซื้อสินค้า');

  const cleanAddress = params.address.trim().slice(0, 400);
  if (params.deliveryMethod === 'delivery' && cleanAddress.length < 10) {
    throw new Error('กรุณากรอกที่อยู่สำหรับจัดส่งหรือบริการนอกสถานที่อย่างน้อย 10 ตัวอักษร');
  }

  const totalAmount = params.product.price * params.quantity;
  if (params.currentBalance < totalAmount) {
    throw new Error('ยอดเงินในกระเป๋าไม่เพียงพอ กรุณาเติมเงินก่อนสั่งซื้อ');
  }

  const orderId = makeSafeId('ord');
  const userName = (user.displayName || user.email?.split('@')[0] || 'สมาชิก').slice(0, 80);
  const newBalance = params.currentBalance - totalAmount;

  const batch = writeBatch(db);
  const orderRef = doc(db, 'orders', orderId);
  const walletRef = doc(db, 'wallets', user.uid);

  batch.set(orderRef, {
    id: orderId,
    userId: user.uid,
    userName,
    productId: params.product.id,
    productName: params.product.name.slice(0, 120),
    quantity: params.quantity,
    totalAmount,
    note: params.note.trim().slice(0, 300),
    deliveryMethod: params.deliveryMethod,
    address: params.deliveryMethod === 'delivery' ? cleanAddress : '',
    status: 'paid',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.update(walletRef, {
    balance: newBalance,
    lastOrderId: orderId,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return orderId;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
  }
}

export async function updateOrderStatus(
  orderId: string,
  status: 'paid' | 'preparing' | 'completed'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function saveProductAsAdmin(product: Omit<StoreProduct, 'id'>, existingId?: string): Promise<string> {
  const id = existingId || makeSafeId('prod');
  const ref = doc(db, 'products', id);
  try {
    if (existingId) {
      await updateDoc(ref, {
        name: product.name.trim().slice(0, 120),
        category: product.category,
        price: Number(product.price),
        stock: Number(product.stock),
        warranty: product.warranty.trim().slice(0, 60),
        description: product.description.trim().slice(0, 500),
        specs: product.specs.trim().slice(0, 200),
        imageUrl: product.imageUrl.trim().slice(0, 500),
        active: product.active,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id,
        name: product.name.trim().slice(0, 120),
        category: product.category,
        price: Number(product.price),
        stock: Number(product.stock),
        warranty: product.warranty.trim().slice(0, 60),
        description: product.description.trim().slice(0, 500),
        specs: product.specs.trim().slice(0, 200),
        imageUrl: product.imageUrl.trim().slice(0, 500),
        active: product.active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `products/${id}`);
  }
}

export async function deleteProductAsAdmin(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
  }
}

export async function seedInitialProductsAsAdmin(existingIds: string[] = []): Promise<void> {
  const existingSet = new Set(existingIds);
  const chunkSize = 10;
  try {
    for (let i = 0; i < INITIAL_TARTECH_PRODUCTS.length; i += chunkSize) {
      const chunk = INITIAL_TARTECH_PRODUCTS.slice(i, i + chunkSize);
      const batch = writeBatch(db);
      for (const item of chunk) {
        const ref = doc(db, 'products', item.id);
        if (existingSet.has(item.id)) {
          batch.update(ref, {
            name: item.name,
            category: item.category,
            price: item.price,
            stock: item.stock,
            warranty: item.warranty,
            description: item.description,
            specs: item.specs,
            imageUrl: item.imageUrl,
            active: item.active,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(ref, {
            ...item,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'products');
  }
}

export async function createServiceTicket(params: {
  customerName: string;
  contactInfo: string;
  serviceType: ServiceId;
  deviceModel: string;
  symptom: string;
  serviceLocation: 'shop' | 'onsite';
  address: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('กรุณาเข้าสู่ระบบเพื่อบันทึกใบแจ้งซ่อมและติดตามสถานะ');

  const cleanAddress = params.address.trim().slice(0, 400);
  if (params.serviceLocation === 'onsite' && cleanAddress.length < 10) {
    throw new Error('กรุณากรอกที่อยู่สำหรับบริการนอกสถานที่อย่างน้อย 10 ตัวอักษร');
  }

  const id = makeSafeId('tkt');
  try {
    await setDoc(doc(db, 'serviceTickets', id), {
      id,
      userId: user.uid,
      customerName: params.customerName.trim().slice(0, 80),
      contactInfo: params.contactInfo.trim().slice(0, 120),
      serviceType: params.serviceType,
      deviceModel: params.deviceModel.trim().slice(0, 100),
      symptom: params.symptom.trim().slice(0, 500),
      serviceLocation: params.serviceLocation,
      address: params.serviceLocation === 'onsite' ? cleanAddress : '',
      status: 'pending',
      quotedPrice: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `serviceTickets/${id}`);
  }
}

export async function updateServiceTicketAsAdmin(
  ticketId: string,
  status: ServiceTicketRecord['status'],
  quotedPrice: number
): Promise<void> {
  try {
    await updateDoc(doc(db, 'serviceTickets', ticketId), {
      status,
      quotedPrice: Math.max(0, Number(quotedPrice)),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `serviceTickets/${ticketId}`);
  }
}

export async function respondToQuotedTicket(
  ticketId: string,
  decision: 'in_progress' | 'cancelled'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'serviceTickets', ticketId), {
      status: decision,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `serviceTickets/${ticketId}`);
  }
}

export async function addAdminMember(params: {
  uid: string;
  email: string;
  role: 'admin' | 'developer';
  label: string;
}): Promise<void> {
  const cleanUid = params.uid.trim().replace(/[^a-zA-Z0-9_-]/g, '');
  if (!cleanUid) throw new Error('UID ไม่ถูกต้อง');

  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      email: params.email.trim().slice(0, 160),
      role: params.role,
      label: params.label.trim().slice(0, 80),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `admins/${cleanUid}`);
  }
}

export async function removeAdminMember(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `admins/${uid}`);
  }
}
