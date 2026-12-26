import { LocaleProvider } from "@/context/LocaleContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <LocaleProvider>
      <Header />
      <main className="min-h-screen">{children}</main>
      <Footer />
    </LocaleProvider>
  );
}
