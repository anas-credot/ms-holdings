import { entities } from "@/content/entities";

export const reachTitle = "At the heart of regional and\ncross-border business networks";

export const reachIntro =
  "Operating for over a decade within English common law jurisdictions and highly regulated environments, including Abu Dhabi Global Market (ADGM), Dubai International Financial Centre (DIFC), and Qatar Financial Centre (QFC), MS Holdings has built a niche serving private clients, corporates, and institutions across complex cross-border mandates.";

export type ReachStat = {
  value: string;
  label: string;
  ring: string;
  body: string;
  cite?: string;
  list: string;
  items: string[];
  link?: { href: string; label: string };
};

export const reachStats: ReachStat[] = [
  {
    value: "6",
    label: "Entities",
    ring: "Ring I · The group",
    body: "MS Holdings unites its diverse entities, from capital and advisory to technology, education, and philanthropy, around a vision of enduring growth, innovation, and legacy.",
    list: "The entities",
    items: entities.map(({ name }) => name),
    link: { href: "/our-entities", label: "Explore all entities" },
  },
  {
    value: "500+",
    label: "Retained clients",
    ring: "Ring II · Clients",
    body: "As a registered CSP in both ADGM and DIFC, MS is trusted by family offices, institutional investors, and ambitious enterprises to structure entities with precision, implement best-in-class governance, and guide complex family strategies that create enduring value.",
    list: "Where MS works",
    items: ["Abu Dhabi, headquarters", "DIFC", "ADGM", "DMCC", "QFC", "Northern Emirates"],
    link: { href: "/our-entities#ms", label: "About MS" },
  },
  {
    value: "10+",
    label: "Years in common law jurisdictions",
    ring: "Ring III · Financial centres",
    body: "Our work in international financial centres such as ADGM, DIFC and QFC has always required disciplined systems and capable people.",
    cite: "Mohammed Shafeek, Founder and CEO",
    list: "Financial centres",
    items: [
      "Abu Dhabi Global Market (ADGM)",
      "Dubai International Financial Centre (DIFC)",
      "Qatar Financial Centre (QFC)",
    ],
  },
  {
    value: "100",
    label: "Professionals in India",
    ring: "Beyond the rings · India",
    body: "MS Holdings has launched its Global Capability Centre (GCC) in India. The Centre has commenced operations with approximately 100 professionals and has outlined an ambitious roadmap to scale beyond 2,000 high-skilled roles over the next five years.",
    list: "The centre",
    items: ["Based in Kerala, hiring across India", "Beyond 2,000 roles in five years"],
    link: {
      href: "/insights/ms-holdings-expands-india-footprint-with-launch-of-global-capability-centre-gcc",
      label: "Read the article",
    },
  },
];
