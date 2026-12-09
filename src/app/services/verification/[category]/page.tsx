import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import CategoryVerificationPreview from "@/app/services/verification/category-preview";
import { verificationCategories } from "@/app/services/verification/category-data";
import { categorySeo } from "../category-seo";
type Props = { params: Promise<{ category: string }> };
export function generateStaticParams() { return Object.keys(verificationCategories).filter(c => c !== "analizatory-spektra").map(category => ({category})); }
export async function generateMetadata({params}: Props): Promise<Metadata> {
 const {category} = await params;
 if (category === "analizatory-spektra") permanentRedirect("/services/verification/spectrum-analyzers");
 const seo = categorySeo[category];
 if (!seo) notFound();
 return { title: {absolute:seo.title}, description:seo.description, alternates:{canonical:"/services/verification/"+category}, twitter:{title:seo.title,description:seo.description}, openGraph:{title:seo.title,description:seo.description,url:"/services/verification/"+category} };
}
export default async function Page({params}: Props) {
 const {category} = await params;
 if (category === "analizatory-spektra") permanentRedirect("/services/verification/spectrum-analyzers");
 const data = verificationCategories[category];
 if (!data) notFound();
 const url = "https://xn--80aapko5acgl.xn--p1ai/services/verification/" + category;
 const jsonLd = {"@context":"https://schema.org","@graph":[{"@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Главная",item:"https://xn--80aapko5acgl.xn--p1ai"},{"@type":"ListItem",position:2,name:"Поверка средств измерений",item:"https://xn--80aapko5acgl.xn--p1ai/services/verification"},{"@type":"ListItem",position:3,name:data.h1,item:url}]},{"@type":"Service",name:data.h1,url,description:categorySeo[category].description,areaServed:"Москва",provider:{"@type":"Organization",name:"ООО «Алира»",url:"https://xn--80aapko5acgl.xn--p1ai"}}]};
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}} /><CategoryVerificationPreview category={data} live /></>;
}
