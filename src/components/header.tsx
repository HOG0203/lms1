"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  BookMarked,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  Settings,
  User,
  UserPlus,
  PlayCircle,
  Lightbulb,
} from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Logo } from "./logo";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useAuth } from "@/components/auth-provider";
import { ProfileEditDialog } from "@/components/profile-edit-dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const pathname = usePathname();
  const [openSheet, setOpenSheet] = React.useState(false);
  const [isProfileOpen, setIsProfileOpen] = React.useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);

  const navLinks = React.useMemo(() => {
    const isAuthPage = pathname === "/login" || pathname === "/signup";
    const isLandingPage = pathname === "/" && !isAuthenticated;
    
    const links = [];
    
    if (!isLandingPage && !isAuthPage) {
      links.push({ href: "/", label: "대시보드", icon: LayoutGrid });
      links.push({ href: "/courses", label: "수강신청", icon: BookMarked });
    }
    
    if (isAuthenticated) {
      links.push({ href: "/courses/mine", label: "내 강좌", icon: PlayCircle });
      links.push({ href: "/recommendations", label: "AI 강좌 추천", icon: Lightbulb });
    }
    
    return links;
  }, [isAuthenticated, pathname]);

  const UserNav = () => {
    const userEmail = user?.email || "user@example.com";
    const userName = user?.user_metadata?.full_name || userEmail.split("@")[0];
    const userInitial = userName[0]?.toUpperCase() || "U";

    if (isAuthenticated && user) {
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${userName}`} alt="User avatar" />
                <AvatarFallback>{userInitial}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{userName}</p>
                <p className="text-xs leading-none text-muted-foreground">
                  {userEmail}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={() => {
                setTimeout(() => setIsProfileOpen(true), 0);
              }}>
                <User className="mr-2 h-4 w-4" />
                <span>프로필</span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => {
                setTimeout(() => setIsSettingsOpen(true), 0);
              }}>
                <Settings className="mr-2 h-4 w-4" />
                <span>개인정보 수정</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>로그아웃</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }
    return (
      <div className="hidden items-center gap-2 md:flex">
        <Button asChild variant="ghost">
          <Link href="/login">
            <LogIn className="mr-2 h-4 w-4" />
            로그인
          </Link>
        </Button>
        <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Link href="/signup">
            <UserPlus className="mr-2 h-4 w-4" />
            가입하기
          </Link>
        </Button>
      </div>
    );
  };
  
  const MobileUserAuth = () => {
    return (
      <div className="flex flex-col gap-2 pt-4">
        <Button asChild variant="outline" onClick={() => setOpenSheet(false)}>
            <Link href="/login">
              <LogIn className="mr-2 h-4 w-4" />
              로그인
            </Link>
          </Button>
          <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90" onClick={() => setOpenSheet(false)}>
            <Link href="/signup">
              <UserPlus className="mr-2 h-4 w-4" />
              가입하기
            </Link>
          </Button>
      </div>
    )
  }

  // Header에서도 프로필/설정 모달을 사용하기 위해 필요한 데이터
  const userEmail = user?.email || "user@example.com";
  const userName = user?.user_metadata?.full_name || userEmail.split("@")[0];
  const userPhone = user?.user_metadata?.phone || "";
  const userInitial = userName[0]?.toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-4 md:flex">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Button key={href} asChild variant="ghost">
                <Link href={href}>
                  <Icon className="mr-2 h-4 w-4" />
                  {label}
                </Link>
              </Button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <UserNav />
          <Sheet open={openSheet} onOpenChange={setOpenSheet}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">메뉴 열기</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <SheetHeader>
                <SheetTitle>
                  <Logo />
                </SheetTitle>
              </SheetHeader>
              <nav className="mt-8 flex flex-col gap-4">
                {navLinks.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpenSheet(false)}
                    className="flex items-center gap-2 rounded-md p-2 text-lg font-medium hover:bg-accent hover:text-accent-foreground"
                  >
                    <Icon className="h-5 w-5" />
                    {label}
                  </Link>
                ))}
              </nav>
              {!isAuthenticated && <MobileUserAuth />}
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* 프로필 보기 모달 */}
      <Dialog open={isProfileOpen} onOpenChange={setIsProfileOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>내 프로필</DialogTitle>
            <DialogDescription>
              현재 로그인된 계정 정보입니다.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="flex flex-col items-center gap-4">
               <Avatar className="h-24 w-24">
                  <AvatarImage src={user?.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${userName}`} />
                  <AvatarFallback className="text-2xl">{userInitial}</AvatarFallback>
              </Avatar>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="header-name">이름</Label>
              <Input id="header-name" value={userName} readOnly />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="header-email">이메일</Label>
              <Input id="header-email" value={userEmail} readOnly />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="header-phone">휴대폰 번호</Label>
              <Input id="header-phone" value={userPhone || "미입력"} readOnly />
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 개인정보 수정 모달 */}
      <ProfileEditDialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen} />
    </header>
  );
}
