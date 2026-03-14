"use client";

import React from "react";
import { getSession } from "@/lib/auth";
import { ShoppingCart, Plus, Minus, X, ShoppingBag, Ticket } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string | null;
  category: string;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface Coupon {
  id: string;
  code: string;
  title: string;
  description: string;
  discount: number;
  discountType: string;
  minOrder: number;
}

export default function ShopPage() {
  const [member, setMember] = React.useState<any>(null);
  const [products, setProducts] = React.useState<Product[]>([]);
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const [coupons, setCoupons] = React.useState<Coupon[]>([]);
  const [appliedCoupon, setAppliedCoupon] = React.useState<Coupon | null>(null);
  const [couponCode, setCouponCode] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [showCart, setShowCart] = React.useState(false);
  const [showCouponInput, setShowCouponInput] = React.useState(false);
  const [orderLoading, setOrderLoading] = React.useState(false);

  React.useEffect(() => {
    const session = getSession();
    if (!session?.member) {
      window.location.href = "/login";
      return;
    }
    setMember(session.member);
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [productsRes, couponsRes] = await Promise.all([
        fetch("/api/products?active=true"),
        fetch("/api/member/coupons")
      ]);

      const productsData = await productsRes.json();
      const couponsData = await couponsRes.json();

      setProducts(productsData.products || []);
      setCoupons(couponsData.coupons || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }

  function addToCart(product: Product) {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }

  function updateQuantity(productId: string, delta: number) {
    setCart(prev =>
      prev.map(item => {
        if (item.product.id === productId) {
          const newQuantity = item.quantity + delta;
          if (newQuantity <= 0) return item;
          if (newQuantity > item.product.stock) return item;
          return { ...item, quantity: newQuantity };
        }
        return item;
      }).filter(item => item.quantity > 0)
    );
  }

  function removeFromCart(productId: string) {
    setCart(prev => prev.filter(item => item.product.id !== productId));
    setAppliedCoupon(null);
  }

  async function applyCoupon() {
    if (!couponCode.trim()) return;
    
    const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          code: couponCode,
          memberId: member.id,
          orderAmount: subtotal
        })
      });

      const data = await res.json();
      if (data.valid) {
        setAppliedCoupon(data.coupon);
        setShowCouponInput(false);
        setCouponCode("");
      } else {
        alert(data.error || "Invalid coupon");
      }
    } catch (error) {
      console.error("Error validating coupon:", error);
    }
  }

  function calculateTotal() {
    const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    if (!appliedCoupon) return subtotal;
    
    let discount = appliedCoupon.discount;
    if (appliedCoupon.discountType === "percentage") {
      discount = Math.round((subtotal * appliedCoupon.discount) / 100);
    }
    return Math.max(0, subtotal - discount);
  }

  async function checkout() {
    if (cart.length === 0) return;
    
    setOrderLoading(true);
    try {
      const items = cart.map(item => ({
        productId: item.product.id,
        quantity: item.quantity,
        price: item.product.price
      }));

      const couponCodes = appliedCoupon ? [appliedCoupon.code] : [];

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ items, couponCodes })
      });

      if (res.ok) {
        setCart([]);
        setAppliedCoupon(null);
        setShowCart(false);
        alert("Order placed successfully!");
        fetchData(); // Refresh stock
      } else {
        const data = await res.json();
        alert(data.error || "Failed to place order");
      }
    } catch (error) {
      console.error("Error placing order:", error);
      alert("Failed to place order");
    } finally {
      setOrderLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark text-secondary">
        Loading...
      </div>
    );
  }

  const categories = [...new Set(products.map(p => p.category))];

  return (
    <div className="min-h-screen bg-dark pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-[#252525] bg-dark/80 backdrop-blur">
        <div className="max-w-lg mx-auto px-5 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-[#F5F5F5]">Shop</h1>
          <button
            onClick={() => setShowCart(true)}
            className="relative rounded-lg bg-card p-2"
          >
            <ShoppingCart className="h-5 w-5 text-[#B22222]" />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 h-5 w-5 bg-[#B22222] rounded-full text-xs flex items-center justify-center text-white">
                {cart.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Available Coupons Banner */}
      {coupons.length > 0 && (
          <div className="mx-auto max-w-lg px-5 py-3">
          <div className="rounded-lg border border-[#B22222]/30 bg-gradient-to-r from-[#B22222]/20 to-[#FBBF24]/10">
            <div className="flex items-center gap-2 text-sm">
              <Ticket className="h-4 w-4 text-[#FBBF24]" />
              <span className="text-primary">
                {coupons.length} coupon{coupons.length > 1 ? "s" : ""} available!
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Products */}
      <div className="mx-auto max-w-lg space-y-6 px-5 py-4">
        {categories.map(category => (
          <div key={category}>
            <h2 className="mb-3 text-lg font-semibold text-primary capitalize">{category}</h2>
            <div className="grid grid-cols-2 gap-4">
              {products
                .filter(p => p.category === category && p.stock > 0)
                .map(product => (
                <div key={product.id} className="overflow-hidden rounded-lg bg-card">
                  <div className="relative aspect-square bg-[#252525]">
                      {product.image ? (
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingBag className="h-12 w-12 text-[#707070]" />
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <h3 className="line-clamp-2 text-sm font-medium text-primary">{product.name}</h3>
                      <p className="mt-1 line-clamp-1 text-xs text-secondary">{product.description}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-[#B22222] font-semibold">{product.price} pts</span>
                        <button
                          onClick={() => addToCart(product)}
                          disabled={product.stock <= 0}
                          className="p-1.5 bg-[#B22222] rounded-md disabled:bg-[#252525] disabled:text-[#707070]"
                        >
                          <Plus className="h-4 w-4 text-white" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>

      {/* Cart Slide-over */}
      {showCart && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60" onClick={() => setShowCart(false)} />
          <div className="absolute right-0 top-0 bottom-0 flex w-full max-w-md flex-col border-l border-[#252525] bg-dark">
            <div className="flex items-center justify-between border-b border-[#252525] p-4">
              <h2 className="text-lg font-semibold text-primary">Shopping Cart</h2>
              <button onClick={() => setShowCart(false)} className="p-2">
                <X className="h-5 w-5 text-[#A0A0A0]" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-auto p-4">
              {cart.length === 0 ? (
                <div className="text-center py-8 text-[#A0A0A0]">Your cart is empty</div>
              ) : (
                cart.map(item => (
                <div key={item.product.id} className="flex gap-3 rounded-lg bg-card p-3">
                    <div className="flex h-16 w-16 items-center justify-center rounded-md bg-[#252525]">
                      {item.product.image ? (
                        <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover rounded-md" />
                      ) : (
                        <ShoppingBag className="h-6 w-6 text-[#707070]" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="line-clamp-1 text-sm font-medium text-primary">
                        {item.product.name}
                      </h4>
                      <p className="text-xs text-[#B22222]">{item.product.price} pts</p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.product.id, -1)}
                          className="p-1 bg-[#252525] rounded"
                        >
                          <Minus className="h-3 w-3 text-[#F5F5F5]" />
                        </button>
                        <span className="w-6 text-center text-sm text-primary">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product.id, 1)}
                          className="p-1 bg-[#252525] rounded"
                        >
                          <Plus className="h-3 w-3 text-[#F5F5F5]" />
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="self-start p-1"
                    >
                      <X className="h-4 w-4 text-[#707070]" />
                    </button>
                  </div>
                ))
              )}

              {/* Coupon Section */}
              {cart.length > 0 && (
                <div className="rounded-lg bg-card p-3">
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-[#F5F5F5]">{appliedCoupon.title}</p>
                        <p className="text-xs text-[#34D399]">
                          -{appliedCoupon.discountType === "percentage" ? `${appliedCoupon.discount}%` : `${appliedCoupon.discount} pts`}
                        </p>
                      </div>
                      <button
                        onClick={() => setAppliedCoupon(null)}
                        className="text-xs text-[#707070] hover:text-[#F5F5F5]"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div>
                      <button
                        onClick={() => setShowCouponInput(!showCouponInput)}
                        className="text-sm text-[#B22222] hover:text-[#8B1A1A]"
                      >
                        + Add coupon code
                      </button>
                      {showCouponInput && (
                        <div className="mt-2 flex gap-2">
                          <input
                            type="text"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value)}
                            placeholder="Enter coupon code"
                            className="flex-1 px-3 py-2 bg-[#0A0A0A] border border-[#252525] rounded-lg text-sm text-[#F5F5F5]"
                          />
                          <Button
                            onClick={applyCoupon}
                            className="bg-[#B22222] hover:bg-[#8B1A1A] text-white"
                          >
                            Apply
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {cart.length > 0 && (
            <div className="space-y-3 border-t border-[#252525] p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-secondary">Subtotal</span>
                  <span className="text-primary">
                    {cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0)} pts
                  </span>
                </div>
                {appliedCoupon && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#34D399]">Discount</span>
                    <span className="text-[#34D399]">
                      -{cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0) - calculateTotal()} pts
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-primary">Total</span>
                  <span className="text-xl font-bold text-[#B22222]">{calculateTotal()} pts</span>
                </div>
                <Button
                  onClick={checkout}
                  disabled={orderLoading || cart.length === 0}
                  className="w-full bg-[#B22222] hover:bg-[#8B1A1A] text-white py-3"
                >
                  {orderLoading ? "Processing..." : "Checkout"}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
