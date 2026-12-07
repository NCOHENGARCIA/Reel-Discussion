import type { Metadata } from "next";
import ComplexPopPrototype from "./prototype-view";

export const metadata: Metadata = {
  title: "Complex Pop example — Signalroom",
  description: "An illustrative Instagram-to-local-study walkthrough for Signalroom.",
};

export default function ComplexPopExamplePage() {
  return <ComplexPopPrototype />;
}
