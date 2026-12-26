import { notFound } from "next/navigation";
import CourseDetail from "@/components/CourseDetail";
import { getCategories, getCourse } from "@/db/content";

export default async function CoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const course = await getCourse((await params).slug);
  if (!course) notFound();
  const category = (await getCategories()).find(
    (c) => c.id === course.category,
  );
  return <CourseDetail course={course} category={category} />;
}
