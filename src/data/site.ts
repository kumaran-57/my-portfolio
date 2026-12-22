import { publicPath } from "@/lib/site-path";
function getSiteUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;

  try {
    const url = new URL(value);
    if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) {
      return url.origin + url.pathname.replace(/\/+$/, "");
    }
  } catch {
    return undefined;
  }
}

const ownerName = "Muthukumaran. R";
const location = { city: "Villupuram", region: "Tamil Nadu", country: "India" };

export const SITE_CONFIG = {
  ownerName,
  logo: publicPath("/icons/portfolio-logo.webp"),
  role: "AI/ML Engineer",
  location,
  locationLabel: `${location.city}, ${location.region}, ${location.country}`,
  availability: "Currently open to AI/ML and software engineering roles, internships, research collaborations, and remote opportunities.",
  description: `${ownerName} is an AI/ML engineer and M.E. Computer Science student in ${location.city}, working on medical image analysis and software development.`,
  siteUrl: getSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  social: {
    github: {
      label: "GitHub",
      url: "https://github.com/kumaran-57",
    },
    linkedin: {
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/muthukumaran-r007",
    },
    contact: {
      label: "Ping Me",
      href: "/contact",
    },
  },
} as const;

export function canonicalAlternates(path: string) {
  return SITE_CONFIG.siteUrl ? { canonical: `${SITE_CONFIG.siteUrl}${path}` } : undefined;
}
