import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GREGÓRIO",
  description: "Crie figurinhas para WhatsApp com fundo removido, transparência preservada e ajuste manual.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
