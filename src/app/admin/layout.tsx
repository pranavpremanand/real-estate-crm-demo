import Admin from "@/admin";
export const metadata = { title: "Landmark CRM" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Admin>{children}</Admin>;
}
