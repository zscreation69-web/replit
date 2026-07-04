import { Router } from "express";
import { db, bookingsTable } from "@workspace/db";
import { CreateBookingBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router = Router();

async function syncToGoogleSheet(payload: Record<string, unknown>) {
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!webhookUrl) return false;
  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch (err) {
    logger.error(err, "Failed to sync booking to Google Sheet");
    return false;
  }
}

router.post("/bookings", async (req, res) => {
  try {
    const body = CreateBookingBody.parse(req.body);
    const id = `IT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const sheetSynced = await syncToGoogleSheet({
      bookingId: id,
      createdAt: new Date().toISOString(),
      fullName: body.fullName,
      mobileNumber: body.mobileNumber,
      whatsappNumber: body.whatsappNumber,
      email: body.email ?? "",
      address: body.address ?? "",
      productLabel: body.productLabel ?? body.productId,
      color: body.color,
      storage: body.storage,
      quantity: body.quantity,
      paymentMethod: body.paymentMethod,
      remarks: body.remarks ?? "",
    });

    await db.insert(bookingsTable).values({
      id,
      fullName: body.fullName,
      mobileNumber: body.mobileNumber,
      whatsappNumber: body.whatsappNumber,
      email: body.email ?? "",
      address: body.address ?? "",
      productId: body.productId,
      productLabel: body.productLabel ?? "",
      color: body.color,
      storage: body.storage,
      quantity: body.quantity,
      paymentMethod: body.paymentMethod,
      remarks: body.remarks ?? "",
      sheetSynced,
    });

    res.status(201).json({
      id,
      fullName: body.fullName,
      mobileNumber: body.mobileNumber,
      whatsappNumber: body.whatsappNumber,
      email: body.email ?? "",
      address: body.address ?? "",
      productId: body.productId,
      productLabel: body.productLabel ?? "",
      color: body.color,
      storage: body.storage,
      quantity: body.quantity,
      paymentMethod: body.paymentMethod,
      remarks: body.remarks ?? "",
      sheetSynced,
    });
  } catch (err) {
    logger.error(err, "Failed to create booking");
    res.status(400).json({ error: "Failed to create booking" });
  }
});

export default router;
