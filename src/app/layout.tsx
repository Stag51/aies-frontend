import "./globals.css";

export const metadata = {
  title: "AEIS Executive Researcher | Agentic Intelligence",
  description: "Advanced agentic research engine for high-stakes executive analysis.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="bg-[#050505] text-zinc-100 antialiased selection:bg-purple-500/30">
        {children}
      </body>
    </html>
  );
}
