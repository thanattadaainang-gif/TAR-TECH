import { ReactNode, createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { OperationType, auth, db, googleProvider, handleFirestoreError } from '../lib/firebase';
import {
  OrderRecord,
  ProductCategory,
  ServiceTicketRecord,
  StoreProduct,
  TopupRequestRecord,
  WalletRecord,
  ensureUserDocuments,
} from '../lib/tartechDb';

const BOOTSTRAPPED_ADMIN_EMAIL = 'thanattadaainang57@gmail.com';
const VALID_PRODUCT_CATEGORIES = new Set<ProductCategory>([
  'ready_pc',
  'custom_pc',
  'laptop',
  'repair_part',
  'upgrade',
  'hardware',
  'software',
]);

function normalizeProductCategory(raw: unknown): ProductCategory {
  if (typeof raw === 'string' && VALID_PRODUCT_CATEGORIES.has(raw as ProductCategory)) {
    return raw as ProductCategory;
  }
  return 'hardware';
}

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminRoleLabel: string | null;
  wallet: WalletRecord | null;
  products: StoreProduct[];
  productsLoading: boolean;
  myTopups: TopupRequestRecord[];
  myOrders: OrderRecord[];
  myTickets: ServiceTicketRecord[];
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  authError: string | null;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);
  const [adminDocRoleLabel, setAdminDocRoleLabel] = useState<string | null>(null);
  const [wallet, setWallet] = useState<WalletRecord | null>(null);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [myTopups, setMyTopups] = useState<TopupRequestRecord[]>([]);
  const [myOrders, setMyOrders] = useState<OrderRecord[]>([]);
  const [myTickets, setMyTickets] = useState<ServiceTicketRecord[]>([]);
  const [authError, setAuthError] = useState<string | null>(null);

  const isBootstrappedAdmin =
    Boolean(user?.emailVerified) && user?.email === BOOTSTRAPPED_ADMIN_EMAIL;
  const isAdmin = isBootstrappedAdmin || isAdminDoc;
  const adminRoleLabel =
    isAdminDoc && adminDocRoleLabel
      ? adminDocRoleLabel
      : isBootstrappedAdmin
        ? 'ผู้พัฒนา / แอดมินหลัก'
        : null;

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          await ensureUserDocuments();
        } catch (err) {
          console.error('Failed ensuring user docs:', err);
        }
      } else {
        setWallet(null);
        setMyTopups([]);
        setMyOrders([]);
        setMyTickets([]);
        setIsAdminDoc(false);
        setAdminDocRoleLabel(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Public product catalog listener
  useEffect(() => {
    const q = query(collection(db, 'products'), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: StoreProduct[] = snap.docs.map((d): StoreProduct => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || ''),
            category: normalizeProductCategory(data.category),
            price: Number(data.price || 0),
            stock: Number(data.stock || 0),
            warranty: String(data.warranty || ''),
            description: String(data.description || ''),
            specs: String(data.specs || ''),
            imageUrl: String(data.imageUrl || ''),
            active: Boolean(data.active),
          };
        });
        setProducts(list);
        setProductsLoading(false);
      },
      (err) => {
        setProductsLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'products');
      }
    );
    return unsub;
  }, []);

  // Authenticated user wallet, admin role, topups, orders, and tickets
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;

    const unsubWallet = onSnapshot(
      doc(db, 'wallets', uid),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setWallet({
            userId: String(data.userId || uid),
            balance: Number(data.balance || 0),
            lastOrderId: String(data.lastOrderId || ''),
          });
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, `wallets/${uid}`);
      }
    );

    const unsubAdmin = onSnapshot(
      doc(db, 'admins', uid),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setIsAdminDoc(true);
          setAdminDocRoleLabel(
            data.role === 'developer' ? 'ผู้พัฒนา (Developer)' : 'แอดมิน (Admin)'
          );
        } else {
          setIsAdminDoc(false);
          setAdminDocRoleLabel(null);
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, `admins/${uid}`);
      }
    );

    const topupQ = query(
      collection(db, 'topupRequests'),
      where('userId', '==', uid),
      limit(50)
    );
    const unsubTopups = onSnapshot(
      topupQ,
      (snap) => {
        const list: TopupRequestRecord[] = snap.docs
          .map((d) => {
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
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setMyTopups(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'topupRequests');
      }
    );

    const orderQ = query(
      collection(db, 'orders'),
      where('userId', '==', uid),
      limit(50)
    );
    const unsubOrders = onSnapshot(
      orderQ,
      (snap) => {
        const list: OrderRecord[] = snap.docs
          .map((d): OrderRecord => {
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
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setMyOrders(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'orders');
      }
    );

    const ticketQ = query(
      collection(db, 'serviceTickets'),
      where('userId', '==', uid),
      limit(30)
    );
    const unsubTickets = onSnapshot(
      ticketQ,
      (snap) => {
        const list: ServiceTicketRecord[] = snap.docs
          .map((d): ServiceTicketRecord => {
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
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setMyTickets(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'serviceTickets');
      }
    );

    return () => {
      unsubWallet();
      unsubAdmin();
      unsubTopups();
      unsubOrders();
      unsubTickets();
    };
  }, [authReady, uid]);

  const loginWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถเข้าสู่ระบบได้';
      setAuthError(msg);
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        adminRoleLabel,
        wallet,
        products,
        productsLoading,
        myTopups,
        myOrders,
        myTickets,
        loginWithGoogle,
        logout,
        authError,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
