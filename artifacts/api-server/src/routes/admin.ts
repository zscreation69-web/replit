import { Router } from "express";
import { db, productsTable, type NewDbProduct } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAdmin, signAdminToken, ADMIN_PASSWORD } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

router.post("/admin/login", async (req, res) => {
  const { password } = req.body as { password?: string };
  if (!password || password !== ADMIN_PASSWORD) {
    res.status(401).json({ error: "Invalid password" });
    return;
  }
  res.json({ token: signAdminToken() });
});

router.post("/admin/products", requireAdmin, async (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const id = (body.id as string) || `product-${Date.now()}`;
    await db.insert(productsTable).values({
      id,
      brand: (body.brand as string) || "",
      model: (body.model as string) || "",
      image: (body.image as string) || "",
      thumbnails: Array.isArray(body.thumbnails) ? JSON.stringify(body.thumbnails) : "[]",
      storage: (body.storage as string) || "",
      ram: (body.ram as string) || "",
      battery: (body.battery as string) || "",
      camera: (body.camera as string) || "",
      rating: String(body.rating ?? "4.5"),
      reviewCount: (body.reviewCount as number) || 0,
      originalPrice: (body.originalPrice as number) || (body.price as number) || 0,
      price: (body.price as number) || 0,
      discount: (body.discount as number) || 0,
      availability: (body.availability as string) || "In Stock",
      colors: Array.isArray(body.colors) ? JSON.stringify(body.colors) : "[]",
      os: (body.os as string) || "",
      has5g: (body.has5g as boolean) ?? true,
      weight: (body.weight as string) || "",
      features: Array.isArray(body.features) ? JSON.stringify(body.features) : "[]",
      category: (body.category as string) || "Latest Launches",
    });
    res.status(201).json({ id });
  } catch (err) {
    logger.error(err, "Failed to create product");
    res.status(500).json({ error: "Failed to create product" });
  }
});

router.put("/admin/products/:id", requireAdmin, async (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const updates: Record<string, unknown> = {};
    const fields = ["brand", "model", "image", "storage", "ram", "battery", "camera", "os", "availability", "category", "weight"] as const;
    for (const f of fields) {
      if (body[f] !== undefined) updates[f] = body[f];
    }
    if (body.price !== undefined) updates.price = body.price;
    if (body.originalPrice !== undefined) updates.originalPrice = body.originalPrice;
    if (body.discount !== undefined) updates.discount = body.discount;
    if (body.rating !== undefined) updates.rating = String(body.rating);
    if (body.reviewCount !== undefined) updates.reviewCount = body.reviewCount;
    if (body.has5g !== undefined) updates.has5g = body.has5g;
    if (Array.isArray(body.colors)) updates.colors = JSON.stringify(body.colors);
    if (Array.isArray(body.features)) updates.features = JSON.stringify(body.features);
    if (Array.isArray(body.thumbnails)) updates.thumbnails = JSON.stringify(body.thumbnails);

    await db.update(productsTable).set(updates).where(eq(productsTable.id, req.params.id));
    res.json({ success: true });
  } catch (err) {
    logger.error(err, "Failed to update product");
    res.status(500).json({ error: "Failed to update product" });
  }
});

router.delete("/admin/products/:id", requireAdmin, async (req, res) => {
  try {
    await db.delete(productsTable).where(eq(productsTable.id, req.params.id));
    res.json({ success: true });
  } catch (err) {
    logger.error(err, "Failed to delete product");
    res.status(500).json({ error: "Failed to delete product" });
  }
});

const ph = (label: string) =>
  `https://placehold.co/400x500/0d1421/00b4ff?text=${encodeURIComponent(label)}`;

const SEED_PRODUCTS: NewDbProduct[] = [
  { id: "iphone-16", brand: "Apple", model: "iPhone 16 Pro Max", image: "/images/product-iphone16.png", thumbnails: JSON.stringify(["/images/product-iphone16.png", ph("Side"), ph("Back")]), storage: "256GB, 512GB, 1TB", ram: "8GB", battery: "4422 mAh", camera: "48MP + 12MP + 12MP", rating: "4.9", reviewCount: 1250, originalPrice: 144900, price: 134900, discount: 7, availability: "In Stock", colors: JSON.stringify(["Titanium Black", "Titanium White", "Natural Titanium"]), os: "iOS 18", has5g: true, weight: "227g", features: JSON.stringify(["A18 Pro Chip", "Grade 5 Titanium", "ProMotion Display"]), category: "Latest Launches" },
  { id: "s24-ultra", brand: "Samsung", model: "Galaxy S24 Ultra", image: "/images/product-s24ultra.png", thumbnails: JSON.stringify(["/images/product-s24ultra.png", ph("S Pen"), ph("Back")]), storage: "256GB, 512GB", ram: "12GB", battery: "5000 mAh", camera: "200MP + 50MP + 12MP + 10MP", rating: "4.8", reviewCount: 980, originalPrice: 129999, price: 119999, discount: 8, availability: "In Stock", colors: JSON.stringify(["Titanium Gray", "Titanium Black", "Titanium Violet"]), os: "Android 14", has5g: true, weight: "232g", features: JSON.stringify(["Galaxy AI", "S Pen Included", "Gorilla Armor Glass"]), category: "Best Sellers" },
  { id: "oneplus-13", brand: "OnePlus", model: "OnePlus 13", image: "/images/product-oneplus13.png", thumbnails: JSON.stringify(["/images/product-oneplus13.png", ph("Side"), ph("Camera")]), storage: "256GB, 512GB", ram: "12GB, 16GB", battery: "5400 mAh", camera: "50MP + 50MP + 64MP", rating: "4.7", reviewCount: 450, originalPrice: 69999, price: 64999, discount: 7, availability: "Limited Stock", colors: JSON.stringify(["Silky Black", "Flowy Emerald"]), os: "OxygenOS 15", has5g: true, weight: "220g", features: JSON.stringify(["Snapdragon 8 Gen 4", "100W Fast Charging", "Hasselblad Camera"]), category: "Latest Launches" },
  { id: "pixel-9", brand: "Google", model: "Pixel 9 Pro", image: "/images/product-pixel9.png", thumbnails: JSON.stringify(["/images/product-pixel9.png", ph("Side"), ph("Back")]), storage: "128GB, 256GB", ram: "12GB", battery: "4700 mAh", camera: "50MP + 48MP + 48MP", rating: "4.6", reviewCount: 320, originalPrice: 106999, price: 99999, discount: 6, availability: "In Stock", colors: JSON.stringify(["Obsidian", "Porcelain", "Bay"]), os: "Android 15", has5g: true, weight: "213g", features: JSON.stringify(["Tensor G4", "Best-in-class AI", "Super Res Zoom"]), category: "Best Sellers" },
  { id: "iphone-15", brand: "Apple", model: "iPhone 15", image: "/images/product-iphone16.png", thumbnails: JSON.stringify(["/images/product-iphone16.png", ph("Side"), ph("Back")]), storage: "128GB, 256GB", ram: "6GB", battery: "3349 mAh", camera: "48MP + 12MP", rating: "4.8", reviewCount: 2100, originalPrice: 79900, price: 65999, discount: 17, availability: "In Stock", colors: JSON.stringify(["Black", "Blue", "Green", "Pink"]), os: "iOS 17", has5g: true, weight: "171g", features: JSON.stringify(["Dynamic Island", "A16 Bionic", "USB-C"]), category: "Exclusive Offers" },
  { id: "vivo-v40-pro", brand: "Vivo", model: "Vivo V40 Pro", image: ph("Vivo V40 Pro"), thumbnails: JSON.stringify([ph("Vivo V40 Pro"), ph("Side"), ph("Camera")]), storage: "256GB, 512GB", ram: "8GB, 12GB", battery: "5500 mAh", camera: "50MP + 50MP + 50MP", rating: "4.5", reviewCount: 280, originalPrice: 54999, price: 49999, discount: 9, availability: "In Stock", colors: JSON.stringify(["Ganges Blue", "Titanium Grey"]), os: "Funtouch OS 14", has5g: true, weight: "192g", features: JSON.stringify(["Zeiss Optics", "Aura Light", "Ultra Slim Design"]), category: "Latest Launches" },
  { id: "xiaomi-14", brand: "Xiaomi", model: "Xiaomi 14", image: "/images/product-xiaomi14.png", thumbnails: JSON.stringify(["/images/product-xiaomi14.png", ph("Side"), ph("Camera")]), storage: "512GB", ram: "12GB", battery: "4610 mAh", camera: "50MP + 50MP + 50MP", rating: "4.6", reviewCount: 150, originalPrice: 79999, price: 69999, discount: 12, availability: "Limited Stock", colors: JSON.stringify(["Black", "White", "Jade Green"]), os: "HyperOS", has5g: true, weight: "193g", features: JSON.stringify(["Leica Lens", "Snapdragon 8 Gen 3", "90W HyperCharge"]), category: "Best Sellers" },
  { id: "nothing-3", brand: "Nothing", model: "Nothing Phone (3)", image: ph("Nothing Phone 3"), thumbnails: JSON.stringify([ph("Nothing Phone 3"), ph("Glyph"), ph("Back")]), storage: "256GB", ram: "12GB", battery: "4900 mAh", camera: "50MP + 50MP", rating: "4.4", reviewCount: 190, originalPrice: 49999, price: 44999, discount: 10, availability: "In Stock", colors: JSON.stringify(["Dark Grey", "White"]), os: "Nothing OS 3.0", has5g: true, weight: "201g", features: JSON.stringify(["Glyph Interface", "Symmetrical Bezels", "Clean UI"]), category: "Latest Launches" },
  { id: "moto-edge-50-pro", brand: "Motorola", model: "Edge 50 Pro", image: ph("Moto Edge 50 Pro"), thumbnails: JSON.stringify([ph("Moto Edge 50 Pro"), ph("Side"), ph("Camera")]), storage: "256GB", ram: "8GB, 12GB", battery: "4500 mAh", camera: "50MP + 13MP + 10MP", rating: "4.5", reviewCount: 420, originalPrice: 35999, price: 31999, discount: 11, availability: "In Stock", colors: JSON.stringify(["Black Beauty", "Luxe Lavender"]), os: "Hello UI", has5g: true, weight: "186g", features: JSON.stringify(["Pantone Validated Display", "125W TurboPower", "Vegan Leather"]), category: "Best Sellers" },
  { id: "samsung-a55", brand: "Samsung", model: "Galaxy A55", image: "/images/product-s24ultra.png", thumbnails: JSON.stringify(["/images/product-s24ultra.png", ph("Side"), ph("Camera")]), storage: "128GB, 256GB", ram: "8GB", battery: "5000 mAh", camera: "50MP + 12MP + 5MP", rating: "4.3", reviewCount: 560, originalPrice: 39999, price: 35999, discount: 10, availability: "In Stock", colors: JSON.stringify(["Awesome Iceblue", "Awesome Navy"]), os: "One UI 6.1", has5g: true, weight: "213g", features: JSON.stringify(["Metal Frame", "IP67 Rating", "Knox Security"]), category: "Exclusive Offers" },
  { id: "oppo-reno12", brand: "Oppo", model: "Reno 12 Pro", image: ph("Oppo Reno 12 Pro"), thumbnails: JSON.stringify([ph("Oppo Reno 12 Pro"), ph("Side"), ph("Camera")]), storage: "256GB, 512GB", ram: "12GB", battery: "5000 mAh", camera: "50MP + 50MP + 8MP", rating: "4.4", reviewCount: 310, originalPrice: 44999, price: 39999, discount: 11, availability: "In Stock", colors: JSON.stringify(["Space Brown", "Sunset Gold"]), os: "ColorOS 14", has5g: true, weight: "180g", features: JSON.stringify(["AI Portrait Expert", "Quad Curved Display", "Damage Proof"]), category: "Latest Launches" },
  { id: "oneplus-nord4", brand: "OnePlus", model: "Nord 4", image: "/images/product-oneplus13.png", thumbnails: JSON.stringify(["/images/product-oneplus13.png", ph("Side"), ph("Camera")]), storage: "128GB, 256GB", ram: "8GB, 12GB", battery: "5500 mAh", camera: "50MP + 8MP", rating: "4.5", reviewCount: 680, originalPrice: 32999, price: 29999, discount: 9, availability: "In Stock", colors: JSON.stringify(["Obsidian Midnight", "Oasis Green"]), os: "OxygenOS 14.1", has5g: true, weight: "199g", features: JSON.stringify(["Metal Unibody", "Snapdragon 7+ Gen 3", "AI Features"]), category: "Best Sellers" },
  { id: "realme-gt6", brand: "Realme", model: "GT 6", image: ph("Realme GT 6"), thumbnails: JSON.stringify([ph("Realme GT 6"), ph("Side"), ph("Camera")]), storage: "256GB", ram: "12GB", battery: "5500 mAh", camera: "50MP + 50MP + 8MP", rating: "4.6", reviewCount: 240, originalPrice: 42999, price: 38999, discount: 9, availability: "In Stock", colors: JSON.stringify(["Fluid Silver", "Razor Green"]), os: "Realme UI 5.0", has5g: true, weight: "199g", features: JSON.stringify(["Snapdragon 8s Gen 3", "6000 nits Display", "AI Night Vision"]), category: "Latest Launches" },
  { id: "honor-magic-v2", brand: "Honor", model: "Magic V2", image: ph("Honor Magic V2"), thumbnails: JSON.stringify([ph("Honor Magic V2"), ph("Unfolded"), ph("Camera")]), storage: "512GB", ram: "16GB", battery: "5000 mAh", camera: "50MP + 50MP + 20MP", rating: "4.8", reviewCount: 90, originalPrice: 129999, price: 119999, discount: 7, availability: "Limited Stock", colors: JSON.stringify(["Black", "Purple"]), os: "MagicOS 7.2", has5g: true, weight: "231g", features: JSON.stringify(["Ultra-Thin Foldable", "Titanium Hinge", "Dual OLED"]), category: "Exclusive Offers" },
  { id: "iqoo-13", brand: "iQOO", model: "iQOO 13", image: ph("iQOO 13"), thumbnails: JSON.stringify([ph("iQOO 13"), ph("Side"), ph("Camera")]), storage: "256GB", ram: "12GB", battery: "5000 mAh", camera: "50MP + 50MP + 50MP", rating: "4.7", reviewCount: 180, originalPrice: 59999, price: 54999, discount: 8, availability: "In Stock", colors: JSON.stringify(["Legend Edition", "Alpha"]), os: "Funtouch OS 14", has5g: true, weight: "205g", features: JSON.stringify(["Snapdragon 8 Gen 3", "Dedicated Display Chip", "120W Charging"]), category: "Latest Launches" },
];

router.post("/admin/seed", requireAdmin, async (_req, res) => {
  try {
    let seeded = 0;
    for (const product of SEED_PRODUCTS) {
      const [existing] = await db
        .select({ id: productsTable.id })
        .from(productsTable)
        .where(eq(productsTable.id, product.id));
      if (!existing) {
        await db.insert(productsTable).values(product);
        seeded++;
      }
    }
    res.json({ message: `Seeded ${seeded} products`, seeded });
  } catch (err) {
    logger.error(err, "Failed to seed products");
    res.status(500).json({ error: "Failed to seed" });
  }
});

export default router;
