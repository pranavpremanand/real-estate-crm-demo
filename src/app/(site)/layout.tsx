import Public from "@/site";
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <Public>{children}</Public>;
}
