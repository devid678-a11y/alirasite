import { verificationCategories } from "@/app/services/verification/category-data";
const details: Record<string,string> = {
 manometers: "Стрелочные, цифровые и образцовые манометры",
 niveliry: "Оптические, цифровые и лазерные нивелиры",
 taheometry: "Электронные и роботизированные тахеометры",
 dalnomery: "Лазерные и геодезические дальномеры",
 vesy: "Лабораторные, торговые и платформенные весы",
 gigrometry: "Психрометрические, цифровые гигрометры и термогигрометры",
 reflektometry: "Оптические (OTDR) и кабельные рефлектометры",
 "analizatory-spektra": "Радиочастотные, портативные и настольные анализаторы спектра",
 multimetry: "Цифровые, аналоговые и настольные мультиметры",
 oscillografy: "Цифровые, аналоговые осциллографы и осциллографы-регистраторы",
 termometry: "Жидкостные, биметаллические и электронные термометры",
 lineyki: "Металлические измерительные линейки разных диапазонов",
 shtangencirkuli: "Нониусные, цифровые и стрелочные штангенциркули",
 ruletki: "Металлические, геодезические и лотовые рулетки",
};
export const categorySeo = Object.fromEntries(Object.values(verificationCategories).map(c => [c.slug, {
 title: c.h1 + " в Москве — сроки | АЛИРА",
 description: c.h1 + " в Москве. " + details[c.slug] + ". Срок 10–15 рабочих дней. Срочная поверка по согласованию. Оставьте заявку на поверку.",
}]));
