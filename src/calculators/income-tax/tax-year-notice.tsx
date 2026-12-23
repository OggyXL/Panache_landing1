"use client";

import { useSyncExternalStore } from "react";
import { Notice } from "@/components/ui/notice";
import { toISODate, todayCalendarDate } from "@/lib/calendar";
import { formatLongDate, parseISODate } from "@/lib/calendar";
import { rulesExpired, TAX_RULES } from "./rules";

const noop = () => () => {};

/** States the financial year the rules apply to, and warns once it is over. */
export function TaxYearNotice() {
  // Compare against the visitor's date on the client only (pages are static).
  const expired = useSyncExternalStore(
    noop,
    () => rulesExpired(toISODate(todayCalendarDate())),
    () => false,
  );
  const start = formatLongDate(parseISODate(TAX_RULES.start)!);
  const end = formatLongDate(parseISODate(TAX_RULES.end)!);
  return expired ? (
    <Notice tone="warning">
      These calculations use the rules for <strong>{TAX_RULES.label}</strong> (
      {start} – {end}), which has ended. Rules for the current year may differ.
    </Notice>
  ) : (
    <Notice>
      Applicable year: <strong>{TAX_RULES.label}</strong> ({start} – {end}), for
      resident individuals. Rules last reviewed on{" "}
      {formatLongDate(parseISODate(TAX_RULES.lastReviewed)!)}.
    </Notice>
  );
}
