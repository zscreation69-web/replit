import { useState } from "react";
import { Search, Star, ShoppingBag, X, ChevronRight, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { products, Product } from "../data/products";

export function Products() {
  const [activeTab, setActiveTab] = useState("Latest Launches");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const categories = ["Latest Launches", "Best Sellers", "Exclusive Offers"];

  const filteredProducts = products.filter((p) => {
    const matchesTab = p.category === activeTab;
    const matchesSearch = 
      p.brand.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.model.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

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
                className="group glass-card rounded-2xl p-5 flex flex-col hover:-translate-y-2 hover:shadow-[0_10px_30px_rgba(0,180,255,0.15)] border-white/5 hover:border-primary/30 transition-all duration-300"
              >
                <div className="relative w-full aspect-square mb-6 overflow-hidden rounded-xl bg-gradient-to-b from-white/5 to-transparent flex items-center justify-center p-4">
                  <Badge className="absolute top-2 left-2 bg-primary/20 text-primary border-primary/20 backdrop-blur-md">
                    {product.discount}% OFF
                  </Badge>
                  {product.availability !== 'In Stock' && (
                    <Badge variant="outline" className="absolute top-2 right-2 border-orange-500/50 text-orange-400 bg-orange-500/10 backdrop-blur-md">
                      {product.availability}
                    </Badge>
                  )}
                  <img 
                    src={product.image} 
                    alt={product.model} 
                    className="w-full h-full object-contain drop-shadow-xl group-hover:scale-110 transition-transform duration-500"
                  />
                </div>

                <div className="flex-1 flex flex-col">
                  <div className="flex items-center gap-1 mb-2">
                    <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                    <span className="text-sm font-medium">{product.rating}</span>
                    <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
                  </div>
                  
                  <div className="text-xs text-primary font-bold uppercase tracking-wider mb-1">{product.brand}</div>
                  <h3 className="text-xl font-bold mb-2 line-clamp-1">{product.model}</h3>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="text-xs px-2 py-1 rounded bg-white/5 text-muted-foreground">{product.ram}</span>
                    <span className="text-xs px-2 py-1 rounded bg-white/5 text-muted-foreground">{product.storage.split(',')[0]}</span>
                  </div>

                  <div className="mt-auto pt-4 flex items-center justify-between border-t border-white/10">
                    <div>
                      <div className="text-xs text-muted-foreground line-through">₹{product.originalPrice.toLocaleString('en-IN')}</div>
                      <div className="text-lg font-bold text-gradient">₹{product.price.toLocaleString('en-IN')}</div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button size="icon" variant="ghost" className="rounded-full hover:bg-white/10 hover:text-primary border border-white/10" onClick={() => setSelectedProduct(product)}>
                        <Info className="w-4 h-4" />
                      </Button>
                      <Button size="icon" className="rounded-full bg-white text-black hover:bg-gray-200" onClick={() => {
                        document.getElementById("book-now")?.scrollIntoView({ behavior: "smooth" });
                      }}>
                        <ShoppingBag className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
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
              <>
                <div className="flex flex-col md:flex-row h-full">
                  {/* Left: Image Gallery */}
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
                  
                  {/* Right: Details */}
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
                        <span className={selectedProduct.availability === 'In Stock' ? 'text-green-400' : 'text-orange-400'}>
                          {selectedProduct.availability}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-end gap-3 mb-8">
                      <span className="text-4xl font-bold text-gradient">₹{selectedProduct.price.toLocaleString('en-IN')}</span>
                      <span className="text-lg text-muted-foreground line-through mb-1">₹{selectedProduct.originalPrice.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="space-y-6 flex-1">
                      <div>
                        <h4 className="text-sm font-semibold text-white mb-3">Key Features</h4>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {selectedProduct.features.map(f => (
                            <li key={f} className="text-sm text-muted-foreground flex items-center gap-2">
                              <ChevronRight className="w-3 h-3 text-primary" /> {f}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold text-white mb-3">Available Colours</h4>
                        <div className="flex gap-2">
                          {selectedProduct.colors.map(c => (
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
                      <Button className="w-full h-14 text-lg rounded-xl" onClick={() => {
                        setSelectedProduct(null);
                        setTimeout(() => document.getElementById("book-now")?.scrollIntoView({ behavior: "smooth" }), 100);
                      }}>
                        Book Offline
                      </Button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

      </div>
    </section>
  );
}
