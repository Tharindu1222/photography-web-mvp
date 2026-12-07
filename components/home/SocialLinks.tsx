import { social } from "@/lib/content";

const linkClass =
  "flex h-10 w-10 items-center justify-center rounded-full border border-[#202622] bg-[#202622] text-white transition duration-200 hover:scale-105 hover:border-[#585254]";

export default function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <a
        href={social.facebook}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Facebook"
        className={linkClass}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
          <path d="M13.5 21v-7.5h2.5l.5-3H13.5V8.5c0-.9.25-1.5 1.5-1.5H16.5V4.3c-.6-.08-1.6-.15-2.5-.15-2.5 0-4 1.35-4 4v2.35H8v3h2v7.5h3.5Z" />
        </svg>
      </a>
      <a
        href={social.instagram}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
        className={linkClass}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          className="h-4 w-4"
        >
          <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
          <circle cx="12" cy="12" r="3.6" />
          <circle cx="16.9" cy="7.1" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      </a>
      <a
        href={social.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
        className={linkClass}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
          <path d="M12.04 3.5a8.46 8.46 0 0 0-7.2 12.87L3.5 20.5l4.27-1.3a8.46 8.46 0 1 0 4.27-15.7Zm0 1.5a6.96 6.96 0 1 1-3.55 12.95l-.25-.15-2.44.74.76-2.37-.16-.26A6.96 6.96 0 0 1 12.04 5Zm3.9 8.62c-.2-.1-1.2-.6-1.39-.66-.19-.07-.32-.1-.46.1-.14.2-.53.66-.65.8-.12.13-.24.15-.45.05-.6-.3-1.24-.7-1.79-1.24-.5-.5-.85-1-1.1-1.44-.13-.2-.02-.32.1-.44.13-.13.24-.3.36-.44.12-.15.16-.25.24-.4.08-.16.04-.3-.02-.4-.06-.1-.55-1.34-.76-1.83-.16-.4-.33-.36-.46-.36-.12 0-.32-.03-.5-.03-.16 0-.44.06-.6.24-.2.2-.75.72-.75 1.75s.77 2.03.88 2.17c.1.14 1.5 2.32 3.72 3.14 2.22.83 2.22.55 2.63.5.4-.03 1.28-.51 1.46-1.02.18-.5.18-.93.13-1.02-.05-.1-.2-.15-.4-.25Z" />
        </svg>
      </a>
    </div>
  );
}
