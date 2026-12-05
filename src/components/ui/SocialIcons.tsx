import type { ReactElement } from "react";

interface IconProps {
  className?: string;
}

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export const XIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export const InstagramIcon = ({ className }: IconProps) => (
  <svg {...base} className={className} aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
  </svg>
);

export const YoutubeIcon = ({ className }: IconProps) => (
  <svg {...base} className={className} aria-hidden>
    <path d="M2.5 17a24.1 24.1 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.6 49.6 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.1 24.1 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.6 49.6 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
    <path d="m10 15 5-3-5-3z" />
  </svg>
);

export const GithubIcon = ({ className }: IconProps) => (
  <svg {...base} className={className} aria-hidden>
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

export const DiscordIcon = ({ className }: IconProps) => (
  <svg {...base} className={className} aria-hidden>
    <path d="M8.5 7.2A14 14 0 0 1 12 6.8c1.2 0 2.4.15 3.5.4M7 17.3c1.6 1 3.2 1.5 5 1.5s3.4-.5 5-1.5M7 17.3c-.9-2.4-1.5-5-1.5-7.5 0-1 .3-1.6 1-2l1.5-.6.7 1.3M17 17.3c.9-2.4 1.5-5 1.5-7.5 0-1-.3-1.6-1-2l-1.5-.6-.7 1.3" />
    <circle cx="9.3" cy="12.6" r="1" fill="currentColor" />
    <circle cx="14.7" cy="12.6" r="1" fill="currentColor" />
  </svg>
);

export interface Social {
  name: string;
  href: string;
  Icon: (p: IconProps) => ReactElement;
}

export const SOCIALS: Social[] = [
  { name: "X / Twitter", href: "https://x.com", Icon: XIcon },
  { name: "Instagram", href: "https://instagram.com", Icon: InstagramIcon },
  { name: "YouTube", href: "https://youtube.com", Icon: YoutubeIcon },
  { name: "GitHub", href: "https://github.com", Icon: GithubIcon },
  { name: "Discord", href: "https://discord.com", Icon: DiscordIcon },
];
