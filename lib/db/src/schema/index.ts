import { pgTable, text, integer, numeric, boolean, timestamp } from "drizzle-orm/pg-core";

export const productsTable = pgTable("products", {
  id: text("id").primaryKey(),
  brand: text("brand").notNull(),
  model: text("model").notNull(),
  image: text("image").notNull(),
  thumbnails: text("thumbnails").notNull().default("[]"),
  storage: text("storage").notNull().default(""),
  ram: text("ram").notNull().default(""),
  battery: text("battery").notNull().default(""),
  camera: text("camera").notNull().default(""),
  rating: numeric("rating").notNull().default("4.5"),
  reviewCount: integer("review_count").notNull().default(0),
  originalPrice: integer("original_price").notNull(),
  price: integer("price").notNull(),
  discount: integer("discount").notNull().default(0),
  availability: text("availability").notNull().default("In Stock"),
  colors: text("colors").notNull().default("[]"),
  os: text("os").notNull().default(""),
  has5g: boolean("has_5g").notNull().default(true),
  weight: text("weight").notNull().default(""),
  features: text("features").notNull().default("[]"),
  category: text("category").notNull().default("Latest Launches"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type DbProduct = typeof productsTable.$inferSelect;
export type NewDbProduct = typeof productsTable.$inferInsert;

export const bookingsTable = pgTable("bookings", {
  id: text("id").primaryKey(),
  fullName: text("full_name").notNull(),
  mobileNumber: text("mobile_number").notNull(),
  whatsappNumber: text("whatsapp_number").notNull(),
  email: text("email").notNull().default(""),
  address: text("address").notNull().default(""),
  productId: text("product_id").notNull(),
  productLabel: text("product_label").notNull().default(""),
  color: text("color").notNull(),
  storage: text("storage").notNull(),
  quantity: integer("quantity").notNull().default(1),
  paymentMethod: text("payment_method").notNull(),
  remarks: text("remarks").notNull().default(""),
  sheetSynced: boolean("sheet_synced").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export type DbBooking = typeof bookingsTable.$inferSelect;
export type NewDbBooking = typeof bookingsTable.$inferInsert;
