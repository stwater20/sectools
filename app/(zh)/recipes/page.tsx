import { RecipesPage, recipesMetadata } from "@/components/pages/recipes-page";
export const metadata = recipesMetadata("zh");
export default function Page() { return <RecipesPage locale="zh" />; }
