"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/components/language-provider";
import { dict } from "@/lib/i18n";
import {
  isHeaderMenuLocation,
  type MenuDivision,
  type MenuLocation,
} from "@/lib/menu-defaults";
import {
  ArrowDown,
  ArrowUp,
  Building2,
  Check,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";

export type MenuItemRow = {
  id: string;
  location: MenuLocation | string;
  labelFa: string;
  labelEn: string;
  href: string;
  bgColor: string;
  kind: string;
  fillIndicator: boolean;
  order: number;
  isActive: boolean;
};

export function MenuEditor({
  initialItems,
  initialDivision = "academy",
}: {
  initialItems: MenuItemRow[];
  initialDivision?: MenuDivision;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const { lang } = useLang();
  const t = dict[lang].dashboard;
  const fa = lang === "fa";

  const [items, setItems] = useState<MenuItemRow[]>(initialItems);
  const [division, setDivision] = useState<MenuDivision>(initialDivision);
  const [slot, setSlot] = useState<"header" | "footer">("header");
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setDivision(initialDivision);
  }, [initialDivision]);

  // Add item form
  const [labelFa, setLabelFa] = useState("");
  const [labelEn, setLabelEn] = useState("");
  const [href, setHref] = useState("");
  const [bgColor, setBgColor] = useState("#cbcccd");
  const [kind, setKind] = useState<"block" | "archive">("block");

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFa, setEditFa] = useState("");
  const [editEn, setEditEn] = useState("");
  const [editHref, setEditHref] = useState("");
  const [editBgColor, setEditBgColor] = useState("#cbcccd");
  const [editKind, setEditKind] = useState<"block" | "archive">("block");

  const activeLocation: MenuLocation =
    division === "academy"
      ? slot
      : slot === "header"
        ? "office_header"
        : "office_footer";

  const isHeaderSlot = isHeaderMenuLocation(activeLocation);

  const filtered = items
    .filter((i) => i.location === activeLocation)
    .sort((a, b) => a.order - b.order);

  async function refreshList() {
    const res = await fetch("/api/dashboard/menus", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { items: MenuItemRow[] };
      setItems(data.items);
    }
    router.refresh();
  }

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/dashboard/menus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location: activeLocation,
          labelFa,
          labelEn,
          href,
          bgColor,
          kind,
        }),
      });
      const data = (await res.json()) as { item?: MenuItemRow; error?: string };
      if (!res.ok) {
        toast({ title: fa ? "خطا" : "Error", description: data.error, variant: "destructive" });
        return;
      }
      setLabelFa("");
      setLabelEn("");
      setHref("");
      await refreshList();
      toast({ title: fa ? "آیتم اضافه شد" : "Menu item added" });
    } finally {
      setBusy(false);
    }
  }

  function startEdit(item: MenuItemRow) {
    setEditingId(item.id);
    setEditFa(item.labelFa);
    setEditEn(item.labelEn);
    setEditHref(item.href);
    setEditBgColor(item.bgColor || "#cbcccd");
    setEditKind(item.kind === "archive" ? "archive" : "block");
  }

  async function saveEdit(id: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/dashboard/menus/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          labelFa: editFa,
          labelEn: editEn,
          href: editHref,
          ...(isHeaderSlot ? { bgColor: editBgColor, kind: editKind } : {}),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast({ title: fa ? "خطا" : "Error", description: data.error, variant: "destructive" });
        return;
      }
      setEditingId(null);
      await refreshList();
      toast({ title: fa ? "آیتم ویرایش شد" : "Menu item updated" });
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(item: MenuItemRow) {
    const res = await fetch(`/api/dashboard/menus/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !item.isActive }),
    });
    if (res.ok) await refreshList();
  }

  async function deleteItem(id: string) {
    const res = await fetch(`/api/dashboard/menus/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingId === id) setEditingId(null);
      await refreshList();
      toast({ title: fa ? "آیتم حذف شد" : "Item deleted" });
    }
  }

  async function move(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= filtered.length) return;
    const reordered = [...filtered];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    const ids = reordered.map((x) => x.id);
    const res = await fetch("/api/dashboard/menus", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
    if (res.ok) await refreshList();
  }

  async function resetDivisionDefaults() {
    setBusy(true);
    try {
      const res = await fetch("/api/dashboard/menus/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ division }),
      });
      if (res.ok) {
        setConfirmReset(false);
        setEditingId(null);
        await refreshList();
        toast({
          title: fa
            ? `منوی ${division === "academy" ? "آکادمی نیله" : "دفتر نیله"} بازنشانی شد`
            : `${division === "academy" ? "Neeleh Academy" : "Neeleh Office"} menus reset`,
        });
      }
    } finally {
      setBusy(false);
    }
  }

  const [showAdd, setShowAdd] = useState(false);

  const academyCount = items.filter((i) => i.location === "header" || i.location === "footer").length;
  const officeCount = items.filter((i) => i.location === "office_header" || i.location === "office_footer").length;

  return (
    <div className="space-y-2.5">
      {/* Compact Division Switcher + Slot Tabs + Add Toggle */}
      <div className="rounded-lg border border-border bg-card p-2.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex rounded-md border border-border p-0.5 bg-background">
              <button
                type="button"
                onClick={() => {
                  setDivision("academy");
                  setEditingId(null);
                  setConfirmReset(false);
                }}
                className={`inline-flex h-7 items-center gap-1.5 px-2.5 text-xs font-medium rounded whitespace-nowrap transition-colors ${
                  division === "academy"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <GraduationCap className="size-3.5" aria-hidden />
                <span>{fa ? "آکادمی نیله" : "Neeleh Academy"}</span>
                <span className="opacity-65 tabular-nums">({academyCount})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDivision("office");
                  setEditingId(null);
                  setConfirmReset(false);
                }}
                className={`inline-flex h-7 items-center gap-1.5 px-2.5 text-xs font-medium rounded whitespace-nowrap transition-colors ${
                  division === "office"
                    ? "bg-[#e41613] text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Building2 className="size-3.5" aria-hidden />
                <span>{fa ? "دفتر نیله" : "Neeleh Office"}</span>
                <span className="opacity-75 tabular-nums">({officeCount})</span>
              </button>
            </div>

            <div className="inline-flex rounded-md border border-border p-0.5 bg-background">
              {(["header", "footer"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSlot(s);
                    setEditingId(null);
                  }}
                  className={`h-7 px-2.5 text-xs rounded whitespace-nowrap transition-colors ${
                    slot === s
                      ? "bg-secondary text-foreground font-medium"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {s === "header" ? (fa ? "هدر" : "Header") : (fa ? "فوتر" : "Footer")}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {confirmReset ? (
              <div className="inline-flex items-center gap-1.5 rounded-md border border-destructive/40 bg-destructive/10 px-2 py-0.5 text-xs">
                <span className="text-destructive font-medium whitespace-nowrap">
                  {fa ? "بازنشانی؟" : "Reset?"}
                </span>
                <button
                  type="button"
                  onClick={resetDivisionDefaults}
                  disabled={busy}
                  className="rounded bg-destructive px-2 py-0.5 text-white font-medium hover:opacity-90 disabled:opacity-50"
                >
                  {fa ? "بله" : "Yes"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded border border-border px-2 py-0.5 text-muted-foreground hover:text-foreground"
                >
                  {fa ? "لغو" : "No"}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                disabled={busy}
                className="inline-flex h-7 items-center gap-1 border border-border rounded-md px-2.5 text-xs text-muted-foreground hover:text-foreground whitespace-nowrap transition-colors"
              >
                <RotateCcw className="size-3" />
                {fa ? "بازنشانی پیش‌فرض" : "Reset"}
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className={`inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                showAdd
                  ? "border border-border bg-secondary text-foreground"
                  : "bg-foreground text-background hover:opacity-90"
              }`}
            >
              {showAdd ? <X className="size-3" /> : <Plus className="size-3" />}
              {fa ? "آیتم جدید" : "New item"}
            </button>
          </div>
        </div>

        {/* Collapsible Add Item Bar */}
        {showAdd && (
          <form onSubmit={addItem} className="pt-2 border-t border-border grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
            <input
              value={labelFa}
              onChange={(e) => setLabelFa(e.target.value)}
              placeholder={fa ? "عنوان فارسی" : "Persian label"}
              className="h-7 min-h-0 rounded-md border border-border bg-background px-2.5 text-xs"
            />
            <input
              value={labelEn}
              onChange={(e) => setLabelEn(e.target.value)}
              placeholder="English label"
              dir="ltr"
              className="h-7 min-h-0 rounded-md border border-border bg-background px-2.5 text-xs"
            />
            <input
              value={href}
              onChange={(e) => setHref(e.target.value)}
              placeholder="/courses or #work"
              dir="ltr"
              required
              className="h-7 min-h-0 rounded-md border border-border bg-background px-2.5 text-xs"
            />
            <div className="flex items-center gap-1.5">
              {isHeaderSlot && (
                <>
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="h-7 w-9 rounded border border-border bg-background p-0.5 cursor-pointer shrink-0"
                    aria-label="Block color"
                  />
                  {division === "academy" && (
                    <select
                      value={kind}
                      onChange={(e) => setKind(e.target.value as "block" | "archive")}
                      className="h-7 min-h-0 rounded-md border border-border bg-background px-2 text-xs"
                    >
                      <option value="block">block</option>
                      <option value="archive">archive</option>
                    </select>
                  )}
                </>
              )}
              <button
                type="submit"
                disabled={busy}
                className="flex-1 inline-flex h-7 items-center justify-center gap-1 rounded-md bg-foreground text-background px-2.5 text-xs font-medium hover:opacity-90 disabled:opacity-50"
              >
                {busy ? <Loader2 className="size-3 animate-spin" /> : <Plus className="size-3" />}
                {fa ? "افزودن" : "Add"}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Items table */}
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-6 text-center text-xs text-muted-foreground">
            {fa ? "آیتمی در این جایگاه وجود ندارد." : "No menu items in this location."}
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((item, idx) => {
              const isEditing = editingId === item.id;
              return (
                <li key={item.id} className="px-3 py-1.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {isHeaderSlot && (
                        <span
                          className="size-3 rounded border border-border shrink-0"
                          style={{ backgroundColor: item.bgColor }}
                        />
                      )}
                      <span className="text-xs font-medium truncate">
                        {fa ? item.labelFa : item.labelEn}
                      </span>
                      <span className="text-[11px] text-muted-foreground truncate hidden sm:inline">
                        ({fa ? item.labelEn : item.labelFa})
                      </span>
                      <span className="text-[11px] text-muted-foreground font-mono truncate hidden md:inline ms-auto pe-2" dir="ltr">
                        {item.href}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => (isEditing ? setEditingId(null) : startEdit(item))}
                        className="p-1 text-muted-foreground hover:text-foreground"
                        aria-label={fa ? "ویرایش" : "Edit"}
                      >
                        {isEditing ? <X className="size-3.5" /> : <Pencil className="size-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => move(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30"
                        aria-label="Move up"
                      >
                        <ArrowUp className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => move(idx, 1)}
                        disabled={idx === filtered.length - 1}
                        className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30"
                        aria-label="Move down"
                      >
                        <ArrowDown className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleActive(item)}
                        className="p-1 text-muted-foreground hover:text-foreground"
                        aria-label={t.menusColVisible}
                      >
                        {item.isActive ? (
                          <Eye className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <EyeOff className="size-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteItem(item.id)}
                        className="p-1 text-muted-foreground hover:text-destructive"
                        aria-label="Delete"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-1.5 border-t border-border/60">
                      <input
                        value={editFa}
                        onChange={(e) => setEditFa(e.target.value)}
                        placeholder={fa ? "عنوان فارسی" : "Persian label"}
                        className="h-7 min-h-0 rounded-md border border-border bg-background px-2 text-xs"
                      />
                      <input
                        value={editEn}
                        onChange={(e) => setEditEn(e.target.value)}
                        placeholder="English label"
                        dir="ltr"
                        className="h-7 min-h-0 rounded-md border border-border bg-background px-2 text-xs"
                      />
                      <input
                        value={editHref}
                        onChange={(e) => setEditHref(e.target.value)}
                        placeholder="/courses"
                        dir="ltr"
                        className="h-7 min-h-0 rounded-md border border-border bg-background px-2 text-xs"
                      />
                      <div className="flex items-center gap-1.5">
                        {isHeaderSlot && (
                          <>
                            <input
                              type="color"
                              value={editBgColor}
                              onChange={(e) => setEditBgColor(e.target.value)}
                              className="h-7 w-9 rounded border border-border bg-background p-0.5 cursor-pointer"
                            />
                            {division === "academy" && (
                              <select
                                value={editKind}
                                onChange={(e) =>
                                  setEditKind(e.target.value as "block" | "archive")
                                }
                                className="h-7 min-h-0 rounded-md border border-border bg-background px-2 text-xs"
                              >
                                <option value="block">block</option>
                                <option value="archive">archive</option>
                              </select>
                            )}
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => saveEdit(item.id)}
                          disabled={busy}
                          className="flex-1 inline-flex h-7 items-center justify-center gap-1 rounded-md bg-foreground text-background px-2 text-xs font-medium hover:opacity-90 disabled:opacity-50"
                        >
                          <Check className="size-3" />
                          {fa ? "ذخیره" : "Save"}
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
