import Hero from "@/components/Hero";
import CategoriesGrid from "@/components/CategoriesGrid";
import AdvantagesSection from "@/components/AdvantagesSection";
import FeaturedCourses from "@/components/FeaturedCourses";
import CTASection from "@/components/CTASection";
import { getCategories, getCourses } from "@/db/content";

export default async function Home() {
  const categories = await getCategories();
  const courses = await getCourses();
  return (
    <>
      <Hero />
      <CategoriesGrid categories={categories} />
      <AdvantagesSection />
      <FeaturedCourses courses={courses.slice(0, 4)} categories={categories} />
      <CTASection />
    </>
  );
}
