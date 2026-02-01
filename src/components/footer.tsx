import Link from "next/link";
import { Logo } from "./logo";
import { Twitter, Github, Linkedin } from "lucide-react";

export function Footer() {
  const socialLinks = [
    { name: "Twitter", icon: Twitter, url: "#" },
    { name: "GitHub", icon: Github, url: "#" },
    { name: "LinkedIn", icon: Linkedin, url: "#" },
  ];

  const footerLinks = [
    { title: "회사", links: [{ label: "소개", url: "#" }, { label: "채용", url: "#" }, { label: "언론", url: "#" }] },
    { title: "자료", links: [{ label: "블로그", url: "#" }, { label: "고객센터", url: "#" }, { label: "문의", url: "#" }] },
    { title: "법률", links: [{ label: "개인정보 처리방침", url: "#" }, { label: "서비스 이용약관", url: "#" }] },
  ];

  return (
    <footer className="bg-card border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <Link href="/" className="mb-4 inline-block">
              <Logo />
            </Link>
            <p className="text-muted-foreground text-sm">전문가가 진행하는 온라인 강좌로 지식을 넓혀보세요.</p>
          </div>
          <div className="grid gap-8 lg:col-span-9 lg:grid-cols-3">
            {footerLinks.map((section) => (
              <div key={section.title}>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-foreground">{section.title}</h3>
                <ul className="mt-4 space-y-2">
                  {section.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.url} className="text-sm text-muted-foreground hover:text-primary">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 border-t pt-8 flex flex-col sm:flex-row-reverse items-center justify-between">
          <div className="flex space-x-6">
            {socialLinks.map((social) => (
              <Link key={social.name} href={social.url} className="text-muted-foreground hover:text-primary">
                <social.icon className="h-5 w-5" />
                <span className="sr-only">{social.name}</span>
              </Link>
            ))}
          </div>
          <p className="mt-4 sm:mt-0 text-sm text-muted-foreground">&copy; {new Date().getFullYear()} 배움터. 모든 권리 보유.</p>
        </div>
      </div>
    </footer>
  );
}
