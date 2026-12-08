"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/components/language-provider";
import {
  SOCIAL_PLATFORMS,
  SOCIAL_PLATFORM_META,
  hasAtLeastOneSocial,
} from "@/lib/socials";
import {
  Loader2,
  Save,
  User,
  Phone,
  Mail,
  GraduationCap,
  BookOpen,
  FileText,
  MessageSquareShare,
} from "lucide-react";

type Profile = {
  name: string;
  phone: string;
  email: string | null;
  field: string | null;
  education: string | null;
  bio: string | null;
  telegram: string | null;
  whatsapp: string | null;
  eitaa: string | null;
  bale: string | null;
  instagram: string | null;
  linkedin: string | null;
};

export function ProfileEditor({ initial }: { initial: Profile }) {
  const router = useRouter();
  const { toast } = useToast();
  const { lang } = useLang();
  const fa = lang === "fa";
  const [data, setData] = useState<Profile>(initial);
  const [busy, setBusy] = useState(false);

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }

  const hasSocial = hasAtLeastOneSocial(data);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!hasSocial) {
      toast({
        title: fa ? "خطا" : "Error",
        description: fa
          ? "حداقل یک شبکه اجتماعی یا پیام‌رسان باید ثبت باشد."
          : "At least one social network or messenger handle is required.",
        variant: "destructive",
      });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/panel/profile/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = (await res.json()) as { error?: string; user?: Profile };
      if (!res.ok) {
        toast({ title: fa ? "خطا" : "Error", description: result.error, variant: "destructive" });
        return;
      }
      if (result.user) {
        setData(result.user);
      }
      toast({ title: fa ? "پروفایل به‌روزرسانی شد" : "Profile updated" });
      router.refresh();
    } catch {
      toast({
        title: fa ? "خطا" : "Error",
        description: fa ? "ارتباط برقرار نشد" : "Connection failed",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-xl rounded-lg border border-border bg-card p-3 sm:p-3.5 space-y-2.5">
      <div>
        <div className="text-[10.5px] font-medium text-muted-foreground mb-1.5">
          {fa ? "پروفایل من" : "My Profile"}
        </div>
        <div className="flex items-center gap-2.5">
          <div className="grid size-8 place-items-center rounded-md bg-foreground text-background text-xs font-bold uppercase shrink-0">
            {data.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium truncate">{data.name}</div>
            <div dir="ltr" className="text-[11px] text-muted-foreground text-start truncate tabular-nums">
              {data.phone}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-start gap-x-4 gap-y-2.5">
        <FieldRow icon={User} label={fa ? "نام و نام خانوادگی" : "Full name"}>
          <input
            type="text"
            value={data.name}
            onChange={(e) => update("name", e.target.value)}
            required
            minLength={3}
            className="w-[215px] bg-background border border-border rounded-md px-2 py-1 text-xs outline-none focus:border-foreground transition-colors h-8 min-h-0"
          />
        </FieldRow>

        <FieldRow icon={Phone} label={fa ? "شماره موبایل" : "Mobile"}>
          <input
            type="tel"
            value={data.phone}
            disabled
            dir="ltr"
            className="w-[155px] bg-secondary/40 border border-border rounded-md px-2 py-1 text-xs outline-none text-start h-8 min-h-0 disabled:opacity-70 tabular-nums"
          />
          <p className="text-[10px] text-muted-foreground mt-0.5">
            {fa ? "قابل تغییر نیست" : "Read-only"}
          </p>
        </FieldRow>

        <FieldRow icon={Mail} label={fa ? "ایمیل" : "Email"}>
          <input
            type="email"
            value={data.email ?? ""}
            onChange={(e) => update("email", e.target.value)}
            dir="ltr"
            placeholder="you@example.com"
            className="w-[225px] bg-background border border-border rounded-md px-2 py-1 text-xs outline-none focus:border-foreground transition-colors text-start h-8 min-h-0"
          />
        </FieldRow>
      </div>

      <div className="rounded-md border border-border bg-secondary/20 p-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-foreground">
            <MessageSquareShare className="size-3 text-muted-foreground" />
            <span>{fa ? "شبکه‌های اجتماعی *" : "Social Handles *"}</span>
          </div>
          <span className={`text-[10.5px] ${hasSocial ? "text-emerald-700" : "text-amber-700"}`}>
            {fa ? "حداقل ۱ مورد الزامی" : "Min 1 required"}
          </span>
        </div>
        <div className="grid sm:grid-cols-2 gap-x-3 gap-y-1.5">
          {SOCIAL_PLATFORMS.map((platform) => {
            const meta = SOCIAL_PLATFORM_META[platform];
            return (
              <div key={platform} className="grid grid-cols-[68px_minmax(0,1fr)] items-center gap-1.5">
                <label
                  htmlFor={`profile-social-${platform}`}
                  className="text-[11px] text-muted-foreground truncate"
                >
                  {fa ? meta.labelFa : meta.labelEn}
                </label>
                <input
                  id={`profile-social-${platform}`}
                  type="text"
                  dir="ltr"
                  value={data[platform] ?? ""}
                  onChange={(e) => update(platform, e.target.value)}
                  placeholder={fa ? meta.placeholderFa : meta.placeholderEn}
                  className="bg-background border border-border rounded-md px-2 py-0.5 text-xs outline-none focus:border-foreground transition-colors text-start h-7 min-h-0"
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-start gap-x-4 gap-y-2.5">
        <FieldRow icon={GraduationCap} label={fa ? "رشته تحصیلی" : "Academic Field"}>
          <input
            type="text"
            value={data.field ?? ""}
            onChange={(e) => update("field", e.target.value)}
            placeholder={fa ? "مثلاً معماری" : "e.g. Architecture"}
            className="w-[215px] bg-background border border-border rounded-md px-2 py-1 text-xs outline-none focus:border-foreground transition-colors h-8 min-h-0"
          />
        </FieldRow>

        <FieldRow icon={BookOpen} label={fa ? "سوابق تحصیلی" : "Education"}>
          <input
            type="text"
            value={data.education ?? ""}
            onChange={(e) => update("education", e.target.value)}
            placeholder={fa ? "مثلاً کارشناسی معماری" : "e.g. B.Arch"}
            className="w-[225px] bg-background border border-border rounded-md px-2 py-1 text-xs outline-none focus:border-foreground transition-colors h-8 min-h-0"
          />
        </FieldRow>
      </div>

      <FieldRow icon={FileText} label={fa ? "معرفی کوتاه" : "Short Bio"}>
        <textarea
          value={data.bio ?? ""}
          onChange={(e) => update("bio", e.target.value)}
          rows={2}
          placeholder={fa ? "چند خط درباره خودتان..." : "A few lines about yourself…"}
          className="w-full max-w-xl bg-background border border-border rounded-md p-2 text-xs outline-none focus:border-foreground transition-colors resize-y min-h-[34px]"
        />
      </FieldRow>

      <div className="pt-0.5">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-8 items-center justify-center gap-1.5 bg-foreground text-background rounded-md px-4 text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-50 whitespace-nowrap"
        >
          {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
          <span>{fa ? "ذخیره پروفایل" : "Save Profile"}</span>
        </button>
      </div>
    </form>
  );
}

function FieldRow({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground mb-1">
        <Icon className="size-3" />
        {label}
      </label>
      {children}
    </div>
  );
}
