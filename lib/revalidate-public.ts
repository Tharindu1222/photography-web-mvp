import { revalidatePath, revalidateTag } from "next/cache";

/** Bust public marketing pages after admin CMS writes. */
export function revalidatePublicSite() {
  revalidateTag("public-content", "max");
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath("/packages");
  revalidatePath("/about");
  revalidatePath("/contact");
  revalidatePath("/reviews");
  revalidatePath("/shutter-vibes");
  revalidatePath("/shutter-vibes/portfolio");
  revalidatePath("/shutter-vibes/contact");
}
