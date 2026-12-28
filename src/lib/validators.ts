import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const roomSchema = z.object({
  roomNumber: z.string().min(1, "Room number is required"),
  type: z.enum(["Standard", "Deluxe", "Suite"]),
  price: z.coerce.number().positive("Price must be greater than 0"),
  status: z.enum(["AVAILABLE", "BOOKED", "MAINTENANCE"]),
  image: z.string().optional().default(""),
  description: z.string().optional().default(""),
});

export const guestSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  phone: z.string().min(3, "Phone number is required"),
  email: z.string().email("Valid email is required").or(z.literal("")).optional().default(""),
  guestType: z.enum(["Regular", "VIP", "Corporate"]),
  photo: z.string().optional().default(""),
  status: z.enum(["CHECKED_IN", "CHECKED_OUT"]).optional().default("CHECKED_IN"),
});

export const reservationSchema = z.object({
  guestId: z.string().min(1, "Guest is required"),
  roomId: z.string().min(1, "Room is required"),
  checkIn: z.string().min(1, "Check-in date is required"),
  checkOut: z.string().min(1, "Check-out date is required"),
  status: z.enum(["PENDING", "CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED"]),
  notes: z.string().optional().default(""),
});

export const paymentSchema = z.object({
  reservationId: z.string().min(1, "Reservation is required"),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  method: z.enum(["Cash", "Card", "Bank Transfer", "Mobile Money"]),
  status: z.enum(["PAID", "PENDING", "REFUNDED"]),
  reference: z.string().optional().default(""),
});

export const settingsSchema = z.object({
  hotelName: z.string().min(1),
  tagline: z.string().optional().default(""),
  address: z.string().optional().default(""),
  phone: z.string().optional().default(""),
  email: z.string().email().or(z.literal("")).optional().default(""),
  currency: z.string().min(1).default("$"),
});
