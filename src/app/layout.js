import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata = {
  title: "Ashley's | Unwind the Beauty",
  description: "Top quality, limited pieces. First come first serve.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className="h-full"
    >
      <body className={`${playfair.variable} ${inter.variable} min-h-full flex flex-col font-sans antialiased`}>
        <Header />
        <main className="flex-1 w-full">{children}</main>
      </body>
    </html>
  );
}
