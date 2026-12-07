import { cache } from "react";
import { unstable_cache } from "next/cache";
import { getPool } from "@/lib/db";
import type {
  HeroSlide,
  HeroStat,
  ServiceRow,
  SpotlightRow,
  ShootImage,
  PackageRow,
  PageBlock,
  PageBlockGroup,
  ShutterFrame,
  ShutterService,
  ShutterSettings,
} from "@/lib/db";
import {
  heroSlides as staticHeroSlides,
  heroStats as staticHeroStats,
  services as staticServices,
  spotlight as staticSpotlight,
  packages as staticPackages,
  categorySlides,
  testimonials,
  ctaContent,
  contactHero,
  homeImages,
  shutterFrames as staticShutterFramesContent,
  shutterServices as staticShutterServicesContent,
  shutterSettingsDefaults,
} from "@/lib/content";

const PUBLIC_CACHE = { tags: ["public-content"] as string[], revalidate: 60 };

// hero_kicker is shown as the tagline under the logo on the home hero.
export const defaultHeroSettings: Record<string, string> = {
  hero_kicker: "Your wedding story, framed beautifully across Sri Lanka.",
};

// about_intro_image is the photo beside the story text on the About page.
export const defaultAboutSettings: Record<string, string> = {
  about_intro_image:
    "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=1800&q=80",
};

const fetchHeroSlides = unstable_cache(
  async (): Promise<HeroSlide[]> => {
    try {
      const pool = getPool();
      const [rows] = await pool.query(
        "SELECT id, image, place, sort_order FROM hero_slides ORDER BY sort_order ASC, id ASC"
      );
      const list = rows as HeroSlide[];
      if (list.length > 0) return list;
    } catch {
      // fall through to static fallback
    }
    return staticHeroSlides.map((s, i) => ({ id: -1 - i, image: s.image, place: s.place, sort_order: i }));
  },
  ["hero-slides"],
  PUBLIC_CACHE
);

export const getHeroSlides = cache(async (): Promise<HeroSlide[]> => fetchHeroSlides());

export const getHeroStats = cache(async (): Promise<HeroStat[]> => {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT id, value, suffix, label, sort_order FROM hero_stats ORDER BY sort_order ASC, id ASC"
    );
    const list = rows as HeroStat[];
    if (list.length > 0) return list;
  } catch {
    // fall through to static fallback
  }
  return staticHeroStats.map((s, i) => ({ id: -1 - i, value: s.value, suffix: s.suffix, label: s.label, sort_order: i }));
});

export const getHeroSettings = cache(async (): Promise<Record<string, string>> => {
  const keys = Object.keys(defaultHeroSettings);
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN (:keys)",
      { keys }
    );
    const list = rows as { setting_key: string; setting_value: string }[];
    const map = { ...defaultHeroSettings };
    for (const row of list) {
      if (row.setting_key in defaultHeroSettings) map[row.setting_key] = row.setting_value;
    }
    return map;
  } catch {
    return defaultHeroSettings;
  }
});

export const getAboutSettings = cache(async (): Promise<Record<string, string>> => {
  const keys = Object.keys(defaultAboutSettings);
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN (:keys)",
      { keys }
    );
    const list = rows as { setting_key: string; setting_value: string }[];
    const map = { ...defaultAboutSettings };
    for (const row of list) {
      if (row.setting_key in defaultAboutSettings) map[row.setting_key] = row.setting_value;
    }
    return map;
  } catch {
    return defaultAboutSettings;
  }
});

const fetchServicesData = unstable_cache(
  async (): Promise<ServiceRow[]> => {
    try {
      const pool = getPool();
      const [rows] = await pool.query(
        "SELECT id, title, copy, image, sort_order FROM services ORDER BY sort_order ASC, id ASC"
      );
      const list = rows as ServiceRow[];
      if (list.length > 0) return list;
    } catch {
      // fall through to static fallback
    }
    return staticServices.map((s, i) => ({ id: -1 - i, ...s, sort_order: i }));
  },
  ["services"],
  PUBLIC_CACHE
);

export const getServicesData = cache(async (): Promise<ServiceRow[]> => fetchServicesData());

/** Full portfolio list, or a capped list for home spotlight (pass limit). */
const fetchSpotlightData = unstable_cache(
  async (limitKey: string): Promise<SpotlightRow[]> => {
    const capped = limitKey === "all" ? null : Number(limitKey);
    try {
      const pool = getPool();
      const [rows] = await pool.query(
        capped
          ? "SELECT id, couple, type, location, image, sort_order FROM spotlight ORDER BY sort_order ASC, id ASC LIMIT :limit"
          : "SELECT id, couple, type, location, image, sort_order FROM spotlight ORDER BY sort_order ASC, id ASC",
        capped ? { limit: capped } : undefined
      );
      const list = rows as SpotlightRow[];
      if (list.length > 0) return list;
    } catch {
      // fall through to static fallback
    }
    const fallback = staticSpotlight.map((s, i) => ({ id: -1 - i, ...s, sort_order: i }));
    return capped ? fallback.slice(0, capped) : fallback;
  },
  ["spotlight"],
  PUBLIC_CACHE
);

export const getSpotlightData = cache(async (limit?: number): Promise<SpotlightRow[]> => {
  const limitKey =
    typeof limit === "number" && limit > 0 ? String(Math.floor(limit)) : "all";
  return fetchSpotlightData(limitKey);
});

export const getSpotlightById = cache(async (id: number): Promise<SpotlightRow | null> => {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT id, couple, type, location, image, sort_order FROM spotlight WHERE id = :id",
      { id }
    );
    const list = rows as SpotlightRow[];
    if (list.length > 0) return list[0];
  } catch {
    // fall through
  }
  // Static seed rows use negative ids — only then scan the fallback list.
  if (id < 0) {
    const all = await getSpotlightData();
    return all.find((s) => s.id === id) ?? null;
  }
  return null;
});

export const getShootImages = cache(async (spotlightId: number): Promise<ShootImage[]> => {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT id, spotlight_id, image, sort_order FROM shoot_images WHERE spotlight_id = :spotlightId ORDER BY sort_order ASC, id ASC",
      { spotlightId }
    );
    return rows as ShootImage[];
  } catch {
    return [];
  }
});

const fetchPackagesData = unstable_cache(
  async (): Promise<PackageRow[]> => {
    try {
      const pool = getPool();
      const [rows] = await pool.query(
        "SELECT id, category, name, subtitle, price, badge, features, is_featured, sort_order FROM packages ORDER BY sort_order ASC, id ASC"
      );
      const list = rows as PackageRow[];
      if (list.length > 0) {
        // DECIMAL columns come back as strings from mysql2
        return list.map((p) => ({ ...p, price: Number(p.price) }));
      }
    } catch {
      // fall through to static fallback
    }
    return staticPackages.map((p, i) => ({ id: -1 - i, ...p, sort_order: i }));
  },
  ["packages"],
  PUBLIC_CACHE
);

export const getPackagesData = cache(async (): Promise<PackageRow[]> => fetchPackagesData());

function block(
  group: PageBlockGroup,
  i: number,
  fields: Pick<PageBlock, "slot_key" | "eyebrow" | "title" | "body" | "image">
): PageBlock {
  return { id: -1 - i, group_key: group, sort_order: i, ...fields };
}

function fallbackPageBlocks(group: PageBlockGroup): PageBlock[] {
  if (group === "category") {
    return categorySlides.map((s, i) =>
      block("category", i, {
        slot_key: `category-${i}`,
        eyebrow: "",
        title: s.label,
        body: s.copy,
        image: s.image,
      })
    );
  }
  if (group === "testimonial") {
    return testimonials.map((t, i) =>
      block("testimonial", i, {
        slot_key: `testimonial-${i}`,
        eyebrow: "",
        title: t.name,
        body: t.quote,
        image: t.photo,
      })
    );
  }
  if (group === "cta") {
    return [
      block("cta", 0, {
        slot_key: "cta",
        eyebrow: "",
        title: ctaContent.title,
        body: ctaContent.copy,
        image: ctaContent.image,
      }),
    ];
  }
  if (group === "contact_hero") {
    return [
      block("contact_hero", 0, {
        slot_key: "contact_hero",
        eyebrow: contactHero.eyebrow,
        title: contactHero.title,
        body: contactHero.copy,
        image: contactHero.image,
      }),
    ];
  }
  if (group === "login") {
    return [
      block("login", 0, {
        slot_key: "login",
        eyebrow: "",
        title: "",
        body: "",
        image: homeImages.loginBackground,
      }),
    ];
  }
  return [
    block("menu", 0, {
      slot_key: "menu",
      eyebrow: "",
      title: "",
      body: "",
      image: homeImages.menuBackground,
    }),
  ];
}

export const getSingletonBlock = cache(async (
  group: "cta" | "contact_hero" | "menu" | "login"
): Promise<PageBlock> => {
  const rows = await getPageBlocks(group);
  const row = rows[0] ?? fallbackPageBlocks(group)[0];
  if (!row) throw new Error(`Missing page block: ${group}`);
  return row;
});

const fetchPageBlocks = unstable_cache(
  async (group: PageBlockGroup): Promise<PageBlock[]> => {
    try {
      const pool = getPool();
      const [rows] = await pool.query(
        `SELECT id, group_key, slot_key, eyebrow, title, body, image, sort_order
         FROM page_blocks WHERE group_key = :group
         ORDER BY sort_order ASC, id ASC`,
        { group }
      );
      const list = rows as PageBlock[];
      if (list.length > 0) return list;
    } catch {
      // fall through to static fallback
    }
    return fallbackPageBlocks(group);
  },
  ["page-blocks"],
  PUBLIC_CACHE
);

export const getPageBlocks = cache(async (group: PageBlockGroup): Promise<PageBlock[]> =>
  fetchPageBlocks(group)
);

/** Parallel cached reads for multiple page_block groups (home). */
export async function getPageBlocksMany(
  groups: PageBlockGroup[]
): Promise<Record<PageBlockGroup, PageBlock[]>> {
  const unique = Array.from(new Set(groups));
  const rows = await Promise.all(unique.map((g) => getPageBlocks(g)));
  const out = {} as Record<PageBlockGroup, PageBlock[]>;
  unique.forEach((g, i) => {
    out[g] = rows[i];
  });
  return out;
}

function staticShutterFrames(): ShutterFrame[] {
  return staticShutterFramesContent.map((f, i) => ({
    id: -1 - i,
    title: f.title,
    category: f.category,
    image: f.image,
    featured: f.featured ? 1 : 0,
    sort_order: i,
  }));
}

const fetchShutterFrames = unstable_cache(
  async (): Promise<ShutterFrame[]> => {
    try {
      const pool = getPool();
      const [rows] = await pool.query(
        "SELECT id, title, category, image, featured, sort_order FROM shutter_frames ORDER BY sort_order ASC, id ASC"
      );
      const list = rows as ShutterFrame[];
      if (list.length > 0) return list;
    } catch {
      // fall through to static fallback
    }
    return staticShutterFrames();
  },
  ["shutter-frames"],
  PUBLIC_CACHE
);

export const getShutterFrames = cache(async (): Promise<ShutterFrame[]> => fetchShutterFrames());

/** First 5 featured frames in order; if none are featured, the first 5 frames. */
const fetchFeaturedShutterFrames = unstable_cache(
  async (): Promise<ShutterFrame[]> => {
    try {
      const pool = getPool();
      const [featuredRows] = await pool.query(
        "SELECT id, title, category, image, featured, sort_order FROM shutter_frames WHERE featured = 1 ORDER BY sort_order ASC, id ASC LIMIT 5"
      );
      const featured = featuredRows as ShutterFrame[];
      if (featured.length > 0) return featured;

      const [rows] = await pool.query(
        "SELECT id, title, category, image, featured, sort_order FROM shutter_frames ORDER BY sort_order ASC, id ASC LIMIT 5"
      );
      const list = rows as ShutterFrame[];
      if (list.length > 0) return list;
    } catch {
      // fall through to static fallback
    }
    return staticShutterFrames().slice(0, 5);
  },
  ["shutter-frames-featured"],
  PUBLIC_CACHE
);

export const getFeaturedShutterFrames = cache(async (): Promise<ShutterFrame[]> =>
  fetchFeaturedShutterFrames()
);

export const getShutterServices = cache(async (): Promise<ShutterService[]> => {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT id, slug, label, copy, image_1, image_2, sort_order FROM shutter_services ORDER BY sort_order ASC, id ASC"
    );
    const list = rows as ShutterService[];
    if (list.length > 0) return list;
  } catch {
    // fall through to static fallback
  }
  return staticShutterServicesContent.map((s, i) => ({ id: -1 - i, ...s, sort_order: i }));
});

const fetchShutterSettings = unstable_cache(
  async (): Promise<ShutterSettings> => {
    try {
      const pool = getPool();
      const [rows] = await pool.query(
        "SELECT setting_key, setting_value FROM site_settings WHERE setting_key LIKE 'shutter\\_%'"
      );
      const list = rows as { setting_key: string; setting_value: string }[];
      const map: ShutterSettings = { ...shutterSettingsDefaults };
      for (const row of list) {
        if (row.setting_key in shutterSettingsDefaults && row.setting_value.trim() !== "") {
          map[row.setting_key as keyof ShutterSettings] = row.setting_value;
        }
      }
      return map;
    } catch {
      return { ...shutterSettingsDefaults };
    }
  },
  ["shutter-settings"],
  PUBLIC_CACHE
);

export const getShutterSettings = cache(async (): Promise<ShutterSettings> =>
  fetchShutterSettings()
);
