import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from "firebase/firestore";
import { PRODUCTS } from "@/lib/brand";
import {
  auth,
  db,
  handleFirestoreError,
  logOutFirebase,
  OperationType,
  signInWithGoogle,
} from "@/lib/firebase";
import { OrderModal } from "@/components/OrderModal";

export type CityChoice = "Hisar" | "Kolkata" | "Other";

export type CustomerProfileData = {
  uid: string;
  name: string;
  phone: string;
  phoneVerified: boolean;
  city: CityChoice;
  savedAddress: string;
  cartQty: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

export type DeliveryOrderItem = {
  id: string;
  orderCode: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  city: CityChoice;
  addressNotes: string;
  qty: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: "pending" | "assigned" | "out_for_delivery" | "delivered" | "cancelled";
  assignedAgentId: string;
  assignedAgentName: string;
  assignedAgentPhone: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

const STORAGE_ITEMS_KEY = "loto-crunch-cart-items";
const STORAGE_CART_KEY = "loto-crunch-cart-qty";

const LIVE_IDS = PRODUCTS.filter((p) => p.status === "live").map((p) => p.id);

function getDefaultItemQtys(): Record<string, number> {
  const base: Record<string, number> = {};
  for (const id of LIVE_IDS) {
    base[id] = id === "magic-masala" ? 1 : 0;
  }
  return base;
}

type OrderContextValue = {
  openOrder: (qty?: number, tab?: "cart" | "history" | "account", productId?: string) => void;
  user: User | null;
  authReady: boolean;
  customerId: string | null;
  profile: CustomerProfileData | null;
  cartQty: number;
  itemQtys: Record<string, number>;
  setItemQty: (productId: string, qty: number) => void;
  setCartQty: (qty: number) => void;
  myOrders: DeliveryOrderItem[];
  loginWithGoogle: () => Promise<CustomerProfileData | null>;
  logoutCustomer: () => Promise<void>;
  saveCustomerProfile: (input: {
    name: string;
    phone: string;
    city: CityChoice;
    savedAddress: string;
    cartQty?: number;
  }) => Promise<void>;
};

const OrderContext = createContext<OrderContextValue>({
  openOrder: () => {},
  user: null,
  authReady: false,
  customerId: null,
  profile: null,
  cartQty: 1,
  itemQtys: getDefaultItemQtys(),
  setItemQty: () => {},
  setCartQty: () => {},
  myOrders: [],
  loginWithGoogle: async () => null,
  logoutCustomer: async () => {},
  saveCustomerProfile: async () => {},
});

export function useOrder() {
  return useContext(OrderContext);
}

export function OrderProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"cart" | "history" | "account">("cart");
  const [itemQtys, setItemQtys] = useState<Record<string, number>>(getDefaultItemQtys);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<CustomerProfileData | null>(null);
  const [myOrders, setMyOrders] = useState<DeliveryOrderItem[]>([]);
  const cartSyncTimeoutRef = useRef<number | null>(null);

  const totalQty = useMemo(() => {
    const sum = Object.values(itemQtys).reduce((acc, n) => acc + (Number(n) || 0), 0);
    return Math.max(1, Math.min(50, sum));
  }, [itemQtys]);

  // Restore local cart quantities on initial load
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_ITEMS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, number>;
        const next = getDefaultItemQtys();
        let sum = 0;
        for (const id of LIVE_IDS) {
          const val = Number(parsed[id] ?? 0);
          const clean = Number.isFinite(val) ? Math.max(0, Math.min(50, Math.round(val))) : 0;
          next[id] = clean;
          sum += clean;
        }
        if (sum >= 1) {
          setItemQtys(next);
          return;
        }
      }
      const legacyCart = Number(localStorage.getItem(STORAGE_CART_KEY) ?? 1);
      if (Number.isFinite(legacyCart) && legacyCart >= 1) {
        const next = getDefaultItemQtys();
        next["magic-masala"] = Math.min(50, Math.round(legacyCart));
        setItemQtys(next);
      }
    } catch {
      // Keep default quantities
    }
  }, []);

  // Listen to Firebase Google Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const customerId = user?.uid ?? null;

  // Real-time listener for customer's saved profile & cart in Firestore
  useEffect(() => {
    if (!authReady || !customerId) {
      setProfile(null);
      return;
    }
    const path = `customer_profiles/${customerId}`;
    const unsub = onSnapshot(
      doc(db, "customer_profiles", customerId),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as CustomerProfileData;
          setProfile(data);
        } else {
          setProfile(null);
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, path);
      },
    );
    return unsub;
  }, [authReady, customerId]);

  // Real-time listener for customer's order history in Firestore
  useEffect(() => {
    if (!authReady || !customerId) {
      setMyOrders([]);
      return;
    }
    const path = "delivery_orders";
    const q = query(collection(db, path), where("customerId", "==", customerId), limit(30));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows: DeliveryOrderItem[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<DeliveryOrderItem, "id">),
        }));
        rows.sort((a, b) => {
          const ta = a.createdAt?.toMillis?.() ?? 0;
          const tb = b.createdAt?.toMillis?.() ?? 0;
          return tb - ta;
        });
        setMyOrders(rows);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      },
    );
    return unsub;
  }, [authReady, customerId]);

  const persistAndSync = useCallback(
    (nextMap: Record<string, number>) => {
      const sum = Object.values(nextMap).reduce((a, b) => a + b, 0);
      const clampedTotal = Math.min(50, Math.max(1, sum));
      localStorage.setItem(STORAGE_ITEMS_KEY, JSON.stringify(nextMap));
      localStorage.setItem(STORAGE_CART_KEY, String(clampedTotal));

      if (customerId && profile) {
        if (cartSyncTimeoutRef.current) window.clearTimeout(cartSyncTimeoutRef.current);
        cartSyncTimeoutRef.current = window.setTimeout(async () => {
          if (profile.cartQty === clampedTotal) return;
          const path = `customer_profiles/${customerId}`;
          try {
            await updateDoc(doc(db, "customer_profiles", customerId), {
              cartQty: clampedTotal,
              updatedAt: serverTimestamp(),
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.UPDATE, path);
          }
        }, 1200);
      }
    },
    [customerId, profile],
  );

  const setItemQty = useCallback(
    (productId: string, nextQty: number) => {
      setItemQtys((prev) => {
        const clamped = Math.max(0, Math.min(50, Math.round(nextQty)));
        const next = { ...prev, [productId]: clamped };
        const sum = Object.values(next).reduce((a, b) => a + b, 0);
        // Ensure at least 1 total pack remains in cart
        if (sum < 1) {
          next["magic-masala"] = 1;
        }
        persistAndSync(next);
        return next;
      });
    },
    [persistAndSync],
  );

  const updateCartQty = useCallback(
    (nextQty: number) => {
      const clamped = Math.min(50, Math.max(1, Math.round(nextQty)));
      const next = getDefaultItemQtys();
      next["magic-masala"] = clamped;
      setItemQtys(next);
      persistAndSync(next);
    },
    [persistAndSync],
  );

  const openOrder = useCallback(
    (initialQty?: number, tab: "cart" | "history" | "account" = "cart", productId?: string) => {
      if (typeof initialQty === "number" && initialQty >= 1) {
        const clamped = Math.min(50, Math.max(1, Math.round(initialQty)));
        if (productId && LIVE_IDS.includes(productId)) {
          setItemQtys((prev) => {
            const next = { ...prev, [productId]: clamped };
            persistAndSync(next);
            return next;
          });
        } else {
          updateCartQty(clamped);
        }
      }
      setActiveTab(tab);
      setOpen(true);
    },
    [persistAndSync, updateCartQty],
  );

  const loginWithGoogle = useCallback(async (): Promise<CustomerProfileData | null> => {
    const cred = await signInWithGoogle();
    const uid = cred.user.uid;
    const docRef = doc(db, "customer_profiles", uid);
    const path = `customer_profiles/${uid}`;
    try {
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return snap.data() as CustomerProfileData;
      }
      return null;
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, path);
      return null;
    }
  }, []);

  const saveCustomerProfile = useCallback(
    async (input: {
      name: string;
      phone: string;
      city: CityChoice;
      savedAddress: string;
      cartQty?: number;
    }) => {
      const currentUid = auth.currentUser?.uid ?? customerId;
      if (!currentUid) return;

      const cleanPhone = input.phone.trim().slice(0, 24);
      if (cleanPhone.length < 5) return;

      const cleanName =
        input.name.trim().slice(0, 80) ||
        auth.currentUser?.displayName?.slice(0, 80) ||
        "Loto Crunch Customer";
      const cleanCity: CityChoice =
        input.city === "Hisar" || input.city === "Kolkata" || input.city === "Other"
          ? input.city
          : "Hisar";
      const cleanAddress = input.savedAddress.trim().slice(0, 300);
      const cleanCart = Math.min(50, Math.max(1, Math.round(input.cartQty ?? totalQty)));

      const docRef = doc(db, "customer_profiles", currentUid);
      const path = `customer_profiles/${currentUid}`;
      try {
        const existingSnap = await getDoc(docRef);
        if (existingSnap.exists()) {
          await updateDoc(docRef, {
            name: cleanName,
            phone: cleanPhone,
            phoneVerified: true,
            city: cleanCity,
            savedAddress: cleanAddress,
            cartQty: cleanCart,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(docRef, {
            uid: currentUid,
            name: cleanName,
            phone: cleanPhone,
            phoneVerified: true,
            city: cleanCity,
            savedAddress: cleanAddress,
            cartQty: cleanCart,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [customerId, totalQty],
  );

  const logoutCustomer = useCallback(async () => {
    await logOutFirebase();
    setProfile(null);
    setMyOrders([]);
  }, []);

  const value = useMemo(
    () => ({
      openOrder,
      user,
      authReady,
      customerId,
      profile,
      cartQty: totalQty,
      itemQtys,
      setItemQty,
      setCartQty: updateCartQty,
      myOrders,
      loginWithGoogle,
      logoutCustomer,
      saveCustomerProfile,
    }),
    [
      openOrder,
      user,
      authReady,
      customerId,
      profile,
      totalQty,
      itemQtys,
      setItemQty,
      updateCartQty,
      myOrders,
      loginWithGoogle,
      logoutCustomer,
      saveCustomerProfile,
    ],
  );

  return (
    <OrderContext.Provider value={value}>
      {children}
      {open && <OrderModal initialTab={activeTab} onClose={() => setOpen(false)} />}
    </OrderContext.Provider>
  );
}
