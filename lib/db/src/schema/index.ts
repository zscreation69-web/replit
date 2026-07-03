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
