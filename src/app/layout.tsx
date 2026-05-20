import './globals.css';
import type { Metadata } from 'next';
import BubbleCursor from '@/components/BubbleCursor';

export const metadata: Metadata = {
  title: 'Golden Web Solutions — Client Portal',
  description: 'Professional client portal by Golden Web Solutions India',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <BubbleCursor />
        {children}
      </body>
    </html>
  );
}
