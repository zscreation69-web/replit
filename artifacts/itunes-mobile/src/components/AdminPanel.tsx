import { useState, useEffect } from "react";
import { X, Lock, Pencil, Trash2, Plus, Camera, CheckCircle, AlertCircle, Loader2, Database, LogOut, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQueryClient } from "@tanstack/react-query";

interface ApiProduct {
  id: string;
  brand: string;
  model: string;
  price: number;
  originalPrice: number;
  discount: number;
  image: string;
  availability: string;
  category: string;
  ram: string;
  storage: string;
  battery: string;
  camera: string;
  os: string;
  colors: string[];
  features: string[];
  has5g: boolean;
  weight: string;
  rating: number;
  reviewCount: number;
}

type Screen = "login" | "dashboard" | "form";

async function adminFetch(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem("admin_token") || "";
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers as Record<string, string>),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || "Request failed");
  return data;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > 3 * 1024 * 1024) {
      reject(new Error("Image must be under 3 MB"));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const EMPTY_FORM = {
  brand: "",
  model: "",
  price: "",
  originalPrice: "",
  discount: "",
  image: "",
  availability: "In Stock",
  category: "Latest Launches",
  ram: "",
  storage: "",
  battery: "",
  camera: "",
  os: "",
  has5g: true,
  weight: "",
  colorsText: "",
  featuresText: "",
};

export function AdminPanel({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [screen, setScreen] = useState<Screen>(() =>
    localStorage.getItem("admin_token") ? "dashboard" : "login"
  );
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ApiProduct | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formSaving, setFormSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  function showToast(type: "success" | "error", msg: string) {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  }

  async function loadProducts() {
    setProductsLoading(true);
    try {
      const data = await adminFetch("/products");
      setProducts(data as ApiProduct[]);
    } catch {
      showToast("error", "Could not load products");
    } finally {
      setProductsLoading(false);
    }
  }

  useEffect(() => {
    if (screen === "dashboard") loadProducts();
  }, [screen]);

  async function handleLogin() {
    setLoginLoading(true);
    setLoginError("");
    try {
      const { token } = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      }).then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Invalid password");
        return d;
      });
      localStorage.setItem("admin_token", token as string);
      window.dispatchEvent(new Event("itunes:admin-login"));
      setScreen("dashboard");
    } catch (err: unknown) {
      setLoginError(err instanceof Error ? err.message : "Invalid password");
    } finally {
      setLoginLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("admin_token");
    window.dispatchEvent(new Event("itunes:admin-logout"));
    setScreen("login");
    setPassword("");
  }

  async function handleSeed() {
    setSeeding(true);
    try {
      const { seeded } = await adminFetch("/admin/seed", { method: "POST" }) as { seeded: number };
      showToast("success", `${seeded} default products loaded to database`);
      await loadProducts();
      qc.invalidateQueries({ queryKey: ["products"] });
    } catch (err: unknown) {
      showToast("error", err instanceof Error ? err.message : "Seed failed");
    } finally {
      setSeeding(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this product permanently?")) return;
    try {
      await adminFetch(`/admin/products/${id}`, { method: "DELETE" });
      showToast("success", "Product deleted");
      await loadProducts();
      qc.invalidateQueries({ queryKey: ["products"] });
    } catch (err: unknown) {
      showToast("error", err instanceof Error ? err.message : "Delete failed");
    }
  }

  async function handleQuickImageChange(productId: string, file: File) {
    try {
      const imageData = await fileToBase64(file);
      await adminFetch(`/admin/products/${productId}`, {
        method: "PUT",
        body: JSON.stringify({ image: imageData }),
      });
      showToast("success", "Photo updated");
      await loadProducts();
      qc.invalidateQueries({ queryKey: ["products"] });
    } catch (err: unknown) {
      showToast("error", err instanceof Error ? err.message : "Photo update failed");
    }
  }

  function openEdit(p: ApiProduct) {
    setEditingProduct(p);
    setForm({
      brand: p.brand,
      model: p.model,
      price: String(p.price),
      originalPrice: String(p.originalPrice),
      discount: String(p.discount),
      image: p.image,
      availability: p.availability,
      category: p.category,
      ram: p.ram,
      storage: p.storage,
      battery: p.battery,
      camera: p.camera,
      os: p.os,
      has5g: p.has5g,
      weight: p.weight,
      colorsText: p.colors.join(", "),
      featuresText: p.features.join(", "),
    });
    setScreen("form");
  }

  function openAdd() {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setScreen("form");
  }

  async function handleFormImageUpload(file: File) {
    try {
      const data = await fileToBase64(file);
      setForm((f) => ({ ...f, image: data }));
    } catch (err: unknown) {
      showToast("error", err instanceof Error ? err.message : "Image failed");
    }
  }

  async function handleSaveForm() {
    if (!form.brand || !form.model || !form.price) {
      showToast("error", "Brand, Model and Price are required");
      return;
    }
    setFormSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        originalPrice: Number(form.originalPrice) || Number(form.price),
        discount: Number(form.discount) || 0,
        colors: form.colorsText.split(",").map((s) => s.trim()).filter(Boolean),
        features: form.featuresText.split(",").map((s) => s.trim()).filter(Boolean),
        thumbnails: form.image ? [form.image] : [],
      };
      if (editingProduct) {
        await adminFetch(`/admin/products/${editingProduct.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showToast("success", "Product updated");
      } else {
        await adminFetch("/admin/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("success", "New product added");
      }
      await loadProducts();
      qc.invalidateQueries({ queryKey: ["products"] });
      setScreen("dashboard");
    } catch (err: unknown) {
      showToast("error", err instanceof Error ? err.message : "Save failed");
    } finally {
      setFormSaving(false);
    }
  }

  const F = (field: keyof typeof form) => ({
    value: String(form[field] ?? ""),
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value })),
  });

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-[#0d1421] border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden">

        {/* Toast */}
        {toast && (
          <div className={`absolute top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium shadow-xl ${toast.type === "success" ? "bg-green-500/20 border border-green-500/40 text-green-300" : "bg-red-500/20 border border-red-500/40 text-red-300"}`}>
            {toast.type === "success" ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {toast.msg}
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5 shrink-0">
          <div className="flex items-center gap-3">
            {screen !== "login" && screen !== "dashboard" && (
              <Button variant="ghost" size="icon" onClick={() => setScreen("dashboard")} className="hover:bg-white/10 rounded-full">
                <X className="w-4 h-4" />
              </Button>
            )}
            <Lock className="w-5 h-5 text-primary" />
            <span className="font-bold text-white text-lg">
              {screen === "login" ? "Admin Access" : screen === "form" ? (editingProduct ? "Edit Product" : "Add New Product") : "Admin Dashboard"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {screen === "dashboard" && (
              <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground hover:text-white gap-1">
                <LogOut className="w-4 h-4" /> Logout
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={onClose} className="hover:bg-white/10 rounded-full">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">

          {/* LOGIN */}
          {screen === "login" && (
            <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
              <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mb-6">
                <Lock className="w-10 h-10 text-primary" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Shop Owner Access</h2>
              <p className="text-muted-foreground text-sm mb-8 text-center max-w-sm">Enter the admin password to manage products, update photos, and add new phones to the catalogue.</p>
              <div className="w-full max-w-sm space-y-4">
                <Input
                  type="password"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  className="bg-white/5 border-white/15 focus:border-primary text-white h-12 text-center text-lg tracking-widest"
                />
                {loginError && <p className="text-red-400 text-sm text-center">{loginError}</p>}
                <Button onClick={handleLogin} disabled={loginLoading || !password} className="w-full h-12 text-base font-bold">
                  {loginLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Lock className="w-4 h-4 mr-2" />}
                  {loginLoading ? "Verifying..." : "Login"}
                </Button>
              </div>
            </div>
          )}

          {/* DASHBOARD */}
          {screen === "dashboard" && (
            <div className="p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div>
                  <p className="text-muted-foreground text-sm">{products.length} products in database</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Button variant="outline" size="sm" onClick={handleSeed} disabled={seeding} className="border-white/15 bg-transparent hover:bg-white/10 text-white gap-2">
                    {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
                    {seeding ? "Loading..." : "Load Default Products"}
                  </Button>
                  <Button size="sm" onClick={openAdd} className="gap-2">
                    <Plus className="w-4 h-4" /> Add New Phone
                  </Button>
                </div>
              </div>

              {productsLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-20 space-y-4">
                  <p className="text-muted-foreground">No products yet.</p>
                  <Button variant="outline" onClick={handleSeed} disabled={seeding} className="border-white/15 bg-transparent hover:bg-white/10 text-white gap-2">
                    <Database className="w-4 h-4" /> Load 15 Default Products
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {products.map((p) => (
                    <div key={p.id} className="flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/15 transition-all group">
                      <div className="relative w-14 h-14 shrink-0 rounded-lg overflow-hidden bg-white/5">
                        <img src={p.image} alt={p.model} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/56x56/0d1421/00b4ff?text=${encodeURIComponent(p.brand[0])}`; }} />
                        <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer" title="Change photo">
                          <Camera className="w-4 h-4 text-white" />
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleQuickImageChange(p.id, f); e.target.value = ""; }} />
                        </label>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs text-primary font-bold uppercase">{p.brand}</span>
                          <span className="text-xs text-muted-foreground">{p.category}</span>
                        </div>
                        <p className="text-white font-semibold truncate">{p.model}</p>
                        <p className="text-sm text-muted-foreground">₹{p.price.toLocaleString("en-IN")} &nbsp;·&nbsp; {p.availability}</p>
                      </div>

                      <div className="flex gap-1.5 shrink-0">
                        <Button size="icon" variant="ghost" onClick={() => openEdit(p)} className="hover:bg-primary/20 hover:text-primary rounded-lg h-8 w-8">
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => handleDelete(p.id)} className="hover:bg-red-500/20 hover:text-red-400 rounded-lg h-8 w-8">
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ADD / EDIT FORM */}
          {screen === "form" && (
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Left column */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider">Basic Info</h3>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Brand *</label>
                      <Input {...F("brand")} placeholder="Apple" className="bg-white/5 border-white/10 focus:border-primary text-white" />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">OS</label>
                      <Input {...F("os")} placeholder="iOS 18" className="bg-white/5 border-white/10 focus:border-primary text-white" />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Model Name *</label>
                    <Input {...F("model")} placeholder="iPhone 16 Pro Max" className="bg-white/5 border-white/10 focus:border-primary text-white" />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Price (₹) *</label>
                      <Input {...F("price")} type="number" placeholder="134900" className="bg-white/5 border-white/10 focus:border-primary text-white" />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Original (₹)</label>
                      <Input {...F("originalPrice")} type="number" placeholder="144900" className="bg-white/5 border-white/10 focus:border-primary text-white" />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Discount %</label>
                      <Input {...F("discount")} type="number" placeholder="7" className="bg-white/5 border-white/10 focus:border-primary text-white" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Category</label>
                      <select {...F("category")} className="w-full bg-white/5 border border-white/10 focus:border-primary text-white text-sm rounded-md px-3 py-2 outline-none">
                        <option value="Latest Launches">Latest Launches</option>
                        <option value="Best Sellers">Best Sellers</option>
                        <option value="Exclusive Offers">Exclusive Offers</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Availability</label>
                      <select {...F("availability")} className="w-full bg-white/5 border border-white/10 focus:border-primary text-white text-sm rounded-md px-3 py-2 outline-none">
                        <option value="In Stock">In Stock</option>
                        <option value="Limited Stock">Limited Stock</option>
                        <option value="Out of Stock">Out of Stock</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">RAM</label>
                      <Input {...F("ram")} placeholder="8GB" className="bg-white/5 border-white/10 focus:border-primary text-white" />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Storage</label>
                      <Input {...F("storage")} placeholder="256GB, 512GB" className="bg-white/5 border-white/10 focus:border-primary text-white" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Battery</label>
                      <Input {...F("battery")} placeholder="4422 mAh" className="bg-white/5 border-white/10 focus:border-primary text-white" />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Camera</label>
                      <Input {...F("camera")} placeholder="48MP + 12MP" className="bg-white/5 border-white/10 focus:border-primary text-white" />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Colours (comma separated)</label>
                    <Input {...F("colorsText")} placeholder="Black, White, Blue" className="bg-white/5 border-white/10 focus:border-primary text-white" />
                  </div>

                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Key Features (comma separated)</label>
                    <Input {...F("featuresText")} placeholder="A18 Pro Chip, ProMotion, USB-C" className="bg-white/5 border-white/10 focus:border-primary text-white" />
                  </div>
                </div>

                {/* Right column — image */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider">Product Photo</h3>

                  <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-white/5 border-2 border-dashed border-white/15 flex items-center justify-center">
                    {form.image ? (
                      <>
                        <img src={form.image} alt="Preview" className="absolute inset-0 w-full h-full object-contain p-4" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                          <label className="cursor-pointer bg-primary/80 hover:bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                            <Camera className="w-4 h-4" /> Change Photo
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFormImageUpload(f); }} />
                          </label>
                        </div>
                      </>
                    ) : (
                      <label className="flex flex-col items-center gap-3 cursor-pointer p-8 text-center">
                        <Upload className="w-12 h-12 text-muted-foreground" />
                        <span className="text-white font-medium">Upload Photo</span>
                        <span className="text-xs text-muted-foreground">Click to browse · Max 3 MB</span>
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFormImageUpload(f); }} />
                      </label>
                    )}
                  </div>

                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Or paste an image URL</label>
                    <Input
                      value={form.image.startsWith("data:") ? "" : form.image}
                      onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                      placeholder="https://example.com/phone.jpg"
                      className="bg-white/5 border-white/10 focus:border-primary text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-8 pt-6 border-t border-white/10">
                <Button variant="outline" onClick={() => setScreen("dashboard")} className="border-white/15 bg-transparent hover:bg-white/10 text-white flex-1">
                  Cancel
                </Button>
                <Button onClick={handleSaveForm} disabled={formSaving} className="flex-1 font-bold">
                  {formSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {formSaving ? "Saving..." : editingProduct ? "Update Product" : "Add Product"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
