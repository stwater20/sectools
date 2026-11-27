import { RecipesPage, recipesMetadata } from "@/components/pages/recipes-page";
export const metadata = recipesMetadata("en");
export default function Page() { return <RecipesPage locale="en" />; }
