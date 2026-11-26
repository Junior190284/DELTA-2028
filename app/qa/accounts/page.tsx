import { notFound } from "next/navigation";
import QaAccountSelector from "@/components/qa/QaAccountSelector";

export const metadata = {
  title: "DELTA DEV LAB — QA Account Selector",
  description: "Lokalny selektor kont testowych QA",
};

export default function QaAccountsPage() {
  // Bezwzględna ochrona: blokada na środowisku Vercel oraz w trybie produkcyjnym
  const isVercel = !!process.env.VERCEL;
  const isProd = process.env.NODE_ENV === "production";
  const isDevLab = process.env.DELTA_ENVIRONMENT === "dev_lab";

  if (isVercel || (isProd && !isDevLab)) {
    notFound();
  }

  return <QaAccountSelector />;
}
