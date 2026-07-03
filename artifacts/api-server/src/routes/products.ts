import { Router } from "express";
import { db, productsTable } from "@workspace/db";
import { logger } from "../lib/logger";

const router = Router();

function parseProduct(p: Record<string, unknown>) {
  return {
    ...p,
    thumbnails: JSON.parse((p.thumbnails as string) || "[]"),
    colors: JSON.parse((p.colors as string) || "[]"),
    features: JSON.parse((p.features as string) || "[]"),
    rating: parseFloat((p.rating as string) || "4.5"),
  };
}

router.get("/products", async (_req, res) => {
  try {
    const rows = await db.select().from(productsTable).orderBy(productsTable.createdAt);
    res.json(rows.map(parseProduct));
  } catch (err) {
    logger.error(err, "Failed to fetch products");
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

export default router;
