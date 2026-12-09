import type { Metadata } from "next";
import CategoryVerificationPreview from "../category-preview";
import {verificationCategories} from "../category-data";
import {categorySeo} from "../category-seo";
const seo = categorySeo["analizatory-spektra"];
const url = "/services/verification/spectrum-analyzers";
export const metadata: Metadata = {title:{absolute:seo.title},description:seo.description,alternates:{canonical:url},openGraph:{title:seo.title,description:seo.description,url},twitter:{title:seo.title,description:seo.description}};
export default function Page(){return <CategoryVerificationPreview category={verificationCategories["analizatory-spektra"]} live />;}
