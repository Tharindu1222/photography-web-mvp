import Image from "next/image";

type Props = {
  size?: "hero" | "header" | "footer";
  className?: string;
};

/** Velvet Keepsake logo (white PNGs in /public). */
export default function Wordmark({ size = "header", className = "" }: Props) {
  if (size === "hero") {
    return (
      <Image
        src="/logo-stacked.png"
        alt=""
        width={660}
        height={300}
        priority
        className={`h-auto w-[min(70vw,26rem)] ${className}`}
      />
    );
  }

  return (
    <Image
      src="/logo-horizontal.png"
      alt="Velvet Keepsake"
      width={896}
      height={112}
      className={`w-auto ${size === "footer" ? "h-8" : "h-6 sm:h-7"} ${className}`}
    />
  );
}
