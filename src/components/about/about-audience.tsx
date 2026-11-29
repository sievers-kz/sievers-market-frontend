import { AboutAudienceCard } from "./about-audience-card";
import { ABOUT_AUDIENCE } from "./about-labels";

/** Блок 3 «Для кого»: две карточки, колонка на телефоне и ряд с `md`. */
export function AboutAudience() {
  const { buyers, sellers } = ABOUT_AUDIENCE;

  return (
    <section aria-labelledby="about-audience-title" className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <h2 id="about-audience-title" className="sr-only">
        {ABOUT_AUDIENCE.title}
      </h2>
      <AboutAudienceCard
        title={buyers.title}
        text={buyers.text}
        link={{ label: buyers.linkLabel, href: buyers.href }}
      />
      <AboutAudienceCard
        title={sellers.title}
        text={sellers.text}
        link={{ label: sellers.linkLabel, href: sellers.href }}
      />
    </section>
  );
}
