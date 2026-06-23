import type { Metadata } from "next";
import { ThemeProvider } from "@/lib/theme";
import { EventStoreProvider } from "@/lib/event-store";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Steam Engine Catering - ERP",
  description: "Staff portal for The Steam Engine Catering",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("tse-theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme:dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <ThemeProvider>
          <EventStoreProvider>{children}</EventStoreProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
