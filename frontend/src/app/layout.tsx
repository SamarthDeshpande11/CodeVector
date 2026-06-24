import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AetherCatalog | Premium Product Browsing',
  description: 'Sleek, fast product browsing utilizing cursor pagination and snapshot consistency.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
