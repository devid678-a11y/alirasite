"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Plus, X } from "lucide-react";
import styles from "./template-preview.module.css";
import { saveSubmission } from "@/app/actions/cms";
import { createPrivacyConsentReceipt } from "@/lib/privacyConsent";
import type { VerificationCategory } from "./category-data";

const offers: Record<string, { types: string[] }> = {
  niveliry: { types: ["Оптические нивелиры с компенсатором", "Цифровые нивелиры", "Лазерные нивелиры"] },
  taheometry: { types: ["Электронные тахеометры", "Безотражательные тахеометры", "Роботизированные тахеометры"] },
  dalnomery: { types: ["Лазерные дальномеры", "Геодезические электронные дальномеры"] },
  vesy: { types: ["Лабораторные весы", "Торговые весы", "Платформенные весы", "Настольные весы", "Электронные весы", "Автомобильные весы"] },
  gigrometry: { types: ["Психрометрические гигрометры (ВИТ)", "Цифровые гигрометры", "Термогигрометры"] },
  reflektometry: { types: ["Оптические рефлектометры (OTDR)", "Электрические кабельные рефлектометры", "Комбинированные оптические и электрические рефлектометры"] },
  "analizatory-spektra": { types: ["Радиочастотные анализаторы спектра", "Портативные анализаторы спектра", "Настольные анализаторы спектра", "Комбинированные анализаторы спектра и электрических цепей"] },
  ruletki: { types: ["Металлические измерительные рулетки", "Геодезические рулетки", "Рулетки с грузом (лотовые)", "Рулетки с вытяжной лентой и корпусом", "Рулетки с открытой рамой", "Рулетки различных классов точности"] },
  lineyki: { types: ["Металлические измерительные линейки", "Линейки разных диапазонов измерений"] },
  shtangencirkuli: { types: ["Штангенциркули с нониусом", "Цифровые штангенциркули", "Штангенциркули с круговой шкалой"] },
  multimetry: { types: ["Цифровые мультиметры", "Аналоговые мультиметры", "Портативные и настольные мультиметры"] },
  oscillografy: { types: ["Цифровые осциллографы", "Аналоговые осциллографы", "Осциллографы-регистраторы"] },
  termometry: { types: ["Жидкостные термометры", "Биметаллические термометры", "Электронные термометры"] },
  manometers: { types: ["Манометры показывающие", "Цифровые манометры", "Образцовые манометры"] },
  "akip-2203-1": { types: ["Мультиметр АКИП-2203/1"] },
};
const preparation: Record<string, string> = {
  manometers: "Укажите измеряемую среду, диапазон давления, класс точности и тип присоединения. Если прибор входит в состав установки, согласуйте условия демонтажа.",
  niveliry: "Укажите тип нивелира, модель и заводской номер. Наличие рейки и штатива, а также необходимость юстировки согласуйте до передачи прибора.",
  taheometry: "Укажите модель тахеометра и состав комплекта. Наличие отражателя, аккумуляторов и зарядного устройства согласуйте перед передачей.",
  dalnomery: "Укажите модель, диапазон измерений и назначение дальномера. Возможность поверки конкретного исполнения уточним по номеру в Госреестре.",
  vesy: "Укажите наибольший предел взвешивания, дискретность и место установки весов. Для крупных или стационарных весов согласуйте условия проведения работ.",
  gigrometry: "Укажите модель, диапазоны влажности и температуры, а также наличие внешних датчиков. Комплектность уточним по методике поверки.",
  reflektometry: "Укажите модель и тип рефлектометра, рабочие диапазоны и состав модулей. Необходимые кабели и оптические переходники согласуйте заранее.",
  multimetry: "Укажите модель, измеряемые величины и диапазоны. Состав щупов, измерительных проводов и принадлежностей уточним по методике поверки.",
  oscillografy: "Укажите модель, количество каналов, полосу частот и состав комплекта. Принадлежности и измерительные щупы согласуйте перед передачей.",
  termometry: "Укажите диапазон измерения, модель и тип датчика. Если датчик съёмный или используется в комплекте с преобразователем, сообщите об этом при заявке.",
  lineyki: "Укажите длину, тип линейки и сведения о маркировке. Очистите измерительные поверхности и сообщите о видимых повреждениях.",
  shtangencirkuli: "Укажите диапазон измерения, тип отсчёта и заводской номер при наличии. Сообщите о повреждениях губок и измерительных поверхностей.",
  ruletki: "Укажите длину ленты, класс точности и модель. До передачи проверьте читаемость шкалы и сообщите о повреждениях ленты.",
};
type DeviceRow = { name: string; quantity: string };

export default function CategoryVerificationPreview({ category, model, live = false }: { category: VerificationCategory; model?: string; live?: boolean }) {
  const offer = offers[category.slug];
  const [modalOpen, setModalOpen] = useState(false);
  const [devices, setDevices] = useState<DeviceRow[]>(model ? [{ name: model, quantity: "1" }] : []);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [comment, setComment] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModalOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [modalOpen]);

  const openRequest = () => {
    setSubmitted(false);
    setModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!phone.trim() && !email.trim()) {
      setError("Укажите телефон или email — достаточно одного контакта.");
      return;
    }
    setError("");
    if (!consent || sending) return;
    if (live) {
      setSending(true);
      try {
        const message = [comment, ...devices.filter(d => d.name.trim()).map(d => d.name + " — " + d.quantity + " шт.")].filter(Boolean).join("\n");
        const result = await saveSubmission({type:"verification",serviceSubtype:"verification",serviceName:"Поверка средств измерений", productName: category.h1, contact:{orgName:"",phone,email,message},consent:createPrivacyConsentReceipt(),submittedAt:new Date().toISOString()});
        if (!result.success) throw new Error("Submission failed");
      } catch { setError("Не удалось отправить заявку. Попробуйте ещё раз."); return; }
      finally { setSending(false); }
    }
    setSubmitted(true);
  };

  return (
    <div className={styles.page + " " + styles.commercialPage}>
      <nav className={styles.breadcrumbs} aria-label="Хлебные крошки">
        <Link href="/">Главная</Link><span>/</span><Link href="/services">Услуги</Link><span>/</span>
        <Link href={live ? "/services/verification" : "/template-preview/verification/catalog"}>Поверка средств измерений</Link><span>/</span>
        {model && <><Link href="/template-preview/verification/multimetry">Поверка мультиметров</Link><span>/</span></>}<span aria-current="page">{category.h1}</span>
      </nav>


      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>АЛИРА · ПОВЕРКА СРЕДСТВ ИЗМЕРЕНИЙ</p>
          <h1>{category.h1}</h1>
          <p className={styles.lead}>Организуем {category.serviceLabel.toLocaleLowerCase("ru-RU").replace(/^поверка /, "поверку ")} в Москве с оформлением результатов во ФГИС «Аршин».</p><ul className={styles.benefits}><li>Срочная поверка от 1 рабочего дня по согласованию</li><li>Забор и доставка в пределах МКАД</li></ul>
          <div className={styles.actions}>
            <button type="button" className={styles.primaryAction} onClick={openRequest}>Оставить заявку <ArrowRight size={18} aria-hidden="true" /></button>
            <a className={styles.phone} href="tel:+74952293948">+7 (495) 229-39-48</a>
          </div>
        </div>
        <aside className={styles.requestCard}>
          <p className={styles.cardEyebrow}>СТАНДАРТНЫЙ СРОК</p>
          <h2 className={styles.price}>10–15 рабочих дней</h2>
          <p className={styles.requestText}>Ускоренная поверка возможна по согласованию.</p>
          <button type="button" className={styles.primaryAction} onClick={openRequest}>Получить расчёт <ArrowRight size={16} aria-hidden="true" /></button>
        </aside>
      </section>

      {!live && category.slug === "multimetry" && <section className={styles.process}><h2>Поверка мультиметров по моделям</h2><div className={styles.cardGrid}><Link className={styles.infoCard} href="/template-preview/verification/model"><h3>АКИП-2203/1</h3><p>Поверка мультиметра →</p></Link></div></section>}<section className={styles.details}>
        <div className={styles.sectionHeading}><h2>{model ? "О приборе" : "Какие приборы принимаем на поверку"}</h2><p>Для первичной оценки потребуется название прибора, заводской номер и номер в Госреестре СИ (ФГИС «Аршин»).</p></div>
        {offer && <ul className={styles.instrumentList}>{offer.types.map(type => <li key={type}>{type}</li>)}</ul>}
        <p className={styles.requestText}>Возможность поверки конкретной модели и перечень операций уточняются по типу средства измерений и его методике поверки.</p>
      </section>
      {preparation[category.slug] && (
        <section className={styles.details}>
          <div className={styles.sectionHeading}>
            <h2>Что указать перед поверкой</h2>
            <p>{preparation[category.slug]}</p>
            <p><Link href="/registry">Проверить сведения в Госреестре СИ</Link></p>
          </div>
        </section>
      )}
      <section className={styles.process}>
        <h2>Сроки поверки</h2>
        <p className={styles.requestText}>Работаем по предоплате. Ускоренная поверка возможна по предварительному согласованию.</p>
        <div className={styles.tariffs}>{[["10–15 рабочих дней","Стандартный срок"],["6–7 рабочих дней","По согласованию"],["4–5 рабочих дней","По согласованию"],["1–3 рабочих дня","По согласованию"]].map(([time,rate]) => <div key={time}><strong>{time}</strong><span>{rate}</span></div>)}</div>
      </section>

      <section className={styles.process}>
        <div className={styles.processHeading}>
          <div><p className={styles.eyebrow}>ПОРЯДОК РАБОТЫ</p><h2>От заявки до результата</h2></div>
        </div>
        <div className={styles.steps}>
          <article className={styles.step}><span>01</span><h3>Заявка</h3><p>Направьте перечень оборудования.</p></article>
          <article className={styles.step}><span>02</span><h3>Согласование</h3><p>Уточним возможность поверки и согласуем сроки.</p></article>
          <article className={styles.step}><span>03</span><h3>Приём и поверка</h3><p>Примем оборудование и организуем работы.</p></article>
          <article className={styles.step}><span>04</span><h3>Получение результатов</h3><p>Оформим результаты и вернём оборудование.</p></article>
        </div>
      </section>

      <section className={styles.details}>
        <div className={styles.sectionHeading}><h2>Приём и доставка оборудования</h2><p>Приборы необходимо сдавать в чистом виде и рабочем состоянии. Электронные приборы — заряженными, с батарейками или блоками питания.</p><p>Заберём и привезём приборы в пределах МКАД. Доставка по предварительному согласованию.</p></div>
        <div className={styles.contactGrid}><article><h3>Адрес приёма</h3><p>ООО «АЛИРА», 123308, Москва, ул. Мнёвники, д. 3, корпус 1, офис 332.</p></article><article><h3>Режим работы</h3><p>Пн–Чт: 09:30–17:00<br/>Пт: 09:30–15:30</p></article><article><h3>Перед посещением</h3><p>Предварительно позвоните: <a href="tel:+74952293948">+7 (495) 229-39-48</a>.</p></article></div>
      </section>
      <section className={styles.process}><h2>Результаты поверки</h2><p className={styles.requestText}>Сведения о результатах поверки передаются во ФГИС «Аршин». При необходимости согласуем оформление дополнительных документов.</p></section>
      <section className={styles.cta}>
        <div><p>{category.serviceLabel.toLocaleUpperCase("ru-RU")}</p><h2>Закажите поверку</h2><span>Уточним возможность поверки и согласуем сроки проведения работ.</span></div>
        <button type="button" className={styles.ctaAction} onClick={openRequest}>Заказать поверку <ArrowRight size={17} aria-hidden="true" /></button>
      </section>

      {modalOpen && (
        <div className={styles.modalOverlay} role="presentation" onClick={(event) => {
          if (event.target === event.currentTarget) setModalOpen(false);
        }}>
          <section className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="request-title">
            <button type="button" className={styles.modalClose} onClick={() => setModalOpen(false)} aria-label="Закрыть окно"><X size={21} aria-hidden="true" /></button>
            {submitted ? (
              <div className={styles.modalSuccess}><h2 id="request-title">{live ? "Заявка отправлена" : "Форма заполнена"}</h2><p>{live ? "Мы свяжемся с вами для уточнения деталей." : "В локальном предпросмотре заявка не отправляется."}</p><button type="button" className={styles.primaryAction} onClick={() => setModalOpen(false)}>Закрыть</button></div>
            ) : (
              <form onSubmit={handleSubmit}>
                <p className={styles.cardEyebrow}>{category.serviceLabel.toLocaleUpperCase("ru-RU")}</p>
                <h2 id="request-title">Оставьте контакты — мы свяжемся</h2>
                <div className={styles.modalContactGrid}>
                  <label className={styles.modalField}><span>Телефон для связи</span><input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+7 (___) ___-__-__" autoComplete="tel" /></label>
                  <label className={styles.modalField}><span>Электронная почта</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="example@mail.ru" autoComplete="email" /></label>
                </div>
                <p className={styles.modalHint}>Телефон или email <strong>*</strong> — достаточно одного контакта.</p>
                <div className={styles.modalDevices}>
                  <h3>Список средств измерений</h3>
                  {devices.map((device, index) => (
                    <div className={styles.modalDeviceRow} key={index}>
                      <label className={styles.modalField}><span>Прибор {index + 1}</span><input value={device.name} onChange={(event) => setDevices((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item))} placeholder={category.inputHint} /></label>
                      <label className={styles.modalField}><span>Количество</span><input type="number" min="1" value={device.quantity} onChange={(event) => setDevices((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, quantity: event.target.value } : item))} /></label>
                      <button type="button" className={styles.removeDevice} onClick={() => setDevices((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label={"Удалить прибор " + (index + 1)}><X size={17} aria-hidden="true" /></button>
                    </div>
                  ))}
                  <button type="button" className={styles.addDevice} onClick={() => setDevices((current) => [...current, { name: "", quantity: "1" }])}><Plus size={16} aria-hidden="true" /> Добавить прибор</button>
                </div>
                <label className={styles.modalField}><span>Комментарий</span><textarea value={comment} onChange={(event) => setComment(event.target.value)} rows={3} placeholder="Дополнительная информация или пожелание по срокам." /></label>
                <label className={styles.modalConsent}><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required /><span>Даю отдельное согласие ООО «Алира» на обработку данных для рассмотрения заявки и связи со мной. <Link href="/agreement" target="_blank">Текст согласия</Link>. <strong>*</strong></span></label>
                <p className={styles.modalConsentHint}>Порядок обработки описан в <Link href="/privacy" target="_blank">политике конфиденциальности</Link>.</p>
                {error && <p className={styles.modalError} role="alert">{error}</p>}
                <button type="submit" disabled={sending} className={styles.primaryAction}>{sending ? "Отправляем…" : "Отправить заявку"} <ArrowRight size={17} aria-hidden="true" /></button>
                {!live && <p className={styles.localOnly}>В этом предпросмотре данные не отправляются.</p>}
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
