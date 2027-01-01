import Admin from "@/admin";
export const metadata = {
  title: "Landmark CRM",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Admin>{children}</Admin>;
}
