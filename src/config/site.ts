export const site = {
  name: "MS Holdings",
  description:
    "MS Holdings is a global corporate holding company, uniting diverse entities across sectors to drive enduring growth, foster innovation, and create lasting value and legacy.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.ms.holdings",
  locale: "en_AE",
  contact: {
    email: "contact@ms.holdings",
    phone: "+971 2 309 3344",
    address: ["Level 8, Tamouh Tower", "Al Reem Island, ADGM", "Abu Dhabi, UAE"],
    whatsapp: "",
  },
  social: [
    { label: "LinkedIn", href: "https://www.linkedin.com/company/ms-holdings-social/" },
    { label: "X", href: "https://x.com/msholdingsocial" },
    { label: "Instagram", href: "https://www.instagram.com/msholdingssocial/" },
  ],
} as const;
