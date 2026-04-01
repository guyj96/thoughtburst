import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI 브레인스토밍 화이트보드',
  description: 'AI와 함께하는 아이디어 발산 도구',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="bg-gray-100 antialiased">{children}</body>
    </html>
  );
}
