import TestList from "@/components/TestList";
import { getPublicTests } from "@/db/content";

export default async function TestingPage() {
  return <TestList tests={await getPublicTests()} />;
}
