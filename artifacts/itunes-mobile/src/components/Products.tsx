import { useState, useEffect } from "react";
import { Search, Star, X, ChevronRight, Info, ShoppingCart, Camera } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/dialog";
import { products as staticProducts, type Product } from "../data/products";

async function fetchProducts(): Promise<Product[]> {
  const res = await fetch("/api/products");
  if (!res.ok) throw new Error("API unavailable");
  return res.json();
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > 3 * 1024 * 1024) { reject(new Error("Max 3 MB")); return; }
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

export function Products() {
  const [activeTab, setActiveTab] = useState("Latest Launches");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isAdmin, setIsAdmin] = useState(() => !!localStorage.getItem("admin_token"));
  const qc = useQueryClient();

  const { data: apiProducts } = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
    retry: 1,
  });

  const allProducts = apiProducts ?? staticProducts;

  useEffect(() => {
    const onLogin = () => setIsAdmin(true);
    const onLogout = () => setIsAdmin(false);
    window.addEventListener("itunes:admin-login", onLogin);
    window.addEventListener("itunes:admin-logout", onLogout);
    return () => {
      window.removeEventListener("itunes:admin-login", onLogin);
      window.removeEventListener("itunes:admin-logout", onLogout);
    };
  }, []);

  const categories = ["Latest Launches", "Best Sellers", "Exclusive Offers"];

  const filteredProducts = allProducts.filter((p) => {
    const matchesTab = p.category === activeTab;
    const matchesSearch =
      p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.model.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  async function handleAdminImageChange(productId: string, file: File) {
    try {
      const imageData = await fileToBase64(file);
      const token = localStorage.getItem("admin_token") || "";
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ image: imageData }),
      });
      if (!res.ok) throw new Error("Update failed");
      qc.invalidateQueries({ queryKey: ["products"] });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update image");
    }
  }

  return (
    <section id="phones" className="py-20 bg-background relative">
      <div className="container mx-auto px-4 md:px-6">

        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12">
          <div>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Our Collection</h2>
            <p className="text-muted-foreground">Discover the finest smartphones engineered for excellence.</p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <input
              type="search"
              placeholder="Search brand or model..."
              className="w-full bg-card/50 border border-white/10 rounded-full py-3 pl-10 pr-4 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all backdrop-blur-md"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <Tabs defaultValue="Latest Launches" className="w-full mb-12" onValueChange={setActiveTab}>
          <TabsList className="bg-card/50 border border-white/10 p-1 h-auto flex flex-wrap md:inline-flex rounded-xl">
            {categories.map((cat) => (
              <TabsTrigger
                key={cat}
                value={cat}
                className="rounded-lg px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-muted-foreground transition-all"
              >
                {cat}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="group relative rounded-2xl overflow-hidden border border-white/10 hover:border-primary/40 transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_10px_40px_rgba(0,180,255,0.2)] min-h-[420px] flex flex-col justify-end"
              >
                {/* Background image */}
                <img
                  src={product.image}
                  alt={product.model}
                  className="absolute inset-0 w-full h-full object-cover object-center scale-100 group-hover:scale-110 transition-transform duration-700"
                />

                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/10 group-hover:from-black/98 transition-all duration-300" />

                {/* Top badges */}
                <div className="absolute top-3 left-3 right-3 flex justify-between z-10">
                  <Badge className="bg-primary/30 text-primary border-primary/30 backdrop-blur-md text-xs">
                    {product.discount}% OFF
                  </Badge>
                  {product.availability !== "In Stock" && (
                    <Badge variant="outline" className="border-orange-500/50 text-orange-400 bg-orange-500/10 backdrop-blur-md text-xs">
                      {product.availability}
                    </Badge>
                  )}
                </div>

                {/* Admin photo change button */}
                {isAdmin && (
                  <label
                    className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-yellow-500/80 hover:bg-yellow-500 flex items-center justify-center cursor-pointer transition-all"
                    title="Change product photo"
                  >
                    <Camera className="w-4 h-4 text-black" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleAdminImageChange(product.id, f);
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}

                {/* Card content */}
                <div className="relative z-10 p-5 backdrop-blur-[2px]">
                  <div className="flex items-center gap-1 mb-1">
                    <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium text-white">{product.rating}</span>
                    <span className="text-xs text-white/50">({product.reviewCount})</span>
                  </div>

                  <div className="text-xs text-primary font-bold uppercase tracking-widest mb-0.5">{product.brand}</div>
                  <h3 className="text-lg font-bold text-white mb-2 line-clamp-1">{product.model}</h3>

                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/70 border border-white/10">{product.ram}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/70 border border-white/10">{product.storage.split(",")[0]}</span>
                  </div>

                  <div className="flex items-end justify-between mb-3">
                    <div>
                      <div className="text-xs text-white/40 line-through">₹{product.originalPrice.toLocaleString("en-IN")}</div>
                      <div className="text-xl font-bold text-gradient">₹{product.price.toLocaleString("en-IN")}</div>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="rounded-full bg-white/10 hover:bg-primary/20 hover:text-primary border border-white/15 backdrop-blur-md"
                      onClick={() => setSelectedProduct(product)}
                    >
                      <Info className="w-4 h-4" />
                    </Button>
                  </div>

                  <Button
                    className="w-full h-10 font-bold rounded-xl bg-primary hover:bg-primary/80 text-white shadow-[0_0_15px_rgba(0,180,255,0.3)] hover:shadow-[0_0_25px_rgba(0,180,255,0.5)] transition-all"
                    onClick={() => {
                      window.dispatchEvent(new CustomEvent("itunes:book-product", { detail: { productId: product.id } }));
                      setTimeout(() => document.getElementById("book-now")?.scrollIntoView({ behavior: "smooth" }), 50);
                    }}
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Buy Now
                  </Button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-20">
            <h3 className="text-2xl font-bold text-muted-foreground mb-2">No products found</h3>
            <p className="text-sm text-muted-foreground">Try adjusting your search criteria</p>
          </div>
        )}

        {/* Product Detail Dialog */}
        <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
          <DialogContent className="max-w-4xl bg-card border-white/10 p-0 overflow-hidden gap-0 rounded-2xl h-[90vh] md:h-auto flex flex-col">
            {selectedProduct && (
              <div className="flex flex-col md:flex-row h-full">
                <div className="w-full md:w-1/2 bg-gradient-to-b from-white/5 to-transparent p-8 flex flex-col items-center justify-center relative min-h-[300px] md:min-h-0">
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.model}
                    className="w-3/4 h-auto max-h-[400px] object-contain drop-shadow-2xl"
                  />
                  <div className="flex gap-3 mt-8">
                    {selectedProduct.thumbnails.map((thumb, idx) => (
                      <div key={idx} className="w-16 h-16 rounded-xl border border-white/20 bg-background/50 p-2 cursor-pointer hover:border-primary transition-colors">
                        <img src={thumb} alt="Thumbnail" className="w-full h-full object-contain" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col bg-background/50 h-full max-h-[90vh] overflow-y-auto">
                  <div className="mb-6">
                    <div className="flex justify-between items-start mb-2">
                      <Badge className="bg-primary/20 text-primary border-none">{selectedProduct.brand}</Badge>
                      <DialogClose asChild>
                        <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 -mt-2 -mr-2"><X className="h-4 w-4" /></Button>
                      </DialogClose>
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-2">{selectedProduct.model}</h2>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                        <span className="font-medium text-white">{selectedProduct.rating}</span>
                        <span className="text-muted-foreground">({selectedProduct.reviewCount} Reviews)</span>
                      </div>
                      <span className="text-muted-foreground">•</span>
                      <span className={selectedProduct.availability === "In Stock" ? "text-green-400" : "text-orange-400"}>
                        {selectedProduct.availability}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-end gap-3 mb-8">
                    <span className="text-4xl font-bold text-gradient">₹{selectedProduct.price.toLocaleString("en-IN")}</span>
                    <span className="text-lg text-muted-foreground line-through mb-1">₹{selectedProduct.originalPrice.toLocaleString("en-IN")}</span>
                  </div>

                  <div className="space-y-6 flex-1">
                    <div>
                      <h4 className="text-sm font-semibold text-white mb-3">Key Features</h4>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {selectedProduct.features.map((f) => (
                          <li key={f} className="text-sm text-muted-foreground flex items-center gap-2">
                            <ChevronRight className="w-3 h-3 text-primary" /> {f}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold text-white mb-3">Available Colours</h4>
                      <div className="flex gap-2 flex-wrap">
                        {selectedProduct.colors.map((c) => (
                          <Badge key={c} variant="outline" className="border-white/20 bg-background/50">{c}</Badge>
                        ))}
                      </div>
                    </div>

                    <div className="bg-card/40 border border-white/5 rounded-xl p-4 space-y-3">
                      <div className="flex justify-between text-sm"><span className="text-muted-foreground">RAM</span><span className="text-white font-medium">{selectedProduct.ram}</span></div>
                      <div className="flex justify-between text-sm"><span className="text-muted-foreground">Storage</span><span className="text-white font-medium">{selectedProduct.storage}</span></div>
                      <div className="flex justify-between text-sm"><span className="text-muted-foreground">Battery</span><span className="text-white font-medium">{selectedProduct.battery}</span></div>
                      <div className="flex justify-between text-sm"><span className="text-muted-foreground">Camera</span><span className="text-white font-medium text-right max-w-[60%]">{selectedProduct.camera}</span></div>
                      <div className="flex justify-between text-sm"><span className="text-muted-foreground">OS</span><span className="text-white font-medium">{selectedProduct.os}</span></div>
                    </div>
                  </div>

                  <div className="pt-6 mt-auto">
                    <Button
                      className="w-full h-14 text-lg rounded-xl"
                      onClick={() => {
                        setSelectedProduct(null);
                        window.dispatchEvent(new CustomEvent("itunes:book-product", { detail: { productId: selectedProduct.id } }));
                        setTimeout(() => document.getElementById("book-now")?.scrollIntoView({ behavior: "smooth" }), 100);
                      }}
                    >
                      Book Now
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

      </div>
    </section>
  );
}
