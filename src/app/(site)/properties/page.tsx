import { Listings } from "@/public";
import { Suspense } from "react";
export const metadata = { title: "Explore properties" };
export default function Page() {
  return (
    <Suspense fallback={<section>Loading properties...</section>}>
      <Listings />
    </Suspense>
  );
}
