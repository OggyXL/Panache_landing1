"use client";

import { createContext, useContext, type ReactNode } from "react";

export interface CalculatorInfo {
  slug: string;
  title: string;
  href: string;
  /** Finance and health: never saved to history without the user asking. */
  sensitive: boolean;
}

const CalculatorContext = createContext<CalculatorInfo | null>(null);

/** Tells the result panel which calculator it belongs to. */
export function CalculatorProvider({
  info,
  children,
}: {
  info: CalculatorInfo;
  children: ReactNode;
}) {
  return <CalculatorContext value={info}>{children}</CalculatorContext>;
}

export function useCalculatorInfo() {
  return useContext(CalculatorContext);
}
