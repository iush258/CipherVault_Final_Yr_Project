import "./globals.css";
import { Providers } from "@/components/Providers";
import { VaultProvider } from "@/context/VaultContext";
import VaultUnlockDialog from "@/components/VaultUnlockDialog";

export const metadata = {
  title: "CipherVault — Zero-Knowledge Secure Cloud Storage",
  description:
    "Secure cloud storage with AES-256-GCM client-side encryption and ECC key management.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        {/*
          Blocking inline script — runs before React hydrates.
          Reads saved preference and applies .dark to <html> immediately,
          preventing any flash of wrong theme on load.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
  try {
    var t = localStorage.getItem('theme');
    if (t === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  } catch(e) {}
})()`,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="bg-slate-50 dark:bg-[#070b13] text-slate-900 dark:text-slate-100 antialiased transition-colors duration-200"
      >
        <VaultProvider>
          <Providers>{children}
              <VaultUnlockDialog/>
          </Providers>
          
        </VaultProvider>
      </body>
    </html>
  );
}
