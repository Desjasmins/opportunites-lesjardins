"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  ClipboardCheck,
  Store,
  FileText,
  Landmark,
  LogOut,
} from "lucide-react";
import { useT, useLocale } from "@/lib/i18n";
import { authClient, useSession } from "@/lib/auth-client";

const navItems = [
  { href: "/", key: "nav_dashboard", Icon: LayoutDashboard },
  { href: "/opportunities", key: "nav_opportunities", Icon: Building2 },
  { href: "/due-diligence", key: "nav_dueDiligence", Icon: ClipboardCheck },
  { href: "/leasing", key: "nav_leasing", Icon: Store },
  { href: "/documents", key: "nav_documents", Icon: FileText },
  { href: "/investors", key: "nav_investors", Icon: Landmark },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const t = useT();
  const pathname = usePathname();
  const router = useRouter();
  const { locale, setLocale } = useLocale();
  const { data: session } = useSession();

  // La page de connexion vit hors du shell (pas de navigation).
  if (pathname === "/login") return <>{children}</>;

  const logout = async () => {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex">
      <aside className="w-60 shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground flex flex-col">
        <div className="px-5 py-5 border-b border-sidebar-border">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/symphoni-logo.png" alt="SYMPHONI" className="h-6 w-auto" />
          <div className="text-[11px] text-muted-foreground leading-tight mt-1.5">{t("tagline")}</div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(({ href, key, Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link key={href} href={href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                }`}>
                <Icon className="size-4 shrink-0" />
                {t(key)}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-sidebar-border space-y-2">
          {session?.user && (
            <div className="px-1">
              <div className="text-xs font-medium text-sidebar-foreground truncate">{session.user.name}</div>
              <div className="text-[11px] text-muted-foreground truncate">{session.user.email}</div>
            </div>
          )}
          <button onClick={logout}
            className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition">
            <LogOut className="size-4 shrink-0" />
            {t("logout")}
          </button>
          <div className="flex rounded-lg bg-muted p-1 text-xs font-medium">
            {(["fr", "en"] as const).map((l) => (
              <button key={l} onClick={() => setLocale(l)}
                className={`flex-1 rounded-md py-1.5 uppercase transition ${
                  locale === l ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
                }`}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto px-8 py-8">{children}</div>
      </main>
    </div>
  );
}
