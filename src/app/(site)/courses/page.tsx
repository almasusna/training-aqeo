import CoursesList from "@/components/CoursesList";
import { getCategories, getCourses } from "@/db/content";

export default async function CoursesPage() {
  return (
    <CoursesList
      courses={await getCourses()}
      categories={await getCategories()}
    />
  );
}
