#!/usr/bin/env node
/**
 * Seeds hero_slides, hero_stats, site_settings, services, spotlight
 * from the values that used to live in lib/content.ts — but only if each
 * table is currently empty, so it's safe to re-run.
 * Usage: npm run db:seed
 */
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const text = fs.readFileSync(filePath, "utf8");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith("'") && value.endsWith("'")) ||
      (value.startsWith('"') && value.endsWith('"'))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

const heroSlides = [
  { image: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=2400&q=90", place: "Sigiriya" },
  { image: "https://images.unsplash.com/photo-1529636798458-92182e662485?w=2400&q=90", place: "Galle" },
  { image: "https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=2400&q=90", place: "Ella" },
  { image: "https://images.unsplash.com/photo-1502635385003-ee1e6a1a742d?w=2400&q=90", place: "Mirissa" },
];

const heroStats = [
  { value: 480, suffix: "+", label: "Weddings Captured" },
  { value: 25, suffix: "+", label: "Locations Island-Wide" },
  { value: 12, suffix: "", label: "Years of Craft" },
  { value: 98, suffix: "%", label: "Couples Who Refer Us" },
];

const heroSettings = {
  hero_kicker: "Your wedding story, framed beautifully across Sri Lanka.",
};

const services = [
  { title: "Wedding Photography", copy: "Elegantly composed and natural images that reflect your unique love story — candid and classic frames remembered as vividly as they were lived.", image: "https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&q=80" },
  { title: "Island Destination Weddings", copy: "On-location photography across Sri Lanka's most breathtaking backdrops — from tropical southern shores to misty hill-country estates.", image: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=1200&q=80" },
  { title: "Pre-Wedding & Engagement Shoots", copy: "Romantic sessions at the island's most scenic spots — Galle's ramparts, Ella's tea hills, Sigiriya's plains — before the big day arrives.", image: "https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=1200&q=80" },
  { title: "Heritage Ceremonies", copy: "Deep cultural understanding for traditional Sri Lankan celebrations — rituals, colour, and joy documented with reverence and craft.", image: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=1200&q=80" },
];

const spotlight = [
  { couple: "Waruni & Asanka", type: "Wedding Photography", location: "Sri Lanka", image: "/spotlight/waruni-asanka-1.jpg" },
  { couple: "Waruni & Asanka", type: "Wedding Photography", location: "Sri Lanka", image: "/spotlight/waruni-asanka-2.jpg" },
  { couple: "Waruni & Asanka", type: "Wedding Photography", location: "Sri Lanka", image: "/spotlight/waruni-asanka-3.jpg" },
  { couple: "Mihiri & Simon", type: "Casual Shoot", location: "Galle", image: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1000&q=80" },
  { couple: "Anna & Vladimir", type: "Destination Wedding", location: "Bentota", image: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=1000&q=80" },
  { couple: "Celia & Tom", type: "Wedding Photography", location: "Kandy", image: "https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=1000&q=80" },
  { couple: "Laura & Amar", type: "Wedding Photography", location: "Mirissa", image: "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?w=1000&q=80" },
  { couple: "Helen & Dilrukshan", type: "Wedding Photography", location: "Colombo", image: "https://images.unsplash.com/photo-1460978812857-470ed1c77af0?w=1000&q=80" },
  { couple: "Inami & Dimuth", type: "Casual Shoot", location: "Ella", image: "https://images.unsplash.com/photo-1583939411023-14783179e581?w=1000&q=80" },
];

const pageBlocks = [
  { group_key: "category", slot_key: "category-weddings", eyebrow: "", title: "Weddings", body: "Elegantly composed, natural frames that reflect your unique love story. From the getting-ready moments to the final dance, candid and classic images are remembered as vividly as they were lived.", image: "https://images.unsplash.com/photo-1519741497674-611481863552?w=1400&q=80" },
  { group_key: "category", slot_key: "category-engagement", eyebrow: "", title: "Engagement", body: "Romantic sessions at the island's most scenic spots, from Galle's ramparts to Ella's tea hills and Sigiriya's plains, before the big day arrives.", image: "https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=1400&q=80" },
  { group_key: "category", slot_key: "category-casual", eyebrow: "", title: "Casual Shoots", body: "Relaxed, unposed sessions that capture the chemistry between you. Playful, personal and beautifully honest.", image: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1400&q=80" },
  { group_key: "testimonial", slot_key: "testimonial-dilthi", eyebrow: "", title: "Dilthi Fernando", body: "An incredible team with a unique style of capturing moments — the edit is perfect, and every frame feels intentional.", image: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=400&q=80" },
  { group_key: "testimonial", slot_key: "testimonial-imalsha", eyebrow: "", title: "Imalsha & Shanaka", body: "We had never experienced professional photography until our wedding day. They were the first name that came to mind — and they exceeded it.", image: "https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=400&q=80" },
  { group_key: "testimonial", slot_key: "testimonial-dinithi", eyebrow: "", title: "Dinithi Bandara", body: "Professionalism shines through every picture. The quality, editing, and creativity were amazing and mesmerizing.", image: "https://images.unsplash.com/photo-1460978812857-470ed1c77af0?w=400&q=80" },
  { group_key: "testimonial", slot_key: "testimonial-thamara", eyebrow: "", title: "Thamara Rajawardena", body: "The photographer you can trust. Efficient, friendly, and albums delivered on time — not years later.", image: "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?w=400&q=80" },
  { group_key: "cta", slot_key: "cta", eyebrow: "", title: "Let Us Capture Your Wedding Journey", body: "Connect with us to discuss your photography needs, wherever in Sri Lanka your celebration awaits.", image: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=2400&q=85" },
  { group_key: "contact_hero", slot_key: "contact_hero", eyebrow: "Contact", title: "Let us capture your wedding journey", body: "Connect with us to discuss your wedding photography needs, wherever in Sri Lanka your celebration awaits.", image: "https://images.unsplash.com/photo-1529636798458-92182e662485?w=2400&q=85" },
  { group_key: "menu", slot_key: "menu", eyebrow: "", title: "", body: "", image: "https://images.unsplash.com/photo-1519741497674-611481863552?w=2000&q=75" },
  { group_key: "login", slot_key: "login", eyebrow: "", title: "", body: "", image: "/images/beyond/dreamy_sunset_reflections_on_water.webp" },
];

const packages = [
  { category: "Pre-Shoot", name: "Simple Bliss", subtitle: "", price: 25000, badge: "", features: ["2 Hours Session at a Preferred Location", "1 Outfit Change", "50 Professionally Retouched High-Resolution Images", "Online Gallery"].join("\n"), is_featured: 0 },
  { category: "Pre-Shoot", name: "Memories in Frame", subtitle: "", price: 40000, badge: "", features: ["3 Hours Session (Up to 2 Locations)", "2–3 Outfit Changes", "80 Professionally Retouched High-Resolution Images", "Online Gallery + USB", "1 Framed Enlargement (12×18)"].join("\n"), is_featured: 0 },
  { category: "Pre-Shoot", name: "Artful Romance", subtitle: "", price: 55000, badge: "", features: ["4 Hours Session (Multiple Locations)", "Unlimited Outfit Changes During Session", "100+ Professionally Retouched High-Resolution Images", "Online Gallery + USB", "1 Framed Enlargement (16×24)", "Optional Add-on: 8×24 Fine Art Story Album with Box (+Rs. 25,000)"].join("\n"), is_featured: 0 },
  { category: "Engagement", name: "Velvet Promise", subtitle: "", price: 35000, badge: "", features: ["Main Photo Session at Preferred Location", "2 Hours Coverage", "50 Professionally Retouched High-Resolution Images", "All Unedited Photos Included (USB or Online Gallery)"].join("\n"), is_featured: 0 },
  { category: "Engagement", name: "Keepsake Bond", subtitle: "", price: 50000, badge: "", features: ["Main Session at Preferred Location + Registration & Reception Coverage", "5 Hours Coverage", "150 Professionally Retouched High-Resolution Images", "All Unedited Photos Included", "1 Framed Enlargement (12×18)"].join("\n"), is_featured: 0 },
  { category: "Engagement", name: "Golden Vows", subtitle: "", price: 70000, badge: "", features: ["Main Session at Preferred Location + Registration & Reception Coverage", "6 Hours Coverage", "200 Professionally Retouched High-Resolution Images", "All Unedited Photos Included", "Fine Art Story Album (8×24, 40 Pages) with Box", "1 Framed Enlargement (16×24)"].join("\n"), is_featured: 0 },
  { category: "Wedding", name: "Velvet Classic", subtitle: "", price: 85000, badge: "", features: ["Bride & Groom Getting Ready Coverage (Hotel/Home)", "Main Photo Session at Preferred Location", "Wedding Ceremony + Reception Coverage", "8 Hours Coverage · 1 Photographer", "200 Professionally Retouched High-Resolution Images", "All Unedited Photos (USB/Online Gallery)", "+Rs. 25,000 for Preshoots · +Rs. 30,000 for Homecoming Shoots"].join("\n"), is_featured: 1 },
  { category: "Wedding", name: "Velvet Elegance", subtitle: "Wedding Only + 01 Album", price: 120000, badge: "", features: ["Bride & Groom Getting Ready Coverage", "Main Photo Session at Preferred Location", "Wedding Ceremony + Reception Coverage", "10 Hours Coverage · 2 Photographers", "250 Professionally Retouched Images", "All Unedited Photos", "Premium Album (10×24, 60 Pages) with Box", "1 Framed Enlargement (16×24) + 1 Framed Enlargement (12×18)"].join("\n"), is_featured: 0 },
  { category: "Wedding", name: "Velvet Signature", subtitle: "Wedding Only + 01 Album", price: 150000, badge: "Most Chosen", features: ["Bride & Groom Getting Ready Coverage", "Main Session + Full Wedding Ceremony & Reception", "10 Hours Coverage · 2 Photographers", "350 Professionally Retouched Images", "All Unedited Photos", "Story Album (12×30, 60 Pages) with Box", "2 Framed Enlargements (16×24) + 1 Framed Enlargement (12×18)", "100 Thanking Cards"].join("\n"), is_featured: 1 },
  { category: "Wedding", name: "Velvet Luxury", subtitle: "Wedding Only + 02 Albums", price: 180000, badge: "", features: ["Bride & Groom Getting Ready Coverage", "Main Session + Wedding Ceremony + Reception", "12 Hours Coverage · 2 Photographers", "400+ Professionally Retouched Images", "All Unedited Photos", "Story Album (12×30, 60 Pages) with Box + Family Album (8×24)", "2 Framed Enlargements (16×24) + 1 Framed Enlargement (12×18)", "150 Thanking Cards"].join("\n"), is_featured: 0 },
  { category: "Wedding", name: "Velvet Royal", subtitle: "Wedding Only + 02 Albums", price: 200000, badge: "", features: ["Bride & Groom Getting Ready Coverage", "Main Session + Full Wedding Ceremony & Reception", "12 Hours Coverage · 2 Photographers", "450+ Professionally Retouched Images", "All Unedited Photos", "Story Album (12×30, 60 Pages) with Box + Family Album (8×24)", "2 Framed Enlargements (16×24) + 2 Framed Enlargements (12×18)", "200 Thanking Cards"].join("\n"), is_featured: 1 },
  { category: "Wedding", name: "Most Popular", subtitle: "Wedding Only + Preshoot + 02 Albums", price: 200000, badge: "Most Popular", features: ["Pre Casual Shoot: 4 Hours at a Preferred Location & Theme, with a Preshoot Slideshow for the Wedding Day", "Bride & Groom Getting Ready at the Hotel", "Main Photo Session at Preferred Location", "Wedding Ceremony and Reception Coverage", "10 Hours Coverage · 2 Photographers", "12×30 Fine Art Story Album with Box (60 Pages)", "8×24 Magazine Family or Preshoot Album", "16×24 Two Enlargements + 12×18 One Enlargement", "150 Thanking Cards", "350 Professionally Retouched Images & All Unedited Photos on USB"].join("\n"), is_featured: 0 },
  { category: "Special Offer", name: "Wedding Glow", subtitle: "Premium Album + Wedding Video", price: 150000, badge: "Special Offer", features: ["Main Photo Session + Wedding Ceremony + Reception", "10 Hours Coverage · 2 Photographers", "300+ Professionally Retouched Images", "All Unedited Photos", "Premium Album (12×24, 50 Pages) with Box", "2 Framed Enlargements (16×24)", "100 Thanking Cards", "Wedding Highlight Video Coverage"].join("\n"), is_featured: 0 },
  { category: "Special Offer", name: "Special Wedding Package", subtitle: "Premium Album", price: 120000, badge: "Special Offer", features: ["Main Photo Session + Wedding Ceremony + Reception", "10 Hours Coverage · 2 Photographers", "250+ Professionally Retouched Images", "All Unedited Photos", "Premium Album (12×24, 50 Pages) with Box", "2 Framed Enlargements (16×24)", "100 Thanking Cards"].join("\n"), is_featured: 0 },
  { category: "Special Offer", name: "Special Wedding Package", subtitle: "Enlargements + Thanking Cards", price: 85000, badge: "Special Offer", features: ["Main Photo Session + Wedding Ceremony + Reception", "10 Hours Coverage · 1 Photographer", "250+ Professionally Retouched Images", "All Unedited Photos", "2 Framed Enlargements (16×24) + 1 Framed Enlargement (12×18)", "100 Thanking Cards"].join("\n"), is_featured: 0 },
];

function pexels(id, width) {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;
}

// Same data and order as shutterFrames in lib/content.ts (static fallback); keep both in sync.
const shutterFrames = [
  { title: "Street portrait", category: "Portraits", image: pexels(1239291, 1200), featured: 1 },
  { title: "Studio portrait", category: "Portraits", image: pexels(1689731, 1200), featured: 1 },
  { title: "Personal portrait", category: "Portraits", image: pexels(2379004, 1200), featured: 0 },
  { title: "Portrait session", category: "Portraits", image: pexels(774909, 1200), featured: 0 },
  { title: "Live event", category: "Events", image: pexels(2608517, 1200), featured: 1 },
  { title: "Editorial portrait", category: "Portraits", image: pexels(2709388, 1200), featured: 1 },
  { title: "Brand headshot", category: "Brand", image: pexels(1181690, 1200), featured: 0 },
  { title: "Brand story", category: "Brand", image: pexels(1181519, 1200), featured: 0 },
  { title: "Team session", category: "Brand", image: pexels(3184291, 1200), featured: 1 },
];

const shutterServices = [
  { slug: "portraits", label: "Portraits", copy: "Individuals, families, and personal sessions. Natural light where it works, studio light where it does not.", image_1: pexels(1239291, 1400), image_2: pexels(2379004, 900) },
  { slug: "events", label: "Events", copy: "Birthdays, graduations, launches, and gatherings. We shoot the day as it happens and never turn it into a wedding.", image_1: pexels(2608517, 1400), image_2: pexels(3184291, 900) },
  { slug: "brand", label: "Brand", copy: "Headshots, team sessions, and pictures a business can use. Clear, current, and ready for a website or profile.", image_1: pexels(1181690, 1400), image_2: pexels(1181519, 900) },
];
async function main() {
  loadEnvFile(path.join(process.cwd(), ".env.local"));
  loadEnvFile(path.join(process.cwd(), ".env"));

  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST || "127.0.0.1",
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || "root",
    password: process.env.MYSQL_PASSWORD || "",
    database: process.env.MYSQL_DATABASE || "velvet_keepsake",
    namedPlaceholders: true,
  });

  async function seedIfEmpty(table, rows, insertFn) {
    const [existing] = await connection.query(`SELECT COUNT(*) AS c FROM ${table}`);
    if (existing[0].c > 0) {
      console.log(`- ${table}: already has ${existing[0].c} row(s), skipping`);
      return;
    }
    for (let i = 0; i < rows.length; i++) {
      await insertFn(rows[i], i);
    }
    console.log(`✓ ${table}: seeded ${rows.length} row(s)`);
  }

  await seedIfEmpty("hero_slides", heroSlides, (row, i) =>
    connection.query(
      "INSERT INTO hero_slides (image, place, sort_order) VALUES (:image, :place, :sort_order)",
      { ...row, sort_order: i }
    )
  );

  await seedIfEmpty("hero_stats", heroStats, (row, i) =>
    connection.query(
      "INSERT INTO hero_stats (value, suffix, label, sort_order) VALUES (:value, :suffix, :label, :sort_order)",
      { ...row, sort_order: i }
    )
  );

  await seedIfEmpty("services", services, (row, i) =>
    connection.query(
      "INSERT INTO services (title, copy, image, sort_order) VALUES (:title, :copy, :image, :sort_order)",
      { ...row, sort_order: i }
    )
  );

  await seedIfEmpty("spotlight", spotlight, (row, i) =>
    connection.query(
      "INSERT INTO spotlight (couple, type, location, image, sort_order) VALUES (:couple, :type, :location, :image, :sort_order)",
      { ...row, sort_order: i }
    )
  );

  // Extra frames for the first Waruni shoot — public Full gallery at /portfolio/{id}.
  {
    const [existingShoot] = await connection.query(
      "SELECT COUNT(*) AS c FROM shoot_images"
    );
    if (existingShoot[0].c > 0) {
      console.log(`- shoot_images: already has ${existingShoot[0].c} row(s), skipping`);
    } else {
      const [first] = await connection.query(
        "SELECT id FROM spotlight WHERE couple = :couple ORDER BY id ASC LIMIT 1",
        { couple: "Waruni & Asanka" }
      );
      if (first[0]) {
        const gallery = [
          "/spotlight/waruni-asanka-2.jpg",
          "/spotlight/waruni-asanka-3.jpg",
        ];
        for (let i = 0; i < gallery.length; i++) {
          await connection.query(
            "INSERT INTO shoot_images (spotlight_id, image, sort_order) VALUES (:spotlight_id, :image, :sort_order)",
            { spotlight_id: first[0].id, image: gallery[i], sort_order: i }
          );
        }
        console.log(`✓ shoot_images: seeded ${gallery.length} row(s) for spotlight ${first[0].id}`);
      } else {
        console.log("- shoot_images: no Waruni spotlight found, skipping");
      }
    }
  }

  await seedIfEmpty("page_blocks", pageBlocks, (row, i) =>
    connection.query(
      "INSERT INTO page_blocks (group_key, slot_key, eyebrow, title, body, image, sort_order) VALUES (:group_key, :slot_key, :eyebrow, :title, :body, :image, :sort_order)",
      { ...row, sort_order: i }
    )
  );

  await seedIfEmpty("packages", packages, (row, i) =>
    connection.query(
      "INSERT INTO packages (category, name, subtitle, price, badge, features, is_featured, sort_order) VALUES (:category, :name, :subtitle, :price, :badge, :features, :is_featured, :sort_order)",
      { ...row, sort_order: i }
    )
  );

  await seedIfEmpty("shutter_frames", shutterFrames, (row, i) =>
    connection.query(
      "INSERT INTO shutter_frames (title, category, image, featured, sort_order) VALUES (:title, :category, :image, :featured, :sort_order)",
      { ...row, sort_order: i }
    )
  );

  await seedIfEmpty("shutter_services", shutterServices, (row, i) =>
    connection.query(
      "INSERT INTO shutter_services (slug, label, copy, image_1, image_2, sort_order) VALUES (:slug, :label, :copy, :image_1, :image_2, :sort_order)",
      { ...row, sort_order: i }
    )
  );
  const [existingSettings] = await connection.query("SELECT COUNT(*) AS c FROM site_settings");
  if (existingSettings[0].c > 0) {
    console.log(`- site_settings: already has ${existingSettings[0].c} row(s), skipping`);
  } else {
    for (const [key, value] of Object.entries(heroSettings)) {
      await connection.query(
        "INSERT INTO site_settings (setting_key, setting_value) VALUES (:key, :value)",
        { key, value }
      );
    }
    console.log(`✓ site_settings: seeded ${Object.keys(heroSettings).length} row(s)`);
  }

  await connection.end();
  console.log("✓ Content seed complete");
}

module.exports = { main };

if (require.main === module) {
  main().catch((err) => {
    console.error("Content seed failed:", err.message);
    process.exit(1);
  });
}
