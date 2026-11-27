import { RecipesPage, recipesMetadata } from "@/components/pages/recipes-page";
import { recipePresets } from "@/lib/recipe-presets";
export const dynamicParams = false;
export function generateStaticParams() { return recipePresets.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { return recipesMetadata("en", (await params).slug); }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) { return <RecipesPage locale="en" slug={(await params).slug} />; }
