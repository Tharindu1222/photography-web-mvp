export const brand = {
  name: "Velvet Keepsake",
  tagline: "Sri Lanka's Finest Wedding Photography",
  intro: "Your Wedding Keepsake is Waiting.",
  email: "velvetkeepsakeweddings@gmail.com",
  phone: "+94 71 672 3036",
  address: "Colombo, Sri Lanka",
};

export const social = {
  facebook: "https://www.facebook.com/velvetkeepsake",
  instagram: "https://www.instagram.com/velvetkeepsake",
  whatsapp: "https://wa.me/94716723036",
};

// Sister studio for photography that is not a wedding.
export const shutterVibes = {
  name: "Shutter Vibes",
  href: "/shutter-vibes",
};

// Shutter Vibes branding, used only on the /shutter-vibes section of the site.
export const shutterBrand = {
  name: "Shutter Vibes",
  logo: "/Creamy%20Vibes%20Shutter%20Logo.png",
  logoWidth: 1941,
  logoHeight: 810,
  byline: "By Pamod Chithraka",
  home: "/shutter-vibes",
};

export function isShutterVibesPath(pathname: string) {
  return pathname === shutterVibes.href || pathname.startsWith(`${shutterVibes.href}/`);
}

export const heroSlides = [
  {
    image:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=2400&q=90",
    place: "Sigiriya",
  },
  {
    image:
      "https://images.unsplash.com/photo-1529636798458-92182e662485?w=2400&q=90",
    place: "Galle",
  },
  {
    image:
      "https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=2400&q=90",
    place: "Ella",
  },
  {
    image:
      "https://images.unsplash.com/photo-1502635385003-ee1e6a1a742d?w=2400&q=90",
    place: "Mirissa",
  },
];

export const heroStats = [
  { value: 480, suffix: "+", label: "Weddings Captured" },
  { value: 25, suffix: "+", label: "Locations Island-Wide" },
  { value: 12, suffix: "", label: "Years of Craft" },
  { value: 98, suffix: "%", label: "Couples Who Refer Us" },
];

export const destinations = [
  "Colombo",
  "Kandy",
  "Galle",
  "Ella",
  "Sigiriya",
  "Nuwara Eliya",
  "Mirissa",
  "Bentota",
  "Trincomalee",
  "Jaffna",
  "Anuradhapura",
  "Yala",
  "Negombo",
  "Hikkaduwa",
  "Wadduwa",
];

export const services = [
  {
    title: "Wedding Photography",
    copy: "Elegantly composed and natural images that reflect your unique love story — candid and classic frames remembered as vividly as they were lived.",
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&q=80",
  },
  {
    title: "Island Destination Weddings",
    copy: "On-location photography across Sri Lanka's most breathtaking backdrops — from tropical southern shores to misty hill-country estates.",
    image:
      "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=1200&q=80",
  },
  {
    title: "Pre-Wedding & Engagement Shoots",
    copy: "Romantic sessions at the island's most scenic spots — Galle's ramparts, Ella's tea hills, Sigiriya's plains — before the big day arrives.",
    image:
      "https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=1200&q=80",
  },
  {
    title: "Heritage Ceremonies",
    copy: "Deep cultural understanding for traditional Sri Lankan celebrations — rituals, colour, and joy documented with reverence and craft.",
    image:
      "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=1200&q=80",
  },
];

export const spotlight = [
  {
    couple: "Waruni & Asanka",
    type: "Wedding Photography",
    location: "Sri Lanka",
    image: "/spotlight/waruni-asanka-1.jpg",
  },
  {
    couple: "Waruni & Asanka",
    type: "Wedding Photography",
    location: "Sri Lanka",
    image: "/spotlight/waruni-asanka-2.jpg",
  },
  {
    couple: "Waruni & Asanka",
    type: "Wedding Photography",
    location: "Sri Lanka",
    image: "/spotlight/waruni-asanka-3.jpg",
  },
  {
    couple: "Mihiri & Simon",
    type: "Casual Shoot",
    location: "Galle",
    image:
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1000&q=80",
  },
  {
    couple: "Anna & Vladimir",
    type: "Destination Wedding",
    location: "Bentota",
    image:
      "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=1000&q=80",
  },
  {
    couple: "Celia & Tom",
    type: "Wedding Photography",
    location: "Kandy",
    image:
      "https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=1000&q=80",
  },
  {
    couple: "Laura & Amar",
    type: "Wedding Photography",
    location: "Mirissa",
    image:
      "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?w=1000&q=80",
  },
  {
    couple: "Helen & Dilrukshan",
    type: "Wedding Photography",
    location: "Colombo",
    image:
      "https://images.unsplash.com/photo-1460978812857-470ed1c77af0?w=1000&q=80",
  },
  {
    couple: "Inami & Dimuth",
    type: "Casual Shoot",
    location: "Ella",
    image:
      "https://images.unsplash.com/photo-1583939411023-14783179e581?w=1000&q=80",
  },
];

export const packages = [
  // Pre-Shoot Packages
  {
    category: "Pre-Shoot",
    name: "Simple Bliss",
    subtitle: "",
    price: 25000,
    badge: "",
    features: [
      "2 Hours Session at a Preferred Location",
      "1 Outfit Change",
      "50 Professionally Retouched High-Resolution Images",
      "Online Gallery",
    ].join("\n"),
    is_featured: 0,
  },
  {
    category: "Pre-Shoot",
    name: "Memories in Frame",
    subtitle: "",
    price: 40000,
    badge: "",
    features: [
      "3 Hours Session (Up to 2 Locations)",
      "2–3 Outfit Changes",
      "80 Professionally Retouched High-Resolution Images",
      "Online Gallery + USB",
      "1 Framed Enlargement (12×18)",
    ].join("\n"),
    is_featured: 0,
  },
  {
    category: "Pre-Shoot",
    name: "Artful Romance",
    subtitle: "",
    price: 55000,
    badge: "",
    features: [
      "4 Hours Session (Multiple Locations)",
      "Unlimited Outfit Changes During Session",
      "100+ Professionally Retouched High-Resolution Images",
      "Online Gallery + USB",
      "1 Framed Enlargement (16×24)",
      "Optional Add-on: 8×24 Fine Art Story Album with Box (+Rs. 25,000)",
    ].join("\n"),
    is_featured: 0,
  },
  // Engagement Packages
  {
    category: "Engagement",
    name: "Velvet Promise",
    subtitle: "",
    price: 35000,
    badge: "",
    features: [
      "Main Photo Session at Preferred Location",
      "2 Hours Coverage",
      "50 Professionally Retouched High-Resolution Images",
      "All Unedited Photos Included (USB or Online Gallery)",
    ].join("\n"),
    is_featured: 0,
  },
  {
    category: "Engagement",
    name: "Keepsake Bond",
    subtitle: "",
    price: 50000,
    badge: "",
    features: [
      "Main Session at Preferred Location + Registration & Reception Coverage",
      "5 Hours Coverage",
      "150 Professionally Retouched High-Resolution Images",
      "All Unedited Photos Included",
      "1 Framed Enlargement (12×18)",
    ].join("\n"),
    is_featured: 0,
  },
  {
    category: "Engagement",
    name: "Golden Vows",
    subtitle: "",
    price: 70000,
    badge: "",
    features: [
      "Main Session at Preferred Location + Registration & Reception Coverage",
      "6 Hours Coverage",
      "200 Professionally Retouched High-Resolution Images",
      "All Unedited Photos Included",
      "Fine Art Story Album (8×24, 40 Pages) with Box",
      "1 Framed Enlargement (16×24)",
    ].join("\n"),
    is_featured: 0,
  },
  // Wedding Packages
  {
    category: "Wedding",
    name: "Velvet Classic",
    subtitle: "",
    price: 85000,
    badge: "",
    features: [
      "Bride & Groom Getting Ready Coverage (Hotel/Home)",
      "Main Photo Session at Preferred Location",
      "Wedding Ceremony + Reception Coverage",
      "8 Hours Coverage · 1 Photographer",
      "200 Professionally Retouched High-Resolution Images",
      "All Unedited Photos (USB/Online Gallery)",
      "+Rs. 25,000 for Preshoots · +Rs. 30,000 for Homecoming Shoots",
    ].join("\n"),
    is_featured: 1,
  },
  {
    category: "Wedding",
    name: "Velvet Elegance",
    subtitle: "Wedding Only + 01 Album",
    price: 120000,
    badge: "",
    features: [
      "Bride & Groom Getting Ready Coverage",
      "Main Photo Session at Preferred Location",
      "Wedding Ceremony + Reception Coverage",
      "10 Hours Coverage · 2 Photographers",
      "250 Professionally Retouched Images",
      "All Unedited Photos",
      "Premium Album (10×24, 60 Pages) with Box",
      "1 Framed Enlargement (16×24) + 1 Framed Enlargement (12×18)",
    ].join("\n"),
    is_featured: 0,
  },
  {
    category: "Wedding",
    name: "Velvet Signature",
    subtitle: "Wedding Only + 01 Album",
    price: 150000,
    badge: "Most Chosen",
    features: [
      "Bride & Groom Getting Ready Coverage",
      "Main Session + Full Wedding Ceremony & Reception",
      "10 Hours Coverage · 2 Photographers",
      "350 Professionally Retouched Images",
      "All Unedited Photos",
      "Story Album (12×30, 60 Pages) with Box",
      "2 Framed Enlargements (16×24) + 1 Framed Enlargement (12×18)",
      "100 Thanking Cards",
    ].join("\n"),
    is_featured: 1,
  },
  {
    category: "Wedding",
    name: "Velvet Luxury",
    subtitle: "Wedding Only + 02 Albums",
    price: 180000,
    badge: "",
    features: [
      "Bride & Groom Getting Ready Coverage",
      "Main Session + Wedding Ceremony + Reception",
      "12 Hours Coverage · 2 Photographers",
      "400+ Professionally Retouched Images",
      "All Unedited Photos",
      "Story Album (12×30, 60 Pages) with Box + Family Album (8×24)",
      "2 Framed Enlargements (16×24) + 1 Framed Enlargement (12×18)",
      "150 Thanking Cards",
    ].join("\n"),
    is_featured: 0,
  },
  {
    category: "Wedding",
    name: "Velvet Royal",
    subtitle: "Wedding Only + 02 Albums",
    price: 200000,
    badge: "",
    features: [
      "Bride & Groom Getting Ready Coverage",
      "Main Session + Full Wedding Ceremony & Reception",
      "12 Hours Coverage · 2 Photographers",
      "450+ Professionally Retouched Images",
      "All Unedited Photos",
      "Story Album (12×30, 60 Pages) with Box + Family Album (8×24)",
      "2 Framed Enlargements (16×24) + 2 Framed Enlargements (12×18)",
      "200 Thanking Cards",
    ].join("\n"),
    is_featured: 1,
  },
  {
    category: "Wedding",
    name: "Most Popular",
    subtitle: "Wedding Only + Preshoot + 02 Albums",
    price: 200000,
    badge: "Most Popular",
    features: [
      "Pre Casual Shoot: 4 Hours at a Preferred Location & Theme, with a Preshoot Slideshow for the Wedding Day",
      "Bride & Groom Getting Ready at the Hotel",
      "Main Photo Session at Preferred Location",
      "Wedding Ceremony and Reception Coverage",
      "10 Hours Coverage · 2 Photographers",
      "12×30 Fine Art Story Album with Box (60 Pages)",
      "8×24 Magazine Family or Preshoot Album",
      "16×24 Two Enlargements + 12×18 One Enlargement",
      "150 Thanking Cards",
      "350 Professionally Retouched Images & All Unedited Photos on USB",
    ].join("\n"),
    is_featured: 0,
  },
  // Special Offers
  {
    category: "Special Offer",
    name: "Wedding Glow",
    subtitle: "Premium Album + Wedding Video",
    price: 150000,
    badge: "Special Offer",
    features: [
      "Main Photo Session + Wedding Ceremony + Reception",
      "10 Hours Coverage · 2 Photographers",
      "300+ Professionally Retouched Images",
      "All Unedited Photos",
      "Premium Album (12×24, 50 Pages) with Box",
      "2 Framed Enlargements (16×24)",
      "100 Thanking Cards",
      "Wedding Highlight Video Coverage",
    ].join("\n"),
    is_featured: 0,
  },
  {
    category: "Special Offer",
    name: "Special Wedding Package",
    subtitle: "Premium Album",
    price: 120000,
    badge: "Special Offer",
    features: [
      "Main Photo Session + Wedding Ceremony + Reception",
      "10 Hours Coverage · 2 Photographers",
      "250+ Professionally Retouched Images",
      "All Unedited Photos",
      "Premium Album (12×24, 50 Pages) with Box",
      "2 Framed Enlargements (16×24)",
      "100 Thanking Cards",
    ].join("\n"),
    is_featured: 0,
  },
  {
    category: "Special Offer",
    name: "Special Wedding Package",
    subtitle: "Enlargements + Thanking Cards",
    price: 85000,
    badge: "Special Offer",
    features: [
      "Main Photo Session + Wedding Ceremony + Reception",
      "10 Hours Coverage · 1 Photographer",
      "250+ Professionally Retouched Images",
      "All Unedited Photos",
      "2 Framed Enlargements (16×24) + 1 Framed Enlargement (12×18)",
      "100 Thanking Cards",
    ].join("\n"),
    is_featured: 0,
  },
];

export const testimonials = [
  {
    name: "Dilthi Fernando",
    photo:
      "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=400&q=80",
    quote:
      "An incredible team with a unique style of capturing moments — the edit is perfect, and every frame feels intentional.",
  },
  {
    name: "Imalsha & Shanaka",
    photo:
      "https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=400&q=80",
    quote:
      "We had never experienced professional photography until our wedding day. They were the first name that came to mind — and they exceeded it.",
  },
  {
    name: "Dinithi Bandara",
    photo:
      "https://images.unsplash.com/photo-1460978812857-470ed1c77af0?w=400&q=80",
    quote:
      "Professionalism shines through every picture. The quality, editing, and creativity were amazing and mesmerizing.",
  },
  {
    name: "Thamara Rajawardena",
    photo:
      "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?w=400&q=80",
    quote:
      "The photographer you can trust. Efficient, friendly, and albums delivered on time — not years later.",
  },
];

// Fallback photos when page_blocks has no rows yet.
export const homeImages = {
  introMedia:
    "https://images.unsplash.com/photo-1529636798458-92182e662485?w=2400&q=85",
  cta: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=2400&q=85",
  menuBackground:
    "https://images.unsplash.com/photo-1519741497674-611481863552?w=2000&q=75",
  loginBackground: "/images/beyond/dreamy_sunset_reflections_on_water.webp",
};

export const ctaContent = {
  title: "Let Us Capture Your Wedding Journey",
  copy: "Connect with us to discuss your photography needs, wherever in Sri Lanka your celebration awaits.",
  image: homeImages.cta,
};

export const contactHero = {
  eyebrow: "Contact",
  title: "Let us capture your wedding journey",
  copy: "Connect with us to discuss your wedding photography needs, wherever in Sri Lanka your celebration awaits.",
  image: homeImages.introMedia,
};

export const bookingSlides = [
  "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=1200&q=80",
  "https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=1200&q=80",
  "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=1200&q=80",
  "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?w=1200&q=80",
];

export const categorySlides = [
  {
    label: "Weddings",
    copy: "Elegantly composed, natural frames that reflect your unique love story. From the getting-ready moments to the final dance, candid and classic images are remembered as vividly as they were lived.",
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?w=1400&q=80",
  },
  {
    label: "Engagement",
    copy: "Romantic sessions at the island's most scenic spots, from Galle's ramparts to Ella's tea hills and Sigiriya's plains, before the big day arrives.",
    image:
      "https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=1400&q=80",
  },
  {
    label: "Casual Shoots",
    copy: "Relaxed, unposed sessions that capture the chemistry between you. Playful, personal and beautifully honest.",
    image:
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1400&q=80",
  },
];

export const insights = [
  {
    slug: "golden-hour-island",
    image:
      "https://images.unsplash.com/photo-1583939411023-14783179e581?w=1400&q=80",
    title: "Chasing Golden Hour Across the Island",
    excerpt:
      "Fine art wedding photography that preserves the essence of your love story — elegant, timeless images composed across Sri Lanka's finest light.",
  },
  {
    slug: "timeless-art",
    image:
      "https://images.unsplash.com/photo-1460978812857-470ed1c77af0?w=1400&q=80",
    title: "Where Your Love Story Becomes Timeless Art",
    excerpt:
      "We transform wedding moments into heirlooms — landscapes, light, and quiet detail composed as lasting art.",
  },
];

export const faqs = [
  {
    q: "How do I book Velvet Keepsake for my wedding?",
    a: "Fill out our reserve form and our team will reach out within a day or two to discuss packages, availability, and your vision.",
  },
  {
    q: "Do you travel across Sri Lanka for weddings?",
    a: "Yes. We cover weddings and shoots island-wide — Colombo, Kandy, Galle, Ella, Sigiriya, Mirissa, and beyond.",
  },
  {
    q: "What is included in your packages?",
    a: "Day coverage focused on natural and candid moments, with options for pre-wedding shoots, engagement sessions, and customizations. Contact us for current collections.",
  },
  {
    q: "Can I have a pre-wedding or engagement shoot?",
    a: "Absolutely — we love planning these at the island's most scenic spots, from tea estates in the hills to ancient forts on the coast.",
  },
  {
    q: "How far in advance should I book?",
    a: "As early as possible, especially for peak wedding season (Dec–Mar) and popular hill-country dates, to secure your day.",
  },
];

// Shutter Vibes fallbacks (also the DB seed values). Used when the DB is empty or unreachable.
function shutterPhoto(id: number, width: number) {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;
}

// Same data and order as the shutterFrames seed rows in scripts/seed-content.js; keep both in sync.
export const shutterFrames = [
  { title: "Street portrait", category: "Portraits", image: shutterPhoto(1239291, 1200), featured: true },
  { title: "Studio portrait", category: "Portraits", image: shutterPhoto(1689731, 1200), featured: true },
  { title: "Personal portrait", category: "Portraits", image: shutterPhoto(2379004, 1200), featured: false },
  { title: "Portrait session", category: "Portraits", image: shutterPhoto(774909, 1200), featured: false },
  { title: "Live event", category: "Events", image: shutterPhoto(2608517, 1200), featured: true },
  { title: "Editorial portrait", category: "Portraits", image: shutterPhoto(2709388, 1200), featured: true },
  { title: "Brand headshot", category: "Brand", image: shutterPhoto(1181690, 1200), featured: false },
  { title: "Brand story", category: "Brand", image: shutterPhoto(1181519, 1200), featured: false },
  { title: "Team session", category: "Brand", image: shutterPhoto(3184291, 1200), featured: true },
] as const;

export const shutterServices = [
  {
    slug: "portraits",
    label: "Portraits",
    copy: "Individuals, families, and personal sessions. Natural light where it works, studio light where it does not.",
    image_1: shutterPhoto(1239291, 1400),
    image_2: shutterPhoto(2379004, 900),
  },
  {
    slug: "events",
    label: "Events",
    copy: "Birthdays, graduations, launches, and gatherings. We shoot the day as it happens and never turn it into a wedding.",
    image_1: shutterPhoto(2608517, 1400),
    image_2: shutterPhoto(3184291, 900),
  },
  {
    slug: "brand",
    label: "Brand",
    copy: "Headshots, team sessions, and pictures a business can use. Clear, current, and ready for a website or profile.",
    image_1: shutterPhoto(1181690, 1400),
    image_2: shutterPhoto(1181519, 900),
  },
] as const;

export const shutterSettingsDefaults = {
  shutter_hero_image: shutterPhoto(1689731, 2000),
  shutter_closing_image: shutterPhoto(2379004, 2400),
  shutter_phone: brand.phone,
  shutter_email: brand.email,
  shutter_address: brand.address,
};
