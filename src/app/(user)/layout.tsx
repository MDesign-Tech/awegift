import WhatsAppButton from "@/components/WhatsAppButton";
import Header from "@/components/header/Header";
import Footer from "@/components/Footer";
import Layout from "@/components/layout/Layout";

export default function UserLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
      <Layout>
        <Header />
        {children}
        <Footer />
        <WhatsAppButton />
      </Layout>
  );
}
