import LenisProvider from "@/components/provider/LenisProvider";
import "./globals.css";
import Footer from "@/components/layout/Footer";
import HydrationWrapper from "@/components/HydratedWrapper";
import StyledComponentsRegistry from "./registry";
import Navbar from "@/components/layout/Navber";
import PageTransition from "@/components/provider/PageTransition";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <StyledComponentsRegistry>
          <LenisProvider>
            <HydrationWrapper>
              <PageTransition>
                <Navbar />
                {children}
                <Footer />
              </PageTransition>
            </HydrationWrapper>
          </LenisProvider>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}