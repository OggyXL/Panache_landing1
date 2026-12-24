import { calculatorLookup } from "@/calculators/lookup";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Container } from "@/components/ui/container";
import { pageMetadata } from "@/lib/seo";
import { SavedCalculators } from "./saved-calculators";

export const metadata = pageMetadata({
  title: "Your Calculators and History",
  description:
    "Your favorite calculators, recently used tools and calculation history, stored only in this browser.",
  path: "/saved",
  noindex: true,
});

export default function SavedPage() {
  return (
    <Container className="py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Your calculators", href: "/saved" },
        ]}
      />
      <h1 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">
        Your calculators
      </h1>
      <p className="mt-2 max-w-2xl text-fg-muted">
        Favorites, recently used calculators and your calculation history are
        stored only in this browser. Nothing here is sent to our servers.
      </p>
      <SavedCalculators lookup={calculatorLookup()} />
    </Container>
  );
}
