import type { Metadata } from "next";
import "./globals.css";
import { GameProvider } from "./context/GameContext";

export const metadata: Metadata = {
  title: "Misión IA: Guardianes",
  description: "Aprende Ética de la IA jugando",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased">
        {/* ENVOLVEMOS TODA LA APP EN EL PROVEEDOR DEL JUEGO */}
        <GameProvider>
          {children}
        </GameProvider>
      </body>
    </html>
  );
}