import { z } from "zod";
import { Availability, EnquiryStatus, EnquiryType, ProductStatus } from "@prisma/client";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

export const publicQuoteSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(120),
  company: z.string().trim().min(2, "Enter your company name").max(160),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(200),
  phone: z.string().trim().min(5, "Enter a contact number").max(60),
  productId: z.string().cuid().optional().or(z.literal("")),
  productName: z.string().trim().max(200).optional(),
  quantity: z.string().trim().min(1, "Tell us the quantity required").max(120),
  deliveryPort: z.string().trim().max(160).optional(),
  message: z.string().trim().max(4000).optional(),
  sourcePage: z.string().trim().max(200).optional(),
});

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(120),
  company: z.string().trim().min(2, "Enter your company name").max(160),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(200),
  phone: z.string().trim().min(5, "Enter a contact number").max(60),
  message: z.string().trim().min(10, "Please give us a little detail").max(4000),
  sourcePage: z.string().trim().max(200).optional(),
});

export const enquiryStatusEnum = z.nativeEnum(EnquiryStatus);

export const enquiryUpdateSchema = z.object({
  enquiryId: z.string().cuid(),
  status: enquiryStatusEnum.optional(),
  assignedToId: z.string().cuid().nullable().optional(),
});

export const enquiryNoteSchema = z.object({
  enquiryId: z.string().cuid(),
  body: z.string().trim().min(2, "Write a note before saving").max(4000),
});

const assetUrlSchema = z
  .string()
  .trim()
  .min(1, "An asset URL is required")
  .max(1200)
  .refine((value) => value.startsWith("/") || /^https:\/\//.test(value), "Asset URLs must be HTTPS or site-relative");

export const imageSchema = z.object({
  id: z.string().optional(),
  url: assetUrlSchema,
  publicId: z.string().nullable().optional(),
  alt: z.string().max(250).optional().nullable(),
  width: z.number().int().positive().optional().nullable(),
  height: z.number().int().positive().optional().nullable(),
  sortOrder: z.number().int().min(0),
  isPrimary: z.boolean().default(false),
});

export const specificationSchema = z.object({
  label: z.string().trim().min(1).max(120),
  value: z.string().trim().min(1).max(250),
  unit: z.string().trim().max(40).optional().nullable(),
  sortOrder: z.number().int().min(0).default(0),
});

export const variationSchema = z.object({
  skuSuffix: z.string().trim().max(40).optional().nullable(),
  size: z.string().trim().min(1, "Size is required").max(120),
  packagingType: z.string().trim().max(120).optional().nullable(),
  availability: z.nativeEnum(Availability).default(Availability.IN_STOCK),
  leadTime: z.string().trim().max(80).optional().nullable(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export const productSchema = z.object({
  id: z.string().cuid().optional(),
  name: z.string().trim().min(2, "Product name is required").max(200),
  slug: z.string().trim().min(2, "Slug is required").max(220),
  sku: z.string().trim().min(2, "SKU is required").max(80),
  summary: z.string().trim().max(500).optional().nullable(),
  description: z.string().trim().max(20000).optional().nullable(),
  brand: z.string().trim().max(120).optional().nullable(),
  categoryId: z.string().cuid("Choose a category"),
  status: z.nativeEnum(ProductStatus).default(ProductStatus.DRAFT),
  availability: z.nativeEnum(Availability).default(Availability.IN_STOCK),
  moq: z.string().trim().max(80).optional().nullable(),
  packaging: z.string().trim().max(160).optional().nullable(),
  hazmatClass: z.string().trim().max(120).optional().nullable(),
  origin: z.string().trim().max(120).optional().nullable(),
  datasheetUrl: assetUrlSchema.optional().nullable().or(z.literal("")),
  datasheetPublicId: z.string().max(300).optional().nullable(),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
  images: z.array(imageSchema).max(24).default([]),
  specifications: z.array(specificationSchema).max(60).default([]),
  variations: z.array(variationSchema).max(40).default([]),
});

export const categorySchema = z.object({
  id: z.string().cuid().optional(),
  name: z.string().trim().min(2, "Category name is required").max(120),
  slug: z.string().trim().min(2, "Slug is required").max(140),
  description: z.string().trim().max(1000).optional().nullable(),
  imageUrl: assetUrlSchema.optional().nullable().or(z.literal("")),
  imagePublicId: z.string().max(300).optional().nullable(),
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export const staffCreateSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(200),
  password: z.string().min(10, "Use at least 10 characters").max(200),
  jobTitle: z.string().trim().max(120).optional().nullable(),
  department: z.string().trim().max(120).optional().nullable(),
  phone: z.string().trim().max(60).optional().nullable(),
  roleId: z.string().cuid("Choose a role"),
});

export const staffUpdateSchema = z.object({
  userId: z.string().cuid(),
  name: z.string().trim().min(2).max(120),
  jobTitle: z.string().trim().max(120).optional().nullable(),
  department: z.string().trim().max(120).optional().nullable(),
  phone: z.string().trim().max(60).optional().nullable(),
  roleId: z.string().cuid(),
  isActive: z.boolean(),
  permissionOverrides: z.record(z.string(), z.boolean()).optional(),
});

export const settingsSchema = z.object({
  companyName: z.string().trim().min(2).max(160),
  tagline: z.string().trim().max(240).optional().nullable(),
  email: z.string().trim().email(),
  phone: z.string().trim().min(3).max(60),
  emergencyPhone: z.string().trim().max(60).optional().nullable(),
  address: z.string().trim().max(300).optional().nullable(),
  city: z.string().trim().max(120).optional().nullable(),
  country: z.string().trim().max(120).optional().nullable(),
  linkedin: z.string().trim().url().optional().nullable().or(z.literal("")),
  twitter: z.string().trim().url().optional().nullable().or(z.literal("")),
  about: z.string().trim().max(4000).optional().nullable(),
  mission: z.string().trim().max(2000).optional().nullable(),
  vision: z.string().trim().max(2000).optional().nullable(),
});

export const signUploadSchema = z.object({
  kind: z.enum(["image", "datasheet"]),
  contentType: z.string().trim().min(3).max(120),
});

export function fieldErrors(error: z.ZodError) {
  return error.flatten().fieldErrors;
}

export { EnquiryType };
