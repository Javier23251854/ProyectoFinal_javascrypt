import type { Metadata } from "next";
import "./Sitio.css";
import { SesionProvider } from "./components/SesionContext";
import EncabezadoSitio from "./components/EncabezadoSitio";
import PieSitio from "./components/PieSitio";

export const metadata: Metadata = {
  title: "Centro de ayuda | SpaceGo",
  description:
    "Encuentra respuestas a tus preguntas y envía consultas de soporte en SpaceGo.",
  icons: {
    icon: "/centro-ayuda/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css"
        />
      </head>
      <body>
        <SesionProvider>
          <div className="app">
            <EncabezadoSitio />
            <main className="contenido-principal">{children}</main>
            <PieSitio />
          </div>
        </SesionProvider>
      </body>
    </html>
  );
}
