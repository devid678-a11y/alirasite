import React from "react";
import Link from "next/link";
import { verificationCategories } from "./category-data";
import categoryStyles from "./template-preview.module.css";
import ServicesClient from "../ServicesClient";
import ServiceLanding from "../ServiceLanding";
import { getPagesData, getDocs } from "@/app/actions/cms";

export const metadata = {
  title: { absolute: "Поверка средств измерений — сроки и порядок работ | АЛИРА" },
  description: "Оставьте заявку на поверку средств измерений. АЛИРА уточнит возможность поверки, сроки и порядок передачи оборудования.",
  alternates: { canonical: "/services/verification" },
};

export default async function VerificationPage() {
  const pagesData = await getPagesData();
  const servicesData = pagesData.services;
  const allDocs = await getDocs();
  const labDocs = allDocs.filter((d: any) => d.category === "lab");

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Главная", "item": "https://xn--80aapko5acgl.xn--p1ai" },
          { "@type": "ListItem", "position": 2, "name": "Услуги", "item": "https://xn--80aapko5acgl.xn--p1ai/services" },
          { "@type": "ListItem", "position": 3, "name": "Поверка средств измерений", "item": "https://xn--80aapko5acgl.xn--p1ai/services/verification" }
        ]
      },
      {
        "@type": "Service",
        "name": "Поверка средств измерений",
        "serviceType": "Метрологическая поверка и калибровка СИ",
        "provider": {
          "@type": "Organization",
          "name": "ООО «Алира»",
          "url": "https://xn--80aapko5acgl.xn--p1ai"
        },
        "areaServed": "Москва и РФ",
        "description": "Проводим поверку широкого спектра средств измерений для предприятий и организаций с передачей сведений о результатах во ФГИС «АРШИН» в установленном порядке."
      }
    ]
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ServiceLanding
        eyebrow="АЛИРА / ПОВЕРКА СРЕДСТВ ИЗМЕРЕНИЙ"
        title="Поверка средств измерений"
        description="Проводим поверку широкого спектра средств измерений для предприятий и организаций. Поможем определить возможность поверки вашего оборудования, согласуем сроки, организуем проведение работ и оформление результатов. Работаем с различными категориями измерительных приборов — от распространённых средств измерений до сложного специализированного оборудования."
        primaryActionLabel="Оставить заявку"
        heroFootnote="ООО «АЛИРА» · Метрологические услуги для предприятий"
        asideTitle="Для начала достаточно контакта"
        asideDescription="Оставьте телефон или email. Мы свяжемся, уточним задачу и подскажем, какие сведения о приборе понадобятся."
        sendItems={[
          "Телефон или email для связи.",
          "Название прибора — по желанию.",
          "Марку, модель и характеристики можно сообщить позже.",
        ]}
        asideFootnote="Технические сведения можно добавить в комментарий или сообщить при разговоре."
        asideEmailText="Отправить заявку на info@aliracert.ru"
        sectionEyebrow="ВИДЫ ПОВЕРКИ"
        sectionTitle="Первичная и периодическая поверка"
        sectionDescription="Организуем проведение первичной и периодической поверки средств измерений в соответствии с действующими метрологическими требованиями."
        cards={[
          {
            title: "Первичная поверка",
            text: "Проводится до ввода средства измерений в эксплуатацию, а также после ремонта в предусмотренных законодательством случаях. Подтверждает соответствие установленным метрологическим требованиям.",
          },
          {
            title: "Периодическая поверка",
            text: "Проводится в процессе эксплуатации средств измерений через установленные межповерочные интервалы. Позволяет подтвердить соответствие прибора метрологическим требованиям для его дальнейшего применения.",
          },
        ]}
        note="Не знаете, нужна поверка или калибровка? Поможем разобраться и подобрать подходящую услугу с учётом назначения и области применения оборудования."
        processTitle="Как проходит поверка"
        steps={[
          {
            number: "01",
            title: "Оставьте заявку",
            text: "Укажите телефон или email. Название прибора можно добавить по желанию — при необходимости мы уточним сведения при общении.",
          },
          {
            number: "02",
            title: "Согласуйте условия",
            text: "Проверим возможность поверки, согласуем сроки и порядок передачи оборудования. При необходимости уточним технические характеристики.",
          },
          {
            number: "03",
            title: "Передайте оборудование",
            text: "Организуем проведение поверки в согласованные сроки. Сообщим о готовности приборов и порядке их получения.",
          },
          {
            number: "04",
            title: "Получите результаты",
            text: "По завершении поверки сведения о результатах вносятся во ФГИС «АРШИН» в установленном порядке. При необходимости оформляются дополнительные документы.",
          },
        ]}
        ctaEyebrow="ОБОРУДОВАНИЕ И ПОВЕРКА"
        ctaTitle="Поверка различных видов средств измерений"
        ctaDescription="Работаем с широким перечнем измерительного оборудования, используемого в промышленности, лабораториях, производстве и других сферах деятельности. Поможем организовать поверку электрических, радиотехнических, оптических, геометрических, температурных, механических и других средств измерений. Не нашли свой прибор в перечне? Оставьте заявку — уточним возможность поверки."
        ctaActionLabel="Оставить заявку"
        relatedHref="/services/gosreestr"
        relatedLabel="Нужны испытания для утверждения типа?"
      />
      <section className={categoryStyles.page + " " + categoryStyles.commercialPage}>
        <div className={categoryStyles.process}><h2>Поверка по категориям приборов</h2><ul className={categoryStyles.instrumentList}>{Object.values(verificationCategories).map(c => <li key={c.slug}><Link href={"/services/verification/"+(c.slug === "analizatory-spektra" ? "spectrum-analyzers" : c.slug)}>{c.h1} →</Link></li>)}</ul></div>
      </section>
      <ServicesClient servicesData={servicesData} labDocs={labDocs} requestForm="calibration" fixedServiceSubtype="verification" />
    </div>
  );
}
