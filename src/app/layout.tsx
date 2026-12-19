import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppLayout } from "@/components/layout/AppLayout";
import { Toaster } from "sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Shipping Quotation Manager | Team Leader Logistics",
  description:
    "Create, manage and share shipping quotations for Team Leader Logistics.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AppLayout>{children}</AppLayout>
        <Toaster
          position="top-center"
          richColors
          offset={12}
          mobileOffset={12}
          toastOptions={{
            classNames: {
              toast:
                "!w-[calc(100vw-24px)] !max-w-md !whitespace-normal !break-words",
            },
          }}
        />
      </body>
    </html>
  );
}
