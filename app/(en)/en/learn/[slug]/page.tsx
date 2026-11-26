import { LessonPage, learningMetadata } from "@/components/pages/learning-page";
import { lessons } from "@/lib/learning";
export const dynamicParams = false;
export function generateStaticParams() { return lessons.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { return learningMetadata("en", (await params).slug); }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) { return <LessonPage slug={(await params).slug} locale="en" />; }
