import crypto from "crypto";
import { Product, StoredUser } from "../types";

export function hashPasswordSync(password: string): string {
  return crypto
    .createHash("sha256")
    .update("doighor_salt_" + password)
    .digest("hex");
}

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-shora",
    slug: "special-shora-doi",
    name: {
      bn: "স্পেশাল সরা দই",
      en: "Special Shora Doi",
    },
    description: {
      bn: "ঐতিহ্যবাহী মাটির সরায় পাতা ঘন সরযুক্ত খাঁটি মিষ্টি দই। ওপরে সোনালি মালাইয়ের আস্তরণ এবং ভেতরে মোলায়েম ও ক্রিমি স্বাদ।",
      en: "Signature caramelized sweet curd set in a traditional flat terracotta clay shora, topped with a rich golden malai crust.",
    },
    category: "mishti",
    badge: {
      bn: "বেস্টসেলার",
      en: "Signature",
    },
    imageUrl: "/images/special-shora-doi.jpg",
    featured: true,
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    variants: [
      {
        id: "var-shora-standard",
        label: { bn: "১ সরা (মাটির সরা)", en: "1 Full Clay Shora" },
        weightGrams: 700,
        price: 300,
        stock: 50,
      },
    ],
  },
  {
    id: "prod-shahi",
    slug: "shahi-doi",
    name: {
      bn: "শাহী দই",
      en: "Shahi Doi",
    },
    description: {
      bn: "খাঁটি গরুর দুধ দীর্ঘক্ষণ জ্বাল দিয়ে ঘন ক্ষীর ও মালাইয়ের রাজকীয় স্বাদে মাটির সরায় তৈরি আমাদের প্রিমিয়াম শাহী দই।",
      en: "Royal slow-simmered dense kheer and malai curd set in a handcrafted clay shora for celebrations and special occasions.",
    },
    category: "shahi",
    badge: {
      bn: "প্রিমিয়াম শাহী",
      en: "Royal Special",
    },
    imageUrl: "/images/shahi-doi.jpg",
    featured: true,
    active: true,
    createdAt: "2026-01-02T00:00:00.000Z",
    variants: [
      {
        id: "var-shahi-standard",
        label: { bn: "১ সরা (শাহী সরা)", en: "1 Full Royal Shora" },
        weightGrams: 750,
        price: 380,
        stock: 40,
      },
    ],
  },
  {
    id: "prod-cup",
    slug: "special-cup-doi",
    name: {
      bn: "স্পেশাল কাপ দই",
      en: "Special Cup Doi",
    },
    description: {
      bn: "পোড়ামাটির ঐতিহ্যবাহী গ্লাস-কাপে জমানো একজনের জন্য পারফেক্ট ঘন সরযুক্ত স্পেশাল কাপ দই। নাস্তা বা মেহমানদারিতে অনন্য।",
      en: "Single-serve thick malai sweet curd set in an authentic terracotta clay cup—perfect for snacks, dessert, or guests.",
    },
    category: "cup",
    badge: {
      bn: "জনপ্রিয় স্ন্যাক",
      en: "Single Serve",
    },
    imageUrl: "/images/special-cup-doi.jpg",
    featured: true,
    active: true,
    createdAt: "2026-01-03T00:00:00.000Z",
    variants: [
      {
        id: "var-cup-single",
        label: { bn: "১ কাপ (মাটির কাপ)", en: "1 Clay Cup" },
        weightGrams: 150,
        price: 60,
        stock: 120,
      },
    ],
  },
];

export const INITIAL_USERS: StoredUser[] = [
  {
    id: "usr-admin",
    name: "Doi Ghor Admin",
    email: "admin@doighor.com",
    phone: "01711000000",
    address: "Dhanmondi, Dhaka",
    role: "admin",
    membershipTier: "royal",
    discountPercent: 15,
    loyaltyPoints: 500,
    passwordHash: hashPasswordSync("admin123"),
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "usr-member",
    name: "Rahim Uddin",
    email: "member@doighor.com",
    phone: "01811223344",
    address: "House 12, Road 5, Uttara, Dhaka",
    role: "member",
    membershipTier: "gold",
    discountPercent: 10,
    loyaltyPoints: 120,
    passwordHash: hashPasswordSync("member123"),
    createdAt: "2026-01-02T00:00:00.000Z",
  },
];
