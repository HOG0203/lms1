import "./globals.css";
import "katex/dist/katex.min.css";
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/components/auth-provider';
import { ClientLayoutWrapper } from '@/components/client-layout-wrapper';

// 메타데이터는 서버 컴포넌트에서 정의하는 것이 권장됩니다.
export const metadata = {
  title: 'Dream-Tool',
  description: 'AI-powered Learning Management System',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={cn('min-h-screen bg-background font-body antialiased')}>
        <AuthProvider>
          <ClientLayoutWrapper>
            {children}
          </ClientLayoutWrapper>
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}