import { Detail } from "@/public";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  return { title: (await params).slug.replaceAll("-", " ") };
}
export default async function Page({ params }: Props) {
  return <Detail slug={(await params).slug} />;
}
