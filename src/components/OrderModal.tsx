import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  History,
  Loader2,
  LogIn,
  LogOut,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  ShoppingBag,
  Truck,
  UserCheck,
  X,
} from "lucide-react";
import { doc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { toast } from "sonner";
import { DELIVERY, PRODUCTS, waLink, WHATSAPP_DISPLAY } from "@/lib/brand";
import { playBlip, playKeyClick } from "@/lib/audio";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { useOrder, type CityChoice, type DeliveryOrderItem } from "@/lib/order-store";

const LIVE_PRODUCTS = PRODUCTS.filter((p) => p.status === "live");

export function OrderModal({
  initialTab = "cart",
  onClose,
}: {
  initialTab?: "cart" | "history" | "account";
  onClose: () => void;
}) {
  const {
    user,
    customerId,
    profile,
    cartQty,
    itemQtys,
    setItemQty,
    setCartQty,
    myOrders,
    loginWithGoogle,
    logoutCustomer,
    saveCustomerProfile,
  } = useOrder();

  const [tab, setTab] = useState<"cart" | "history" | "account">(initialTab);
  const [city, setCity] = useState<CityChoice>(profile?.city ?? "Hisar");
  const [name, setName] = useState(profile?.name ?? user?.displayName ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [notes, setNotes] = useState(profile?.savedAddress ?? "");
  const [signingIn, setSigningIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Sync saved profile details or Google user display name into form
  useEffect(() => {
    if (profile) {
      if (profile.name) setName(profile.name);
      if (profile.phone) setPhone(profile.phone);
      if (profile.city) setCity(profile.city);
      if (profile.savedAddress) setNotes(profile.savedAddress);
    } else if (user?.displayName && !name) {
      setName(user.displayName);
    }
  }, [profile, user, name]);

  const { totalPacks, subtotal, flavorSummary } = useMemo(() => {
    let packs = 0;
    let sub = 0;
    const parts: string[] = [];
    for (const p of LIVE_PRODUCTS) {
      const q = itemQtys[p.id] ?? 0;
      const unitPrice = p.price ?? 50;
      if (q > 0) {
        packs += q;
        sub += q * unitPrice;
        parts.push(`${q} × ${p.name}`);
      }
    }
    return {
      totalPacks: Math.max(1, packs),
      subtotal: sub,
      flavorSummary: parts.join(" + "),
    };
  }, [itemQtys]);

  const packsToFree = Math.max(0, DELIVERY.freeAbovePacks - totalPacks);
  const delivery =
    totalPacks >= DELIVERY.freeAbovePacks || subtotal >= DELIVERY.freeAbove ? 0 : DELIVERY.flatFee;
  const total = subtotal + delivery;
  const progress = Math.min(100, Math.round((totalPacks / DELIVERY.freeAbovePacks) * 100));

  const message = useMemo(() => {
    const lines = ["Hi Loto Crunch! 🌱 I'd like to order:"];
    for (const p of LIVE_PRODUCTS) {
      const q = itemQtys[p.id] ?? 0;
      const unitPrice = p.price ?? 50;
      if (q > 0) {
        lines.push(
          `• ${q} × ${p.name} ${p.netWeight ?? "21g"} pouch (₹${unitPrice}) — ₹${q * unitPrice}`,
        );
      }
    }
    lines.push(
      "",
      `Total Packs: ${totalPacks}`,
      `Subtotal: ₹${subtotal}`,
      `Delivery: ${delivery === 0 ? "FREE (10+ packs)" : `₹${delivery} flat`}`,
      `Total: ₹${total}`,
      "Payment Method: UPI Only (No COD)",
      `City: ${city}`,
    );
    if (name.trim()) lines.push(`Name: ${name.trim()}`);
    if (phone.trim()) lines.push(`Phone: ${phone.trim()}`);
    if (notes.trim()) lines.push(`Delivery Address: ${notes.trim()}`);
    lines.push("", "Please share your UPI QR / ID to confirm my order. 🙏");
    return lines.join("\n");
  }, [itemQtys, totalPacks, subtotal, delivery, total, city, name, phone, notes]);

  const handleGoogleSignIn = async () => {
    playKeyClick();
    setSigningIn(true);
    try {
      const existingProfile = await loginWithGoogle();
      playBlip();
      if (existingProfile) {
        toast.success(
          `Welcome back, ${existingProfile.name}! Loaded your saved details, cart & order history.`,
        );
      } else {
        toast.success(
          "Signed in with Google! Your details, cart & order history will be saved to your account.",
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Google sign-in was cancelled.";
      toast.error(msg);
    } finally {
      setSigningIn(false);
    }
  };

  const handlePlaceOrder = async () => {
    playBlip();
    if (!user || !customerId) {
      toast.info("Please sign in with your Google Account first to save your order & history.");
      await handleGoogleSignIn();
      return;
    }

    const digits = phone.replace(/[^0-9]/g, "");
    if (digits.length < 10) {
      toast.error("Please enter a valid 10-digit mobile number for delivery updates.");
      return;
    }
    if (!name.trim()) {
      toast.error("Please enter your full name.");
      return;
    }
    if (!notes.trim()) {
      toast.error("Please enter your complete delivery address.");
      return;
    }

    setSubmitting(true);
    try {
      await saveCustomerProfile({
        name: name.trim(),
        phone: phone.trim(),
        city,
        savedAddress: notes.trim(),
        cartQty: totalPacks,
      });

      const orderCode = `LC-${Math.floor(1000 + Math.random() * 9000)}`;
      const orderId = `${orderCode}_${customerId}_${Date.now()}`.replace(/[^a-zA-Z0-9_-]/g, "");
      const orderPath = `delivery_orders/${orderId}`;

      try {
        await setDoc(doc(db, "delivery_orders", orderId), {
          orderCode,
          customerId,
          customerName: name.trim().slice(0, 80),
          customerPhone: phone.trim().slice(0, 24),
          city,
          addressNotes: `${notes.trim()} · [${flavorSummary} · UPI Only]`.slice(0, 300),
          qty: Math.min(50, Math.max(1, totalPacks)),
          subtotal,
          deliveryFee: delivery,
          total,
          status: "pending",
          assignedAgentId: "",
          assignedAgentName: "",
          assignedAgentPhone: "",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        toast.success(`Order ${orderCode} saved to your Order History! Opening WhatsApp...`);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, orderPath);
      }

      window.open(waLink(message), "_blank", "noopener,noreferrer");
      setTab("history");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelOrder = async (order: DeliveryOrderItem) => {
    playKeyClick();
    if (order.status !== "pending") return;
    const path = `delivery_orders/${order.id}`;
    try {
      await updateDoc(doc(db, "delivery_orders", order.id), {
        status: "cancelled",
        updatedAt: serverTimestamp(),
      });
      toast.success(`Order ${order.orderCode} cancelled.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleReorder = (order: DeliveryOrderItem) => {
    playBlip();
    setCartQty(order.qty);
    setCity(order.city);
    setNotes(order.addressNotes.replace(/\s*·\s*\[.*?\]$/i, ""));
    setTab("cart");
    toast.success(`Loaded ${order.qty} packs into your cart!`);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-forest/75 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Customer Cart, Google Account Login & Order History"
      onClick={onClose}
    >
      <div
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-ivory p-5 shadow-2xl sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-forest">Order Loto Crunch</h2>
            <p className="text-xs font-semibold text-forest/60">
              Roastery Line {WHATSAPP_DISPLAY} · Google Account Login & UPI Only
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close order dialog"
            className="rounded-full bg-cream p-2 text-forest transition-transform hover:scale-105"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Google Account Status Banner */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-forest/12 bg-cream px-3.5 py-2.5">
          {user ? (
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-leaf text-xs font-extrabold text-ivory">
                {(profile?.name || user.displayName || user.email || "G").slice(0, 1).toUpperCase()}
              </span>
              <div>
                <p className="text-xs font-extrabold text-forest">
                  {profile?.name || user.displayName || "Google Customer"}
                  <span className="ml-1.5 inline-flex items-center gap-0.5 rounded-full bg-leaf/15 px-2 py-0.5 text-[10px] font-bold text-leaf">
                    <CheckCircle2 className="h-2.5 w-2.5" /> Google Verified
                  </span>
                </p>
                <p className="text-[11px] text-forest/65">
                  {user.email} · {profile?.city || city} · {myOrders.length} order(s)
                </p>
              </div>
            </div>
          ) : (
            <div className="text-xs text-forest/75">
              <p className="font-extrabold text-forest">Sign in with your Google Account</p>
              <p className="text-[11px]">
                Save your delivery details, cart & view your full order history anytime.
              </p>
            </div>
          )}

          {user ? (
            <button
              type="button"
              onClick={async () => {
                playKeyClick();
                await logoutCustomer();
                toast.success("Signed out of Google Account");
              }}
              className="inline-flex items-center gap-1 rounded-full border border-forest/20 bg-white px-3 py-1.5 text-[11px] font-bold text-forest hover:bg-forest hover:text-ivory"
            >
              <LogOut className="h-3 w-3" /> Sign Out
            </button>
          ) : (
            <button
              type="button"
              disabled={signingIn}
              onClick={handleGoogleSignIn}
              className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3.5 py-1.5 text-xs font-extrabold text-ivory shadow-sm hover:bg-pine disabled:opacity-60"
            >
              {signingIn ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LogIn className="h-3.5 w-3.5" />
              )}
              Sign in with Google
            </button>
          )}
        </div>

        {/* Navigation Tabs: Cart | Order History | Google Account */}
        <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-cream p-1">
          <button
            type="button"
            onClick={() => {
              playKeyClick();
              setTab("cart");
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition-all ${
              tab === "cart" ? "bg-forest text-ivory shadow" : "text-forest/70 hover:text-forest"
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" /> Cart ({cartQty})
          </button>
          <button
            type="button"
            onClick={() => {
              playKeyClick();
              setTab("history");
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition-all ${
              tab === "history" ? "bg-forest text-ivory shadow" : "text-forest/70 hover:text-forest"
            }`}
          >
            <History className="h-3.5 w-3.5" /> Orders ({myOrders.length})
          </button>
          <button
            type="button"
            onClick={() => {
              playKeyClick();
              setTab("account");
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition-all ${
              tab === "account" ? "bg-forest text-ivory shadow" : "text-forest/70 hover:text-forest"
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" /> Account
          </button>
        </div>

        {/* ==================== TAB 1: CART & CHECKOUT ==================== */}
        {tab === "cart" && (
          <div>
            {/* All Live Products + Steppers */}
            <div className="mt-4 space-y-2.5">
              {LIVE_PRODUCTS.map((p) => {
                const qty = itemQtys[p.id] ?? 0;
                const unitPrice = p.price ?? 50;
                const isOnlyActiveItem = qty === 1 && totalPacks === 1;
                return (
                  <div
                    key={p.id}
                    className="grid grid-cols-1 items-center gap-3 rounded-2xl bg-cream p-3.5 min-[400px]:grid-cols-[minmax(0,1fr)_auto]"
                  >
                    <div>
                      <p className="font-display text-base font-extrabold text-forest">
                        {p.emoji} {p.name}
                      </p>
                      <p className="text-xs font-semibold text-forest/60">
                        {p.netWeight ?? "21g"} pouch · ₹{unitPrice} each
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          playKeyClick();
                          setItemQty(p.id, qty - 1);
                        }}
                        aria-label={`Decrease ${p.name} quantity`}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-forest text-ivory transition-transform active:scale-90 disabled:opacity-40"
                        disabled={qty <= 0 || isOnlyActiveItem}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center font-display text-lg font-extrabold tabular-nums text-forest">
                        {qty}
                      </span>
                      <button
                        onClick={() => {
                          playKeyClick();
                          setItemQty(p.id, qty + 1);
                        }}
                        aria-label={`Increase ${p.name} quantity`}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-forest text-ivory transition-transform active:scale-90"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Free delivery progress */}
            <div className="mt-3.5 rounded-2xl border border-forest/10 bg-white p-4">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-xs font-bold text-forest/70">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5" />
                  {delivery === 0
                    ? "🎉 Free delivery unlocked (10+ packets)!"
                    : `Add ${packsToFree} more pack${packsToFree === 1 ? "" : "s"} for FREE delivery`}
                </span>
                <span>{DELIVERY.freeAbovePacks}+ packs</span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-cream">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    delivery === 0 ? "bg-leaf" : "bg-amber"
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-forest/10 pt-3 text-center text-sm">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-forest/50">
                    Subtotal ({totalPacks})
                  </p>
                  <p className="font-extrabold text-forest">₹{subtotal}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-forest/50">
                    Delivery
                  </p>
                  <p className="font-extrabold text-forest">
                    {delivery === 0 ? "FREE" : `₹${delivery}`}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-forest/50">
                    Total (UPI)
                  </p>
                  <p className="font-extrabold text-leaf">₹{total}</p>
                </div>
              </div>
            </div>

            {/* Payment Method Notice: UPI Only (No COD) */}
            <div className="mt-3.5 flex items-center justify-between rounded-2xl border border-leaf/25 bg-leaf/10 px-3.5 py-2.5 text-xs">
              <span className="font-extrabold text-forest">💳 Payment Mode: UPI Only</span>
              <span className="rounded-full bg-forest px-2.5 py-0.5 text-[10px] font-extrabold text-amber-soft">
                COD Not Available
              </span>
            </div>

            {/* Customer Details */}
            <div className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="order-name"
                    className="text-xs font-extrabold uppercase tracking-wider text-forest/60"
                  >
                    Your Name
                  </label>
                  <input
                    id="order-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Riya Sharma"
                    className="mt-1 w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm text-forest outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                <div>
                  <label
                    htmlFor="order-phone"
                    className="text-xs font-extrabold uppercase tracking-wider text-forest/60"
                  >
                    Mobile / WhatsApp Number
                  </label>
                  <input
                    id="order-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98765 43210"
                    className="mt-1 w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm text-forest outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="order-city"
                  className="text-xs font-extrabold uppercase tracking-wider text-forest/60"
                >
                  Delivery city
                </label>
                <select
                  id="order-city"
                  value={city}
                  onChange={(e) => {
                    playKeyClick();
                    setCity(e.target.value as CityChoice);
                  }}
                  className="mt-1 w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm font-semibold text-forest outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="Hisar">Hisar — all pin codes</option>
                  <option value="Kolkata">Kolkata — all pin codes</option>
                  <option value="Other">Other city (we'll confirm on WhatsApp)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="order-notes"
                  className="text-xs font-extrabold uppercase tracking-wider text-forest/60"
                >
                  Full Delivery Address (Landmark / Pin Code)
                </label>
                <textarea
                  id="order-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="e.g. House 42, Model Town Hisar, Pin 125001"
                  className="mt-1 w-full resize-none rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm text-forest outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handlePlaceOrder}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-leaf px-6 py-3.5 font-display text-base font-extrabold text-ivory shadow-lg transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting
                ? "Saving Order..."
                : user
                  ? "Place Order (UPI Only) & Confirm on WhatsApp"
                  : "Sign in with Google & Place Order"}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] font-semibold text-forest/55">
              <ShieldCheck className="h-3.5 w-3.5" /> {DELIVERY.dispatch} · UPI Payment Only (No
              COD) · Saves your Cart & Order History
            </p>
          </div>
        )}

        {/* ==================== TAB 2: ORDER HISTORY ==================== */}
        {tab === "history" && (
          <div className="mt-4 space-y-3">
            {!user ? (
              <div className="rounded-2xl bg-cream p-6 text-center">
                <History className="mx-auto h-8 w-8 text-leaf" />
                <h3 className="mt-2 font-display text-lg font-extrabold text-forest">
                  Sign in with Google to view your Order History
                </h3>
                <p className="mt-1 text-xs text-forest/70">
                  Log in with your Google account to automatically load your past orders, saved
                  address, and cart across visits.
                </p>
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={handleGoogleSignIn}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-forest px-5 py-2.5 text-xs font-extrabold text-ivory shadow hover:bg-pine disabled:opacity-60"
                >
                  {signingIn ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <LogIn className="h-3.5 w-3.5" />
                  )}
                  Sign in with Google
                </button>
              </div>
            ) : myOrders.length === 0 ? (
              <div className="rounded-2xl bg-cream p-6 text-center">
                <ShoppingBag className="mx-auto h-8 w-8 text-forest/40" />
                <h3 className="mt-2 font-display text-lg font-extrabold text-forest">
                  No orders yet for {user.displayName || user.email}
                </h3>
                <p className="mt-1 text-xs text-forest/65">
                  Your saved cart currently has <strong>{cartQty} pouch(es)</strong>. Place your
                  first order to see it in your order history!
                </p>
                <button
                  type="button"
                  onClick={() => setTab("cart")}
                  className="mt-4 rounded-full bg-amber px-5 py-2.5 text-xs font-extrabold text-forest"
                >
                  Go to Cart ({cartQty})
                </button>
              </div>
            ) : (
              myOrders.map((o) => (
                <div
                  key={o.id}
                  className="rounded-2xl border border-forest/12 bg-white p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-extrabold text-forest">
                        #{o.orderCode}
                      </span>
                      <span className="ml-2 text-xs font-bold text-forest/60">
                        {o.qty} pouch(es) · ₹{o.total} (UPI)
                      </span>
                    </div>
                    <OrderStatusBadge status={o.status} />
                  </div>

                  <p className="mt-2 flex items-start gap-1.5 text-xs text-forest/75">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-leaf" />
                    <span>
                      <strong>{o.city}:</strong> {o.addressNotes}
                    </span>
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-forest/10 pt-2.5">
                    {o.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => handleCancelOrder(o)}
                        className="rounded-full border border-forest/20 px-3 py-1 text-[11px] font-bold text-forest/70 hover:bg-cream"
                      >
                        Cancel Order
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleReorder(o)}
                      className="inline-flex items-center gap-1 rounded-full bg-forest px-3.5 py-1.5 text-[11px] font-extrabold text-ivory hover:bg-pine"
                    >
                      <RotateCcw className="h-3 w-3" /> Load into Cart
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ==================== TAB 3: GOOGLE ACCOUNT & SAVED PROFILE ==================== */}
        {tab === "account" && (
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl bg-cream p-4">
              <h3 className="font-display text-base font-extrabold text-forest">
                🔐 Google Account & Saved Delivery Profile
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-forest/70">
                Sign in with your Google account to save your delivery details, cart ({cartQty}{" "}
                packs), and order history so everything is ready on your next visit.
              </p>

              {!user ? (
                <div className="mt-4 rounded-xl border border-forest/15 bg-white p-4 text-center">
                  <p className="text-xs font-bold text-forest">
                    Connect your Google Account with one click:
                  </p>
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={handleGoogleSignIn}
                    className="mt-3 inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-extrabold text-ivory shadow hover:bg-pine disabled:opacity-60"
                  >
                    {signingIn ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <LogIn className="h-3.5 w-3.5" />
                    )}
                    Continue with Google
                  </button>
                </div>
              ) : (
                <div className="mt-3 space-y-3">
                  <div className="rounded-xl border border-leaf/25 bg-white px-3.5 py-2.5 text-xs">
                    <p className="font-extrabold text-forest">Signed in as: {user.email}</p>
                  </div>

                  <div>
                    <label className="text-xs font-extrabold uppercase tracking-wider text-forest/60">
                      Full Name
                    </label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1 w-full rounded-xl border border-input bg-white px-3.5 py-2 text-sm text-forest"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-extrabold uppercase tracking-wider text-forest/60">
                      Mobile / WhatsApp Number (for delivery updates)
                    </label>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 98765 43210"
                      className="mt-1 w-full rounded-xl border border-input bg-white px-3.5 py-2 text-sm text-forest"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-extrabold uppercase tracking-wider text-forest/60">
                      Default City
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value as CityChoice)}
                      className="mt-1 w-full rounded-xl border border-input bg-white px-3.5 py-2 text-sm font-semibold text-forest"
                    >
                      <option value="Hisar">Hisar</option>
                      <option value="Kolkata">Kolkata</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-extrabold uppercase tracking-wider text-forest/60">
                      Saved Delivery Address
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={2}
                      placeholder="House / Flat no., locality, landmark, pin code"
                      className="mt-1 w-full resize-none rounded-xl border border-input bg-white px-3.5 py-2 text-sm text-forest"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      playBlip();
                      const digits = phone.replace(/[^0-9]/g, "");
                      if (digits.length < 10) {
                        toast.error("Please enter a valid 10-digit mobile number first.");
                        return;
                      }
                      await saveCustomerProfile({
                        name: name.trim() || user.displayName || "Customer",
                        phone: phone.trim(),
                        city,
                        savedAddress: notes.trim(),
                        cartQty: totalPacks,
                      });
                      toast.success("Profile & Cart saved to your Google Account!");
                    }}
                    className="w-full rounded-full bg-forest py-3 text-xs font-extrabold text-ivory shadow hover:bg-pine"
                  >
                    Save Profile & Cart ({cartQty} packs)
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function OrderStatusBadge({ status }: { status: DeliveryOrderItem["status"] }) {
  const map: Record<DeliveryOrderItem["status"], { label: string; cls: string }> = {
    pending: { label: "⏳ Order Placed", cls: "bg-amber/20 text-forest" },
    assigned: { label: "✅ Confirmed", cls: "bg-leaf/15 text-leaf" },
    out_for_delivery: { label: "🚚 Out for Delivery", cls: "bg-leaf text-ivory" },
    delivered: { label: "✅ Delivered", cls: "bg-forest text-amber-soft" },
    cancelled: { label: "✖ Cancelled", cls: "bg-muted text-forest/60" },
  };
  const item = map[status];
  return (
    <span className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${item.cls}`}>
      {item.label}
    </span>
  );
}
