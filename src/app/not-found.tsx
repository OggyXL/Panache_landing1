import type { Metadata } from "next";
import Link from "next/link";
import { SearchBox } from "@/components/search-box";
import { buttonClasses } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <Container className="flex flex-col items-center py-24 text-center">
      <p className="text-sm font-semibold text-primary">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-3 max-w-md text-fg-muted">
        This page doesn&apos;t exist or hasn&apos;t been built yet. Try
        searching for a calculator.
      </p>
      <SearchBox className="mt-8 max-w-md text-left" />
      <Link href="/" className={buttonClasses("secondary", "md", "mt-6")}>
        Back to home
      </Link>
    </Container>
  );
}
