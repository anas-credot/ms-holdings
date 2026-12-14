import Link from "next/link";
import { SectionTitle } from "@/components/section-title";
import { SheenList } from "@/components/sheen-list";
import { TextLink } from "@/components/text-link";
import { entities, entitiesIntro } from "@/content/entities";

export function HomeEntities() {
  return (
    <section id="our-entities" data-rail="Our entities" data-rail-description="A diverse group." aria-labelledby="home-entities">
      <div className="page-x relative pt-20 md:pt-25 lg:pt-30">
        <div className="grid gap-6.25 lg:grid-cols-2 lg:gap-x-7.5">
          <SectionTitle
            eyebrow="Our entities"
            title="One vision, uniting diverse entities for enduring growth"
            id="home-entities"
            start={0.45}
          />
          <div>
            <p className="text-paragraph text-white/66">{entitiesIntro}</p>
            <TextLink href="/our-entities" className="mt-5 lg:mt-6.25">
              Explore all entities
            </TextLink>
          </div>
        </div>
        <SheenList className="home-entities-cells relative mt-10 grid overflow-hidden rounded-[2rem] md:mt-12.5 md:grid-cols-2 lg:mt-15 lg:grid-cols-3">
          {entities.map(({ slug, name, sector, blurb }) => (
            <li key={slug} className="-mr-px -mb-px border-r border-b border-white/9">
              <Link
                href={`/our-entities#${slug}`}
                className="home-entities-cell relative flex h-full flex-col justify-end gap-5 px-6 pt-15.5 pb-6.5 outline-offset-[-3px] transition-colors duration-400 hover:bg-white/[0.024] md:min-h-62.5 md:px-8 md:pt-17 md:pb-8.5"
              >
                <span className="eyebrow absolute top-6.5 right-15 left-6 text-white/42 md:top-7 md:right-17 md:left-8">{sector}</span>
                <h3 className="h6 max-md:text-[1.25rem] md:max-lg:text-[1.375rem]">{name}</h3>
                <p className="line-clamp-2 text-paragraph text-white/66">{blurb}</p>
                <i aria-hidden="true" className="arrow-ring absolute top-4.5 right-4.5 md:top-5.5 md:right-5.5" />
              </Link>
            </li>
          ))}
        </SheenList>
      </div>
    </section>
  );
}
