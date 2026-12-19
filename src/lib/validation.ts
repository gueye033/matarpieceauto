import { z } from "zod";

export const orderSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerPhone: z.string().trim().min(7).max(30),
  customerEmail: z.string().email().optional().or(z.literal("")),
  city: z.string().trim().min(2).max(80),
  address: z.string().trim().max(300).optional().or(z.literal("")),
  deliveryMode: z.enum(["retrait", "livraison"]).default("retrait"),
  note: z.string().trim().max(500).optional().or(z.literal("")),
  items: z.array(z.object({
    productId: z.string().min(1),
    quantity: z.number().int().min(1).max(100),
  })).min(1).max(50),
});

export const requestSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30),
  email: z.string().email().optional().or(z.literal("")),
  message: z.string().trim().min(5).max(2000),
  vehicle: z.string().trim().max(200).optional().or(z.literal("")),
  productId: z.string().optional().or(z.literal("")),
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(200),
  sku: z.string().trim().min(1).max(60),
  description: z.string().trim().max(5000).default(""),
  priceFcfa: z.number().int().min(0).max(100_000_000),
  condition: z.enum(["NEUF", "OCCASION"]),
  stock: z.number().int().min(0).max(100000),
  lowStockAlert: z.number().int().min(0).max(1000).default(2),
  status: z.enum(["DISPONIBLE", "EPUISE", "INDISPONIBLE"]),
  categoryId: z.string().min(1),
  imageUrls: z.array(z.string().url().or(z.string().startsWith("/uploads/"))).max(10).default([]),
  compatibilities: z.array(z.object({
    modelId: z.string().min(1),
    yearFrom: z.number().int().min(1950).max(2100).nullable().optional(),
    yearTo: z.number().int().min(1950).max(2100).nullable().optional(),
  })).max(50).default([]),
});

export const stockAdjustSchema = z.object({
  productId: z.string().min(1),
  delta: z.number().int().min(-100000).max(100000).refine((v) => v !== 0, "Delta nul"),
  reason: z.string().trim().max(300).optional().or(z.literal("")),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(200),
});

export function apiError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}
