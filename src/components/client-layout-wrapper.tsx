"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Suspense } from "react";

function LayoutHeader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isPreview = searchParams.get('preview') === 'true';
  const isDashboardPage = pathname?.startsWith('/admin') || pathname?.startsWith('/instructor') || isPreview;

  if (isDashboardPage) return null;
  return <Header />;
}

function LayoutFooter() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isPreview = searchParams.get('preview') === 'true';
  const isDashboardPage = pathname?.startsWith('/admin') || pathname?.startsWith('/instructor') || isPreview;

  if (isDashboardPage) return null;
  return <Footer />;
}

export function ClientLayoutWrapper({ children }: { children: React.ReactNode }) {
  // 기본적으로 헤더/푸터를 보여주는 fallback 사용 (CLS 방지 및 서버 렌더링 일치)
  // 단, pathname 기반 체크는 서버에서도 가능하므로 usePathname만 쓰는 컴포넌트는 Suspense 불필요할 수 있으나
  // useSearchParams는 Suspense가 필수임.
  
  return (
    <div className="relative flex min-h-dvh flex-col bg-background">
      <Suspense fallback={<Header />}>
        <LayoutHeader />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Suspense fallback={<Footer />}>
        <LayoutFooter />
      </Suspense>
    </div>
  );
}
