import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";

const items = [
  { icon: Twitter, href: "#", label: "Twitter" },
  { icon: Facebook, href: "#", label: "Facebook" },
  { icon: Instagram, href: "#", label: "Instagram" },
  { icon: Youtube, href: "#", label: "YouTube" },
];

export function SocialFloat() {
  return (
    <div
      className="fixed right-0 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-1 rounded-l-2xl bg-primary px-2 py-3 shadow-lg xl:flex"
      aria-label="Réseaux sociaux"
    >
      {items.map(({ icon: Icon, href, label }) => (
        <a
          key={label}
          href={href}
          className="rounded-lg p-2 text-primary-foreground transition-colors hover:bg-white/15"
          aria-label={label}
        >
          <Icon className="size-4" />
        </a>
      ))}
    </div>
  );
}
