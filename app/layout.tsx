import "./globals.css";

export const metadata = {
  title: "Scholar Base — AI Assistant Demo",
  description: "Live AI agent demo for Scholar Base Academy. Powered by Dropbot.AI.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
