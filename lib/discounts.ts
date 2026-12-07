import type { RowDataPacket } from "mysql2";
import { getPool, type Discount } from "@/lib/db";

type DiscountRow = RowDataPacket & Discount;

function mapDiscount(row: DiscountRow): Discount {
  return {
    ...row,
    value: Number(row.value),
    active: Number(row.active),
  };
}

export async function resolveDiscount(opts: {
  code?: string | null;
  packageId: number;
  onDate?: string;
}): Promise<Discount | null> {
  const pool = getPool();
  const code = opts.code?.trim() || null;
  const onDate = opts.onDate || new Date().toISOString().slice(0, 10);
  const params = {
    code,
    packageId: opts.packageId,
    onDate,
  };

  const [rows] = await pool.query<DiscountRow[]>(
    `SELECT id, name, code, type, value, starts_at, ends_at, active,
            package_id, created_at, updated_at
     FROM discounts
     WHERE active = 1
       AND (package_id IS NULL OR package_id = :packageId)
       AND (starts_at IS NULL OR starts_at <= :onDate)
       AND (ends_at IS NULL OR ends_at >= :onDate)
       AND ${
         code
           ? "LOWER(TRIM(code)) = LOWER(:code)"
           : "code IS NULL"
       }
     ORDER BY (package_id = :packageId) DESC, id ASC
     LIMIT 1`,
    params
  );

  if (!rows[0]) {
    if (code) {
      throw Object.assign(new Error("Invalid or unavailable discount code"), {
        code: "INVALID_DISCOUNT",
      });
    }
    return null;
  }

  return mapDiscount(rows[0]);
}
