"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useT, useLocale } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function LoginPage() {
  const t = useT();
  const { locale, setLocale } = useLocale();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await authClient.signIn.email({ email, password });
    setLoading(false);
    if (error) {
      setError(t("login_error"));
      return;
    }
    router.push("/");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50 px-4">
      <div className="w-full max-w-sm">
        <Card>
          <CardHeader className="items-center text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/symphoni-logo.png" alt="SYMPHONI" className="h-8 w-auto mx-auto mb-2" />
            <CardTitle>{t("login_title")}</CardTitle>
            <CardDescription>{t("login_subtitle")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">{t("login_email")}</Label>
                <Input
                  id="email" type="email" required autoComplete="email"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">{t("login_password")}</Label>
                <Input
                  id="password" type="password" required autoComplete="current-password"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {error && (
                <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
                  {error}
                </div>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "…" : t("login_submit")}
              </Button>
            </form>
          </CardContent>
        </Card>
        <div className="flex justify-center mt-4">
          <div className="flex rounded-lg bg-muted p-1 text-xs font-medium">
            {(["fr", "en"] as const).map((l) => (
              <button key={l} onClick={() => setLocale(l)}
                className={`rounded-md px-4 py-1.5 uppercase transition ${
                  locale === l ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
                }`}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
