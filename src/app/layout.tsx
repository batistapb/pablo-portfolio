import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/components/language-provider";
import { LanguageSwitcher } from "@/components/language-switcher";

// System font stacks — no external font requests (faster, more private,
// and doesn't depend on reaching Google Fonts at build or runtime).

export const metadata: Metadata = {
  title: "Pablo // dev & cybersecurity",
  description:
    "Portfólio de Pablo — desenvolvimento de software e cyber security. Explore ferramentas de segurança funcionais direto no navegador: port scanner, analisador de JWT, OSINT, scanner de vulnerabilidades, simulador 2FA e criptografia de arquivos.",
  metadataBase: new URL("https://pablo-portfolio.vercel.app"),
  openGraph: {
    title: "Pablo // dev & cybersecurity",
    description:
      "Ferramentas de cyber security funcionais, direto no navegador.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className="h-full antialiased dark"
    >
      <body className="min-h-full flex flex-col bg-[#05070a] text-slate-100 selection:bg-emerald-400/30 selection:text-emerald-100">
        <LanguageProvider>
          <LanguageSwitcher />
          <div className="lang-fade-root flex min-h-full flex-1 flex-col">{children}</div>
        </LanguageProvider>
      </body>
    </html>
  );
}
