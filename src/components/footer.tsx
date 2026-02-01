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
    { title: "Company", links: [{ label: "About", url: "#" }, { label: "Careers", url: "#" }, { label: "Press", url: "#" }] },
    { title: "Resources", links: [{ label: "Blog", url: "#" }, { label: "Help Center", url: "#" }, { label: "Contact", url: "#" }] },
    { title: "Legal", links: [{ label: "Privacy Policy", url: "#" }, { label: "Terms of Service", url: "#" }] },
  ];

  return (
    <footer className="bg-card border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <Link href="/" className="mb-4 inline-block">
              <Logo />
            </Link>
            <p className="text-muted-foreground text-sm">Expand your knowledge with our expert-led online courses.</p>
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
          <p className="mt-4 sm:mt-0 text-sm text-muted-foreground">&copy; {new Date().getFullYear()} LearnVerse, Inc. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
