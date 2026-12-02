import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "title generator",
  description: "title generator",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className="dark">
      <body className="min-h-screen bg-black text-white antialiased">
        {children}
      </body>
    </html>
  );
}
