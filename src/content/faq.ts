import { site } from "@/config/site";

export type FaqPart = string | { href: string; label: string };

export type Faq = { question: string; answer: FaqPart[] };

export const faqTitle = "Looking to learn more\nabout MS Holdings?";

export const faqIntro = "Can’t find what you’re looking for? Get in touch and our team will be glad to help.";

export const faqs: Faq[] = [
  {
    question: "What is MS Holdings?",
    answer: [
      "MS Holdings is a global corporate holding company, uniting diverse entities across sectors to drive enduring growth, foster innovation, and create lasting value and legacy. Its Founder and Group CEO is Mohammed Shafeek.",
    ],
  },
  {
    question: "Which entities make up the group?",
    answer: [
      "MS Holdings encompasses MS, Dot&, MS Kapital, E7 Estates, Kitaab, Cedrah and the MS Philanthropic Foundation — each focused on distinct yet interconnected sectors spanning advisory, innovation, technology, real estate, and social development.",
    ],
  },
  {
    question: "Where does MS Holdings operate?",
    answer: [
      "MS Holdings operates within English common law jurisdictions and highly regulated environments, including Abu Dhabi Global Market (ADGM), Dubai International Financial Centre (DIFC), and Qatar Financial Centre (QFC). Its Global Capability Centre (GCC) in India is operationally based in Kerala.",
    ],
  },
  {
    question: "Who does MS Holdings work with?",
    answer: [
      "MS Holdings has built a niche serving private clients, corporates, and institutions across complex cross-border mandates. Its founder works closely with business families, UHNIs, and private investment offices, guiding them through business transitions, succession, capital structuring, and cross-border strategies.",
    ],
  },
  {
    question: "What is the MS Philanthropic Foundation?",
    answer: [
      "The MS Philanthropic Foundation is the social impact arm of MS Holdings in India. It works closely with communities—uplifting potential, enabling opportunity, and building dignity for every individual.",
    ],
  },
  {
    question: "How can I get in touch?",
    answer: [
      "Email ",
      { href: `mailto:${site.contact.email}`, label: site.contact.email },
      ", or send us a message through the form on our ",
      { href: "/contact-us", label: "Contact us page" },
      ". Every great partnership begins with a shared purpose.",
    ],
  },
];
