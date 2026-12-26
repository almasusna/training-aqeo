import { notFound } from "next/navigation";
import TestView from "@/components/TestView";
import { getPublicTest } from "@/db/content";

export default async function TestPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const test = await getPublicTest((await params).slug);
  if (!test) notFound();
  return <TestView test={test} />;
}
