
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search, ShoppingBag, Heart, Menu, X, Plus, Minus,
  ArrowRight, Star, Package, Truck, ShieldCheck,
  LayoutDashboard, UserRound, Store, Trash2, CheckCircle2,
  ShoppingCart, TrendingUp, Clock, Boxes, SlidersHorizontal,
  Sparkles, ChevronRight, CreditCard, Headphones
} from "lucide-react";

const PRODUCTS = [
  {
    id: 1,
    name: "Wireless Headphones Pro",
    category: "Electronics",
    price: 3490,
    oldPrice: 4290,
    rating: 4.9,
    reviews: 128,
    tag: "Bestseller",
    color: "from-violet-200 to-indigo-100",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700",
    stock: 24,
  },
  {
    id: 2,
    name: "Minimal Smart Watch",
    category: "Electronics",
    price: 5290,
    oldPrice: 5990,
    rating: 4.8,
    reviews: 96,
    tag: "Popular",
    color: "from-slate-200 to-gray-100",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700",
    stock: 18,
  },
  {
    id: 3,
    name: "Everyday Backpack",
    category: "Lifestyle",
    price: 1890,
    oldPrice: 2390,
    rating: 4.7,
    reviews: 74,
    tag: "Sale",
    color: "from-amber-100 to-orange-50",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700",
    stock: 32,
  },
  {
    id: 4,
    name: "Premium Running Shoes",
    category: "Fashion",
    price: 4290,
    oldPrice: 4990,
    rating: 4.9,
    reviews: 203,
    tag: "Trending",
    color: "from-rose-100 to-pink-50",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700",
    stock: 15,
  },
  {
    id: 5,
    name: "Modern Desk Lamp",
    category: "Home",
    price: 1590,
    oldPrice: 1990,
    rating: 4.6,
    reviews: 52,
    tag: "New",
    color: "from-yellow-100 to-amber-50",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700",
    stock: 40,
  },
  {
    id: 6,
    name: "Classic Camera",
    category: "Electronics",
    price: 8990,
    oldPrice: 9990,
    rating: 4.8,
    reviews: 61,
    tag: "Premium",
    color: "from-stone-200 to-neutral-100",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=700",
    stock: 8,
  },
  {
    id: 7,
    name: "Ceramic Coffee Set",
    category: "Home",
    price: 1290,
    oldPrice: 1590,
    rating: 4.7,
    reviews: 43,
    tag: "New",
    color: "from-orange-100 to-yellow-50",
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=700",
    stock: 27,
  },
  {
    id: 8,
    name: "Everyday Sunglasses",
    category: "Fashion",
    price: 990,
    oldPrice: 1290,
    rating: 4.5,
    reviews: 89,
    tag: "Sale",
    color: "from-cyan-100 to-blue-50",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700",
    stock: 21,
  },
];

const CATEGORIES = ["All", "Electronics", "Fashion", "Lifestyle", "Home"];

const money = (amount) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);

const STORAGE_KEY = "shopmate-demo-v1";

export default function Home() {
  const [view, setView] = useState("store");
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState("");
  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    address: "",
  });

  // Load saved demo data from browser storage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        setCart(data.cart || []);
        setWishlist(data.wishlist || []);
        setOrders(data.orders || []);
        setCustomer(data.customer || {
          name: "",
          email: "",
          address: "",
        });
      }
    } catch (error) {
      console.error("Could not load demo data:", error);
    }
    setReady(true);
  }, []);

  // Save data whenever the user changes it
  useEffect(() => {
    if (!ready) return;

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ cart, wishlist, orders, customer })
    );
  }, [cart, wishlist, orders, customer, ready]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const filteredProducts = useMemo(() => {
    let result = PRODUCTS.filter((product) => {
      const matchesCategory =
        category === "All" || product.category === category;

      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.category.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });

    if (sort === "low") result.sort((a, b) => a.price - b.price);
    if (sort === "high") result.sort((a, b) => b.price - a.price);
    if (sort === "rating") result.sort((a, b) => b.rating - a.rating);

    return result;
  }, [category, search, sort]);

  const cartCount = cart.reduce((total, item) => total + item.qty, 0);

  const subtotal = cart.reduce((total, item) => {
    const product = PRODUCTS.find((p) => p.id === item.id);
    return total + (product ? product.price * item.qty : 0);
  }, 0);

  const addToCart = (product) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id
            ? { ...item, qty: Math.min(item.qty + 1, product.stock) }
            : item
        );
      }
      return [...current, { id: product.id, qty: 1 }];
    });
    setToast("Added to your cart");
  };

  const updateQuantity = (id, change) => {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, qty: item.qty + change }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (id) => {
    setCart((current) => current.filter((item) => item.id !== id));
    setToast("Item removed from cart");
  };

  const toggleWishlist = (id) => {
    setWishlist((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
    setToast(
      wishlist.includes(id)
        ? "Removed from wishlist"
        : "Added to wishlist"
    );
  };

  const placeDemoOrder = (event) => {
    event.preventDefault();

    if (!cart.length) return;

    const newOrder = {
      id: `SM-${Date.now().toString().slice(-7)}`,
      date: new Date().toLocaleDateString(),
      items: cart,
      total: subtotal,
      status: "Processing",
      customer: { ...customer },
    };

    setOrders((current) => [newOrder, ...current]);
    setCart([]);
    setCheckoutOpen(false);
    setCartOpen(false);
    setView("account");
    setToast("Demo order placed successfully!");
  };

  const resetDemo = () => {
    if (!confirm("Reset all ShopMate demo data?")) return;
    localStorage.removeItem(STORAGE_KEY);
    setCart([]);
    setWishlist([]);
    setOrders([]);
    setCustomer({ name: "", email: "", address: "" });
    setToast("Demo data has been reset");
  };

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-slate-900">
      {/* Announcement bar */}
      <div className="bg-slate-950 px-4 py-2 text-center text-xs font-medium tracking-wide text-white">
        <Sparkles size={13} className="mr-1 inline text-amber-300" />
        Welcome to ShopMate — Smart shopping, better living.
        <span className="ml-2 text-slate-400">Free delivery on selected orders</span>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
          <button
            onClick={() => setView("store")}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
              <ShoppingBag size={21} />
            </div>
            <div className="text-left">
              <div className="text-xl font-black tracking-tight">
                ShopMate<span className="text-indigo-600">.</span>
              </div>
              <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400">
                Commerce platform
              </div>
            </div>
          </button>

          <nav className="hidden items-center gap-1 md:flex">
            {[
              { id: "store", label: "Store", icon: Store },
              { id: "account", label: "My Account", icon: UserRound },
              { id: "admin", label: "Admin Portal", icon: LayoutDashboard },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  view === item.id
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <item.icon size={16} />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setView("account")}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 md:hidden"
              aria-label="My account"
            >
              <UserRound size={20} />
            </button>
            <button
              onClick={() => setCartOpen(true)}
              className="relative flex h-11 items-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              <ShoppingCart size={17} />
              <span className="hidden sm:inline">Cart</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-500 px-1 text-[10px]">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile navigation */}
        <div className="flex gap-2 overflow-x-auto border-t border-slate-100 px-5 py-2 md:hidden">
          {[
            ["store", "Store"],
            ["account", "My Account"],
            ["admin", "Admin Portal"],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold ${
                view === id
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        {/* STORE VIEW */}
        {view === "store" && (
          <>
            {/* Hero */}
            <section className="relative overflow-hidden rounded-[2rem] bg-[#111936] px-7 py-14 text-white shadow-xl shadow-indigo-100 sm:px-12 lg:px-16 lg:py-20">
              <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full bg-indigo-500/30 blur-3xl" />
              <div className="absolute -bottom-40 right-1/3 h-80 w-80 rounded-full bg-cyan-400/20 blur-3xl" />

              <div className="relative z-10 max-w-2xl">
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-indigo-100">
                  <Sparkles size={14} />
                  YOUR EVERYDAY SHOPPING DESTINATION
                </div>

                <h1 className="text-4xl font-black leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
                  Find your next
                  <span className="block text-indigo-300">favorite thing.</span>
                </h1>

                <p className="mt-6 max-w-lg text-sm leading-7 text-slate-300 sm:text-base">
                  Discover thoughtfully selected products, great everyday
                  essentials, and a shopping experience made simple.
                </p>

                <button
                  onClick={() =>
                    document.getElementById("products")?.scrollIntoView({
                      behavior: "smooth",
                    })
                  }
                  className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-slate-950 transition hover:bg-indigo-100"
                >
                  Explore products <ArrowRight size={17} />
                </button>
              </div>

              <div className="absolute bottom-0 right-0 hidden h-full w-[42%] items-center justify-center lg:flex">
                <div className="relative flex h-72 w-72 items-center justify-center rounded-full border border-white/10 bg-white/5">
                  <div className="absolute h-56 w-56 rounded-full border border-white/10" />
                  <div className="absolute h-40 w-40 rounded-full border border-white/10" />
                  <ShoppingBag size={110} strokeWidth={1} className="text-indigo-200" />
                  <div className="absolute right-0 top-10 rounded-2xl bg-white p-4 text-slate-900 shadow-2xl">
                    <Star size={18} className="fill-amber-400 text-amber-400" />
                    <div className="mt-1 text-lg font-black">4.9/5</div>
                    <div className="text-[10px] text-slate-500">Customer rating</div>
                  </div>
                  <div className="absolute bottom-8 left-0 rounded-2xl bg-indigo-500 p-4 shadow-2xl">
                    <Package size={23} />
                    <div className="mt-1 text-xs font-bold">Quality picks</div>
                  </div>
                </div>
              </div>
            </section>

            {/* Benefits */}
            <section className="my-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { icon: Truck, title: "Fast Delivery", text: "Reliable shipping" },
                { icon: ShieldCheck, title: "Secure Shopping", text: "Protected experience" },
                { icon: CreditCard, title: "Easy Checkout", text: "Simple order process" },
                { icon: Headphones, title: "Customer Support", text: "We're here to help" },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white p-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <item.icon size={19} />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold sm:text-sm">{item.title}</div>
                    <div className="mt-1 text-[10px] text-slate-400 sm:text-xs">{item.text}</div>
                  </div>
                </div>
              ))}
            </section>

            {/* Products */}
            <section id="products" className="scroll-mt-28 pt-8">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                  <div className="text-xs font-black uppercase tracking-[0.2em] text-indigo-600">
                    Curated for you
                  </div>
                  <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                    Explore products<span className="text-indigo-600">.</span>
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">
                    Find something you will love.
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative">
                    <Search
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search products..."
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 sm:w-56"
                    />
                  </div>
                  <div className="relative">
                    <SlidersHorizontal
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <select
                      value={sort}
                      onChange={(e) => setSort(e.target.value)}
                      className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-8 text-sm font-medium outline-none sm:w-44"
                    >
                      <option value="featured">Featured</option>
                      <option value="low">Price: Low to High</option>
                      <option value="high">Price: High to Low</option>
                      <option value="rating">Top Rated</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Category filters */}
              <div className="mt-7 flex gap-2 overflow-x-auto pb-2">
                {CATEGORIES.map((item) => (
                  <button
                    key={item}
                    onClick={() => setCategory(item)}
                    className={`whitespace-nowrap rounded-xl px-5 py-2.5 text-xs font-bold transition ${
                      category === item
                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-600"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500">
                  Showing {filteredProducts.length} products
                </p>
                <button
                  onClick={() => setView("account")}
                  className="flex items-center gap-1 text-xs font-bold text-indigo-600"
                >
                  My wishlist <Heart size={14} />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {filteredProducts.map((product) => (
                  <article
                    key={product.id}
                    className="group overflow-hidden rounded-2xl border border-slate-200/70 bg-white transition duration-300 hover:-translate-y-1 hover:border-indigo-100 hover:shadow-xl hover:shadow-slate-200/60"
                  >
                    <div className={`relative h-56 overflow-hidden bg-gradient-to-br ${product.color}`}>
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-3 top-3 rounded-lg bg-white/90 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-700 backdrop-blur">
                        {product.tag}
                      </span>
                      <button
                        onClick={() => toggleWishlist(product.id)}
                        className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full shadow-sm transition ${
                          wishlist.includes(product.id)
                            ? "bg-rose-500 text-white"
                            : "bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500"
                        }`}
                        aria-label="Toggle wishlist"
                      >
                        <Heart
                          size={17}
                          fill={wishlist.includes(product.id) ? "currentColor" : "none"}
                        />
                      </button>
                    </div>

                    <div className="p-4">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                        {product.category}
                      </div>
                      <h3 className="mt-2 min-h-10 text-sm font-extrabold leading-5 text-slate-900">
                        {product.name}
                      </h3>
                      <div className="mt-2 flex items-center gap-1.5">
                        <Star size={13} className="fill-amber-400 text-amber-400" />
                        <span className="text-xs font-bold">{product.rating}</span>
                        <span className="text-[10px] text-slate-400">
                          ({product.reviews} reviews)
                        </span>
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <div>
                          <div className="text-lg font-black">{money(product.price)}</div>
                          <div className="text-xs text-slate-400 line-through">
                            {money(product.oldPrice)}
                          </div>
                        </div>
                        <button
                          onClick={() => addToCart(product)}
                          className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-white transition hover:bg-indigo-600"
                          aria-label="Add to cart"
                        >
                          <Plus size={19} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {filteredProducts.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                  <Search className="mx-auto text-slate-300" size={35} />
                  <h3 className="mt-3 font-bold">No products found</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Try another search or category.
                  </p>
                </div>
              )}
            </section>

            {/* Newsletter / CTA */}
            <section className="mt-16 overflow-hidden rounded-3xl bg-indigo-600 px-7 py-10 text-white sm:px-12">
              <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                <div>
                  <div className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-200">
                    ShopMate experience
                  </div>
                  <h2 className="mt-2 text-2xl font-black sm:text-3xl">
                    Shopping made simple.
                  </h2>
                  <p className="mt-2 text-sm text-indigo-100">
                    Discover products, manage orders and enjoy a better shopping journey.
                  </p>
                </div>
                <button
                  onClick={() => setView("account")}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-indigo-700 transition hover:bg-indigo-50"
                >
                  Explore your account <ArrowRight size={16} />
                </button>
              </div>
            </section>
          </>
        )}

        {/* CUSTOMER PORTAL */}
        {view === "account" && (
          <section>
            <div className="mb-8">
              <div className="text-xs font-black uppercase tracking-[0.2em] text-indigo-600">
                Customer portal
              </div>
              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                Your account<span className="text-indigo-600">.</span>
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Manage your shopping activity in one place.
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
              <div className="rounded-2xl bg-slate-950 p-6 text-white lg:col-span-1">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500 text-xl font-black">
                  {customer.name ? customer.name[0].toUpperCase() : "G"}
                </div>
                <h2 className="mt-5 text-xl font-black">
                  {customer.name || "Guest Customer"}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {customer.email || "Guest account"}
                </p>
                <div className="mt-7 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white/10 p-4">
                    <div className="text-2xl font-black">{orders.length}</div>
                    <div className="mt-1 text-xs text-slate-400">Total orders</div>
                  </div>
                  <div className="rounded-xl bg-white/10 p-4">
                    <div className="text-2xl font-black">{wishlist.length}</div>
                    <div className="mt-1 text-xs text-slate-400">Wishlist items</div>
                  </div>
                </div>
                <button
                  onClick={() => setView("store")}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 py-3 text-sm font-bold hover:bg-indigo-400"
                >
                  Continue shopping <ArrowRight size={16} />
                </button>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
                <h2 className="text-lg font-black">Customer information</h2>
                <p className="mt-1 text-sm text-slate-500">
                  This demo profile is saved in your browser.
                </p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className="text-xs font-bold text-slate-600">
                    Full name
                    <input
                      value={customer.name}
                      onChange={(e) =>
                        setCustomer({ ...customer, name: e.target.value })
                      }
                      placeholder="Enter your name"
                      className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-indigo-400"
                    />
                  </label>
                  <label className="text-xs font-bold text-slate-600">
                    Email address
                    <input
                      type="email"
                      value={customer.email}
                      onChange={(e) =>
                        setCustomer({ ...customer, email: e.target.value })
                      }
                      placeholder="you@example.com"
                      className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-indigo-400"
                    />
                  </label>
                  <label className="text-xs font-bold text-slate-600 sm:col-span-2">
                    Delivery address
                    <textarea
                      value={customer.address}
                      onChange={(e) =>
                        setCustomer({ ...customer, address: e.target.value })
                      }
                      placeholder="Enter your delivery address"
                      rows={3}
                      className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-indigo-400"
                    />
                  </label>
                </div>
                <div className="mt-4 flex items-center gap-2 text-xs text-emerald-600">
                  <CheckCircle2 size={15} /> Changes are saved in browser storage.
                </div>
              </div>
            </div>

            {/* Wishlist */}
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black">My wishlist</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Products you have saved for later.
                  </p>
                </div>
                <Heart className="text-rose-500" size={21} />
              </div>
              {wishlist.length === 0 ? (
                <p className="mt-6 rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                  Your wishlist is empty. Save products you love!
                </p>
              ) : (
                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {PRODUCTS.filter((p) => wishlist.includes(p.id)).map((p) => (
                    <div key={p.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                      <img src={p.image} alt={p.name} className="h-16 w-16 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-bold">{p.name}</div>
                        <div className="mt-1 text-sm font-black text-indigo-600">{money(p.price)}</div>
                        <button
                          onClick={() => addToCart(p)}
                          className="mt-1 text-xs font-bold text-slate-500 hover:text-indigo-600"
                        >
                          Add to cart
                        </button>
                      </div>
                      <button
                        onClick={() => toggleWishlist(p.id)}
                        className="text-slate-400 hover:text-rose-500"
                      >
                        <X size={17} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Orders */}
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black">Order history</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Track your recent demo purchases.
                  </p>
                </div>
                <Package className="text-indigo-600" size={22} />
              </div>

              {orders.length === 0 ? (
                <div className="mt-5 rounded-xl bg-slate-50 py-10 text-center">
                  <ShoppingBag className="mx-auto text-slate-300" size={30} />
                  <p className="mt-3 text-sm font-bold">No orders yet</p>
                  <button
                    onClick={() => setView("store")}
                    className="mt-2 text-xs font-bold text-indigo-600"
                  >
                    Start shopping
                  </button>
                </div>
              ) : (
                <div className="mt-5 space-y-3">
                  {orders.map((order) => (
                    <div key={order.id} className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center">
                      <div>
                        <div className="text-sm font-black">{order.id}</div>
                        <div className="mt-1 text-xs text-slate-500">
                          {order.date} · {order.items.reduce((n, i) => n + i.qty, 0)} items
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-5">
                        <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
                          {order.status}
                        </span>
                        <span className="text-sm font-black">{money(order.total)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ADMIN PORTAL */}
        {view === "admin" && (
          <section>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="text-xs font-black uppercase tracking-[0.2em] text-indigo-600">
                  Company portal
                </div>
                <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                  Admin dashboard<span className="text-indigo-600">.</span>
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                  Overview of your ShopMate demo store.
                </p>
              </div>
              <span className="w-fit rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700">
                ● Demo environment
              </span>
            </div>

            {/* Metrics */}
            <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                { label: "Total products", value: PRODUCTS.length, icon: Boxes, change: "Catalog items" },
                { label: "Total orders", value: orders.length, icon: ShoppingBag, change: "Demo orders" },
                { label: "Wishlist items", value: wishlist.length, icon: Heart, change: "Customer interest" },
                { label: "Revenue", value: money(orders.reduce((sum, o) => sum + o.total, 0)), icon: TrendingUp, change: "Demo order value" },
              ].map((metric) => (
                <div key={metric.label} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">{metric.label}</span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <metric.icon size={17} />
                    </div>
                  </div>
                  <div className="mt-4 text-2xl font-black">{metric.value}</div>
                  <div className="mt-1 text-[10px] text-slate-400">{metric.change}</div>
                </div>
              ))}
            </div>

            {/* Admin modules */}
            <div className="mt-8 grid gap-5 lg:grid-cols-3">
              {[
                { icon: Package, title: "Product management", desc: "Catalog, product details, categories and pricing.", status: "Preview available" },
                { icon: Boxes, title: "Inventory management", desc: "Stock overview and warehouse inventory structure.", status: "Sample data" },
                { icon: Truck, title: "Shipping & delivery", desc: "Order fulfillment and delivery tracking workflow.", status: "Planned module" },
                { icon: UserRound, title: "Customer management", desc: "Customer profiles and shopping activity.", status: "Preview available" },
                { icon: Headphones, title: "Support & returns", desc: "Customer support tickets and return requests.", status: "Planned module" },
                { icon: LayoutDashboard, title: "Reports & analytics", desc: "Sales overview and business performance insights.", status: "Basic overview" },
              ].map((module) => (
                <div key={module.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <module.icon size={21} />
                  </div>
                  <h3 className="mt-4 font-black">{module.title}</h3>
                  <p className="mt-2 min-h-10 text-xs leading-5 text-slate-500">{module.desc}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-[10px] font-bold text-slate-400">{module.status}</span>
                    <ChevronRight size={16} className="text-slate-400" />
                  </div>
                </div>
              ))}
            </div>

            {/* Product table */}
            <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-100 p-5">
                <div>
                  <h2 className="font-black">Product inventory</h2>
                  <p className="mt-1 text-xs text-slate-500">Sample catalog and stock overview</p>
                </div>
                <button
                  onClick={() => setView("store")}
                  className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700"
                >
                  View store
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-5 py-4">Product</th>
                      <th className="px-5 py-4">Category</th>
                      <th className="px-5 py-4">Price</th>
                      <th className="px-5 py-4">Stock</th>
                      <th className="px-5 py-4">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PRODUCTS.map((product) => (
                      <tr key={product.id} className="border-t border-slate-100">
                        <td className="px-5 py-3 font-bold">{product.name}</td>
                        <td className="px-5 py-3 text-slate-500">{product.category}</td>
                        <td className="px-5 py-3 font-bold">{money(product.price)}</td>
                        <td className="px-5 py-3">{product.stock}</td>
                        <td className="px-5 py-3">
                          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                            Active
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent orders */}
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-black">Recent orders</h2>
              {orders.length === 0 ? (
                <p className="mt-4 rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                  No demo orders have been placed yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {orders.slice(0, 5).map((order) => (
                    <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4">
                      <div>
                        <div className="text-sm font-bold">{order.id}</div>
                        <div className="mt-1 text-xs text-slate-400">
                          {order.customer.name || "Guest customer"} · {order.date}
                        </div>
                      </div>
                      <div className="text-sm font-black">{money(order.total)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={resetDemo}
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-3 text-xs font-bold text-rose-600 hover:bg-rose-50"
            >
              <Trash2 size={15} /> Reset demo data
            </button>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-5 py-8 sm:flex-row sm:items-center lg:px-8">
          <div>
            <div className="text-lg font-black">
              ShopMate<span className="text-indigo-600">.</span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              A modern single-retailer e-commerce platform.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-xs font-semibold text-slate-500">
            <button onClick={() => setView("store")} className="hover:text-indigo-600">Store</button>
            <button onClick={() => setView("account")} className="hover:text-indigo-600">Customer portal</button>
            <button onClick={() => setView("admin")} className="hover:text-indigo-600">Admin portal</button>
          </div>
          <p className="text-[10px] text-slate-400">
            © 2026 ShopMate Commerce · Demo prototype
          </p>
        </div>
      </footer>

      {/* CART DRAWER */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-sm">
          <button
            className="absolute inset-0 cursor-default"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
          />
          <aside className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-xl font-black">Your cart</h2>
                <p className="mt-1 text-xs text-slate-400">{cartCount} items</p>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                    <ShoppingBag size={29} />
                  </div>
                  <h3 className="mt-4 font-black">Your cart is empty</h3>
                  <p className="mt-2 text-sm text-slate-500">Add something you love.</p>
                  <button
                    onClick={() => {
                      setCartOpen(false);
                      setView("store");
                    }}
                    className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white"
                  >
                    Explore products
                  </button>
                </div>
              ) : (
                cart.map((item) => {
                  const product = PRODUCTS.find((p) => p.id === item.id);
                  if (!product) return null;
                  return (
                    <div key={item.id} className="flex gap-3 border-b border-slate-100 pb-4">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-20 w-20 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold">{product.name}</div>
                        <div className="mt-1 text-sm font-black text-indigo-600">{money(product.price)}</div>
                        <div className="mt-3 flex items-center gap-3">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100"
                          >
                            <Minus size={13} />
                          </button>
                          <span className="text-xs font-bold">{item.qty}</span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            disabled={item.qty >= product.stock}
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 disabled:opacity-40"
                          >
                            <Plus size={13} />
                          </button>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="ml-auto text-slate-400 hover:text-rose-500"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-slate-100 p-5">
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Subtotal</span>
                  <span>{money(subtotal)}</span>
                </div>
                <div className="mt-2 flex justify-between text-sm text-slate-500">
                  <span>Shipping</span>
                  <span className="font-bold text-emerald-600">Calculated in demo</span>
                </div>
                <div className="mt-4 flex justify-between border-t border-slate-100 pt-4 text-lg font-black">
                  <span>Total</span>
                  <span>{money(subtotal)}</span>
                </div>
                <button
                  onClick={() => {
                    setCartOpen(false);
                    setCheckoutOpen(true);
                  }}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-4 text-sm font-black text-white transition hover:bg-indigo-700"
                >
                  Continue to checkout <ArrowRight size={17} />
                </button>
                <p className="mt-3 text-center text-[10px] text-slate-400">
                  Demo checkout only. No real payment will be processed.
                </p>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* CHECKOUT MODAL */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-black uppercase tracking-widest text-indigo-600">Demo checkout</div>
                <h2 className="mt-2 text-2xl font-black">Delivery details</h2>
              </div>
              <button
                onClick={() => setCheckoutOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={placeDemoOrder} className="mt-6 space-y-4">
              <label className="block text-xs font-bold text-slate-600">
                Full name
                <input
                  required
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  placeholder="Your full name"
                  className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm font-normal outline-none focus:border-indigo-400"
                />
              </label>
              <label className="block text-xs font-bold text-slate-600">
                Email address
                <input
                  required
                  type="email"
                  value={customer.email}
                  onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                  placeholder="you@example.com"
                  className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm font-normal outline-none focus:border-indigo-400"
                />
              </label>
              <label className="block text-xs font-bold text-slate-600">
                Delivery address
                <textarea
                  required
                  rows={3}
                  value={customer.address}
                  onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                  placeholder="House, road, area, city"
                  className="mt-2 w-full rounded-xl border border-slate-200 p-4 text-sm font-normal outline-none focus:border-indigo-400"
                />
              </label>

              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Order total</span>
                  <span className="text-lg font-black text-slate-950">{money(subtotal)}</span>
                </div>
                <p className="mt-2 text-[10px] text-slate-400">
                  This is a simulated order. No payment or real shipment is created.
                </p>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-4 text-sm font-black text-white hover:bg-indigo-700"
              >
                <CheckCircle2 size={17} /> Place demo order
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-bold text-white shadow-2xl">
          <CheckCircle2 size={17} className="text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}
