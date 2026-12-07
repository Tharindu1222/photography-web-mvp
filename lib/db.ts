import mysql from "mysql2/promise";

declare global {
  // eslint-disable-next-line no-var
  var mysqlPool: mysql.Pool | undefined;
}

export function getPool() {
  if (!global.mysqlPool) {
    const isProd = process.env.NODE_ENV === "production";
    const host = process.env.MYSQL_HOST;
    const user = process.env.MYSQL_USER;
    const database = process.env.MYSQL_DATABASE;
    if (isProd && (!host || !user || !database)) {
      throw new Error(
        "MYSQL_HOST, MYSQL_USER, and MYSQL_DATABASE are required in production"
      );
    }
    global.mysqlPool = mysql.createPool({
      host: host || "127.0.0.1",
      port: Number(process.env.MYSQL_PORT || 3306),
      user: user || "root",
      password: process.env.MYSQL_PASSWORD || "",
      database: database || "velvet_keepsake",
      waitForConnections: true,
      connectionLimit: 10,
      namedPlaceholders: true,
      // Keep DATE/DATETIME as strings so calendar days don't shift in UTC.
      dateStrings: true,
    });
  }
  return global.mysqlPool;
}

export type PhotoCategory =
  | "Candid"
  | "Destination"
  | "Portraits"
  | "Ceremony"
  | "Reception"
  | "Details";

export type Photo = {
  id: number;
  url: string;
  public_id: string | null;
  category: PhotoCategory;
  title: string | null;
  alt_text: string | null;
  created_at: Date;
};

export type Inquiry = {
  id: number;
  name: string;
  email: string;
  wedding_date: string | null;
  message: string;
  created_at: Date;
};

export type HeroSlide = {
  id: number;
  image: string;
  place: string;
  sort_order: number;
};

export type HeroStat = {
  id: number;
  value: number;
  suffix: string;
  label: string;
  sort_order: number;
};

export type SiteSetting = {
  setting_key: string;
  setting_value: string;
};

export type ServiceRow = {
  id: number;
  title: string;
  copy: string;
  image: string;
  sort_order: number;
};

export type SpotlightRow = {
  id: number;
  couple: string;
  type: string;
  location: string;
  image: string;
  sort_order: number;
};

export type ShootImage = {
  id: number;
  spotlight_id: number;
  image: string;
  sort_order: number;
};

export type PackageCategory =
  | "Pre-Shoot"
  | "Engagement"
  | "Wedding"
  | "Special Offer";

export type PageBlockGroup =
  | "category"
  | "testimonial"
  | "cta"
  | "contact_hero"
  | "menu"
  | "login";

export type PageBlock = {
  id: number;
  group_key: PageBlockGroup;
  slot_key: string;
  eyebrow: string;
  title: string;
  body: string;
  image: string;
  sort_order: number;
};

export type PackageRow = {
  id: number;
  category: string;
  name: string;
  subtitle: string;
  price: number;
  badge: string;
  features: string;
  is_featured: number;
  sort_order: number;
};

export type ShutterCategory = "Portraits" | "Events" | "Brand";

export type ShutterFrame = {
  id: number;
  title: string;
  category: ShutterCategory;
  image: string;
  featured: number;
  sort_order: number;
};

export type ShutterService = {
  id: number;
  slug: string;
  label: string;
  copy: string;
  image_1: string;
  image_2: string;
  sort_order: number;
};

export type ShutterSettings = {
  shutter_hero_image: string;
  shutter_closing_image: string;
  shutter_phone: string;
  shutter_email: string;
  shutter_address: string;
};

export type Customer = {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  phone: string;
  google_sub: string | null;
  created_at: Date;
};

export type PackageAddon = {
  id: number;
  package_id: number;
  name: string;
  price: number;
  sort_order: number;
  is_active: number;
  created_at: Date;
};

export type AvailabilityBlock = {
  id: number;
  block_date: string;
  reason: string;
  created_by_admin: string;
  block_type: "blocked" | "tentative";
  created_at: Date;
};

export type DiscountType = "percent" | "fixed";

export type Discount = {
  id: number;
  name: string;
  code: string | null;
  type: DiscountType;
  value: number;
  starts_at: string | null;
  ends_at: string | null;
  active: number;
  package_id: number | null;
  created_at: Date;
  updated_at: Date;
};

export type EmailTemplate = {
  id: number;
  template_key: string;
  subject: string;
  body_html: string;
  updated_at: Date;
};

export type BookingStatus =
  | "pending_payment"
  | "deposit_paid"
  | "confirmed"
  | "completed"
  | "declined"
  | "cancelled";

export type BookingAddonSnapshot = {
  id: number;
  name: string;
  price: number;
};

export type Booking = {
  id: number;
  customer_id: number;
  package_id: number;
  event_date: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  event_location: string;
  event_city: string;
  event_province: string;
  event_notes: string;
  status: BookingStatus;
  package_price: number;
  addons_json: BookingAddonSnapshot[] | string;
  total_amount: number;
  deposit_amount: number;
  deposit_percent: number;
  discount_id: number | null;
  discount_label: string;
  discount_amount: number;
  created_at: Date;
  updated_at: Date;
};

export type PaymentStatus = "pending" | "success" | "failed" | "cancelled";

export type Payment = {
  id: number;
  booking_id: number;
  provider: string;
  order_id: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  payhere_payment_id: string | null;
  raw_notify_json: string | null;
  created_at: Date;
};
