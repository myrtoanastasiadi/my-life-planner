"use client";

import { useEffect, useState } from "react";
import { Workspace } from "@/components/workspace/Workspace";
import { LifestyleSummary } from "@/components/dashboard/LifestyleSummary";
import { Phase4Summary } from "@/components/dashboard/Phase4Summary";
import { seedHabits } from "@/components/lifestyle/LifestyleWorkspace";
import { useLocalStorageState } from "@/lib/use-local-storage";
import { calculateDailyProgress, localDateKey as getLocalDateKey } from "@/lib/progress";
import { useProgressData } from "@/lib/use-progress";
import type { HabitRecord } from "@/lib/lifestyle-types";
import {
  ArrowRight, Bell, BookOpen, BriefcaseBusiness,
  CalendarDays, Check, ChevronDown, CircleHelp, Clock3,
  Dumbbell, Flower2, Heart, House, Leaf, ListTodo, Menu, MoreHorizontal, Plus,
  ChartNoAxesCombined, Search, Settings, Sparkles, Sun, Target, Users, Wallet, X,
  type LucideIcon,
} from "lucide-react";

type Task = { id: number; title: string; time: string; priority: "High" | "Medium" | "Low"; done: boolean };
type NavigationItem = { label: string; icon: LucideIcon; group: string };

const navigation: NavigationItem[] = [
  { group: "OVERVIEW", label: "Dashboard", icon: House }, { group: "OVERVIEW", label: "Calendar", icon: CalendarDays },
  { group: "ORGANIZE", label: "Tasks", icon: ListTodo }, { group: "ORGANIZE", label: "Deadlines", icon: Clock3 }, { group: "ORGANIZE", label: "Projects", icon: BriefcaseBusiness },
  { group: "LIFESTYLE", label: "Habits", icon: Sparkles }, { group: "LIFESTYLE", label: "Health", icon: Heart }, { group: "LIFESTYLE", label: "Fitness", icon: Dumbbell }, { group: "LIFESTYLE", label: "Journal", icon: BookOpen },
  { group: "PERSONAL", label: "Goals", icon: Target }, { group: "PERSONAL", label: "Studies & Work", icon: BriefcaseBusiness }, { group: "PERSONAL", label: "Finance", icon: Wallet }, { group: "PERSONAL", label: "Personal Growth", icon: Flower2 }, { group: "PERSONAL", label: "Statistics", icon: ChartNoAxesCombined },
];

const initialTasks: Task[] = [
  { id: 1, title: "Review project proposal", time: "10:30 AM", priority: "High", done: false },
  { id: 2, title: "Pick up a few groceries", time: "1:00 PM", priority: "Low", done: true },
  { id: 3, title: "Read 20 pages", time: "8:00 PM", priority: "Medium", done: false },
];
const schedule = [
  { time: "9:00", period: "AM", title: "Slow morning & journaling", tag: "PERSONAL", color: "bg-chart-1" },
  { time: "11:30", period: "AM", title: "Weekly team sync", tag: "WORK", color: "bg-chart-3" },
  { time: "2:00", period: "PM", title: "Lunch with Sofia", tag: "SOCIAL", color: "bg-chart-2" },
  { time: "4:30", period: "PM", title: "Pilates class", tag: "WELLNESS", color: "bg-chart-4" },
];

function readStored<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { const saved = window.localStorage.getItem(key); return saved ? JSON.parse(saved) as T : fallback; } catch { return fallback; }
}
function useStored<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => { setValue(readStored(key, fallback)); setReady(true); }, 0);
    return () => window.clearTimeout(timer);
  }, [key, fallback]);
  useEffect(() => { if (ready) window.localStorage.setItem(key, JSON.stringify(value)); }, [key, ready, value]);
  return [value, setValue] as const;
}
export function Dashboard() {
  const [active, setActive] = useState("Dashboard");
  const [tasks, setTasks] = useStored<Task[]>("planner-tasks", initialTasks);
  const [phaseHabits] = useLocalStorageState<HabitRecord[]>("phase3-habits", seedHabits);
  const [modal, setModal] = useState<"task" | "event" | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toast, setToast] = useState("");
  useEffect(() => { if (!toast) return; const timeout = window.setTimeout(() => setToast(""), 2400); return () => window.clearTimeout(timeout); }, [toast]);

  const localDateKey = getLocalDateKey();
  const { data: progressData, preferences } = useProgressData();
  const dailyProgress = calculateDailyProgress(localDateKey, progressData, preferences);
  const date = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  const completedTasks = tasks.filter((task) => task.done).length;
  const activeHabits = phaseHabits.filter((habit) => !habit.archived);
  const completedHabits = activeHabits.filter((habit) => habit.history[localDateKey] === "done").length;
  const scoreTasks = dailyProgress.breakdown.find((item) => item.category === "tasks")?.completed ?? completedTasks;
  const scoreHabits = dailyProgress.breakdown.find((item) => item.category === "habits")?.completed ?? completedHabits;
  const completion = dailyProgress.score ?? 0;
  function addItem() {
    const title = newTitle.trim(); if (!title) return;
    if (modal === "task") setTasks((items) => [...items, { id: Date.now(), title, time: "Anytime", priority: "Medium", done: false }]);
    else if (modal === "event") setToast(`“${title}” added to your day`);
    setNewTitle(""); setModal(null);
  }
  function selectNavigation(label: string) { setActive(label); if (label !== "Dashboard") setToast(`${label} view selected`); }

  return <div className="min-h-screen bg-background lg:grid lg:grid-cols-[244px_minmax(0,1fr)]">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[244px] flex-col border-r border-sidebar-border bg-sidebar px-4 py-6 text-sidebar-foreground lg:flex">
      <a href="#main" className="mb-9 flex items-center gap-3 px-2" aria-label="My Planner dashboard">
        <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground"><Leaf size={19} /></span>
        <span className="text-[15px] font-semibold tracking-[-.03em]">my planner<span className="text-primary">.</span></span>
      </a>
      <SidebarNavigation active={active} onSelect={selectNavigation} />
      <button onClick={() => setActive("Settings")} className="mt-auto flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-muted-foreground hover:bg-muted"><Settings size={17} /> Settings</button>
      <button onClick={() => setProfileOpen((open) => !open)} className="mt-3 flex w-full items-center gap-3 border-t border-border px-2 pt-4 text-left">
        <span className="grid size-9 place-items-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">AM</span><span className="min-w-0 flex-1"><span className="block text-xs font-semibold">Alex Morgan</span><span className="text-[11px] text-muted-foreground">Personal space</span></span><MoreHorizontal size={17} className="text-muted-foreground" />
      </button>{profileOpen && <ProfileMenu onClose={() => setProfileOpen(false)} />}
    </aside>

    <div className="min-w-0 lg:col-start-2">
      <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-border/80 bg-background/90 px-5 backdrop-blur-md sm:px-8 lg:px-11">
        <div className="flex items-center gap-2 lg:hidden"><span className="grid size-8 place-items-center rounded-xl bg-primary text-primary-foreground"><Leaf size={16} /></span><span className="text-sm font-semibold">my planner.</span></div>
        <div className="hidden items-center gap-2 text-[12px] text-muted-foreground lg:flex"><span>My space</span><span>/</span><span className="font-medium text-foreground">{active}</span></div>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => setSearchOpen((open) => !open)} aria-label="Search" className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-muted"><Search size={17} /></button>
          <div className="relative"><button aria-label="Notifications" onClick={() => setNotice((open) => !open)} className="relative grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-muted"><Bell size={17} /><span className="absolute right-[7px] top-[7px] size-1.5 rounded-full bg-destructive" /></button>{notice && <Popover title="You’re all caught up" text="Your day is looking lovely. No new notifications." onClose={() => setNotice(false)} />}</div>
          <button onClick={() => setProfileOpen((open) => !open)} className="ml-1 grid size-8 place-items-center rounded-full bg-secondary text-[10px] font-semibold text-secondary-foreground lg:hidden">AM</button>
        </div>
      </header>
      {searchOpen && <div className="absolute right-5 top-[58px] z-40 w-[min(350px,calc(100vw-40px))] rounded-2xl border border-border bg-card p-3 soft-shadow sm:right-8 lg:right-11"><div className="flex items-center gap-2"><Search size={16} className="text-muted-foreground" /><input autoFocus placeholder="Search your planner…" className="w-full bg-transparent py-2 text-sm outline-none" /><button onClick={() => setSearchOpen(false)} aria-label="Close search"><X size={16} /></button></div><p className="border-t border-border pt-2 text-[11px] text-muted-foreground">Search tasks, notes, goals and more</p></div>}

      <main id="main" className="mx-auto max-w-[1440px] px-5 pb-28 pt-7 sm:px-8 sm:pt-9 lg:px-11 lg:pb-10 lg:pt-9">
        {active === "Dashboard" ? <>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div><p className="mb-1.5 text-[12px] font-medium tracking-wide text-primary">{date}</p><h1 className="serif-heading flex items-center gap-2 text-[34px] leading-none sm:text-[40px]">Good morning, Alex <Sun size={24} className="text-warning" /></h1><p className="mt-3 text-[13px] text-muted-foreground">A gentle reminder: you’re allowed to grow at your own pace.</p></div>
          <div className="relative hidden sm:block"><button onClick={() => setMenuOpen((open) => !open)} className="flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3.5 text-[12px] font-medium text-foreground soft-shadow"><CalendarDays size={15} className="text-primary" /> Today <ChevronDown size={14} /></button>{menuOpen && <div className="absolute right-0 top-12 z-30 w-40 rounded-xl border border-border bg-card p-1.5 soft-shadow">{["Today", "This week", "This month"].map((item) => <button key={item} onClick={() => { setMenuOpen(false); setToast(`${item} view selected`); }} className="w-full rounded-lg px-3 py-2 text-left text-xs hover:bg-muted">{item}</button>)}</div>}</div>
        </div>

        <section className="grid gap-4">
          <DailyProgress completion={completion} completedTasks={scoreTasks} completedHabits={scoreHabits} remaining={tasks.filter((task) => !task.done).length} />
        </section>

        <section className="mt-4 grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
          <TodaySchedule onAdd={() => setModal("event")} />
          <TasksWidget tasks={tasks} toggle={(id) => setTasks((items) => items.map((task) => task.id === id ? { ...task, done: !task.done } : task))} onAdd={() => setModal("task")} />
        </section>

        <LifestyleSummary navigate={selectNavigation} />
        <Phase4Summary navigate={selectNavigation} />
        <footer className="mt-8 flex items-center justify-center gap-2 text-[11px] text-muted-foreground"><Flower2 size={13} /> One thing at a time is still progress.</footer>
        </> : <Workspace section={active} />}
      </main>
    </div>
    <MobileNavigation active={active} onSelect={selectNavigation} />
    {modal && <AddModal type={modal} value={newTitle} onChange={setNewTitle} onClose={() => { setModal(null); setNewTitle(""); }} onSubmit={addItem} />}
    {toast && <div role="status" className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-popover px-4 py-2.5 text-xs font-medium text-popover-foreground shadow-lg lg:bottom-7">{toast}</div>}
  </div>;
}

function SidebarNavigation({ active, onSelect }: { active: string; onSelect: (label: string) => void }) {
  const groups = [...new Set(navigation.map((item) => item.group))];
  return <nav aria-label="Main navigation" className="thin-scrollbar flex-1 space-y-5 overflow-y-auto">{groups.map((group) => <div key={group}><p className="mb-1.5 px-3 text-[9px] font-semibold tracking-[.14em] text-muted-foreground">{group}</p>{navigation.filter((item) => item.group === group).map(({ label, icon: Icon }) => <button key={label} onClick={() => onSelect(label)} aria-current={active === label ? "page" : undefined} className={`mb-0.5 flex w-full items-center gap-3 rounded-xl px-3 py-[9px] text-left text-[12px] transition-colors ${active === label ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><Icon size={16} strokeWidth={active === label ? 2 : 1.7} />{label}</button>)}</div>)}</nav>;
}

function MobileNavigation({ active, onSelect }: { active: string; onSelect: (label: string) => void }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const items = [{ label: "Dashboard", icon: House }, { label: "Calendar", icon: CalendarDays }, { label: "Tasks", icon: ListTodo }, { label: "Habits", icon: Sparkles }, { label: "More", icon: Menu }];
  const moreItems = ["Deadlines", "Projects", "Health", "Fitness", "Journal", "Goals", "Studies & Work", "Finance", "Personal Growth", "Statistics", "Settings"];
  return <><nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-nav/95 px-1 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur-lg lg:hidden">{items.map(({ label, icon: Icon }) => <button key={label} onClick={() => label === "More" ? setMoreOpen((open) => !open) : onSelect(label)} aria-current={active === label ? "page" : undefined} aria-expanded={label === "More" ? moreOpen : undefined} className={`flex min-h-12 flex-col items-center justify-center gap-1 text-[9px] ${active === label ? "font-semibold text-primary" : "text-muted-foreground"}`}><Icon size={18} strokeWidth={active === label ? 2.2 : 1.7} />{label}</button>)}</nav>{moreOpen && <div className="fixed inset-x-3 bottom-[76px] z-40 grid grid-cols-2 gap-1 rounded-2xl border border-border bg-card p-2 soft-shadow lg:hidden">{moreItems.map((label) => <button key={label} onClick={() => { onSelect(label); setMoreOpen(false); }} className={`rounded-xl px-3 py-2.5 text-left text-[10px] ${active === label ? "bg-accent font-semibold text-accent-foreground" : "text-muted-foreground hover:bg-muted"}`}>{label}</button>)}</div>}</>;
}

function Card({ title, icon: Icon, children, action }: { title: string; icon: LucideIcon; children: React.ReactNode; action?: React.ReactNode }) {
  return <section className="rounded-[19px] border border-border bg-card p-5 soft-shadow sm:p-5"><div className="mb-4 flex items-center justify-between"><div className="flex items-center gap-2"><span className="grid size-7 place-items-center rounded-lg bg-muted text-primary"><Icon size={14} /></span><h2 className="text-[13px] font-semibold tracking-[-.01em]">{title}</h2></div>{action}</div>{children}</section>;
}

function DailyProgress({ completion, completedTasks, completedHabits, remaining }: { completion: number; completedTasks: number; completedHabits: number; remaining: number }) {
  return <section className="relative overflow-hidden rounded-[19px] border border-border bg-accent p-5 soft-shadow sm:p-6"><div className="absolute -right-7 -top-14 size-44 rounded-full border border-foreground/5" /><div className="absolute -right-1 -top-9 size-32 rounded-full border border-foreground/5" /><div className="relative flex items-start justify-between gap-3"><div><div className="flex items-center gap-2 text-[10px] font-semibold tracking-[.13em] text-primary"><Sparkles size={13} /> YOUR DAY, AT A GLANCE</div><h2 className="serif-heading mt-3 text-[23px]">You’re finding your rhythm.</h2><p className="mt-1 text-[11px] text-muted-foreground">A little progress adds up. Keep going gently.</p></div><div className="relative mt-1 grid size-[76px] shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(var(--chart-1) ${completion * 3.6}deg, var(--border) 0)` }}><div className="grid size-[62px] place-items-center rounded-full bg-accent"><span className="text-[17px] font-semibold text-primary">{completion}%</span></div></div></div><div className="relative mt-5 grid grid-cols-3 gap-2 border-t border-border pt-4"><Stat value={`${completedTasks}`} label="tasks done" /><Stat value={`${completedHabits}/${completedHabits + Math.max(0, 4 - completedHabits)}`} label="habits today" /><Stat value={`${remaining}`} label="left to do" /></div></section>;
}
function Stat({ value, label }: { value: string; label: string }) { return <div><p className="text-[17px] font-semibold text-foreground">{value}</p><p className="mt-0.5 text-[10px] text-muted-foreground">{label}</p></div>; }

function TodaySchedule({ onAdd }: { onAdd: () => void }) {
  return <Card title="Today’s rhythm" icon={CalendarDays} action={<button onClick={onAdd} aria-label="Add an event" className="grid size-7 place-items-center rounded-lg text-muted-foreground hover:bg-muted"><Plus size={15} /></button>}><div className="space-y-0.5">{schedule.map((event) => <div key={event.title} className="flex items-center gap-3 rounded-xl px-1 py-2"><span className="w-[45px] text-right text-[10px] font-medium tabular-nums text-muted-foreground">{event.time}<span className="ml-0.5 text-[8px] text-muted-foreground">{event.period}</span></span><span className={`h-8 w-[3px] rounded-full ${event.color}`} /><div className="min-w-0 flex-1"><p className="truncate text-[11px] font-medium">{event.title}</p><p className="mt-0.5 text-[8px] tracking-wide text-muted-foreground">{event.tag}</p></div><button aria-label={`More options for ${event.title}`} onClick={() => onAdd()} className="grid size-7 place-items-center rounded-lg text-muted-foreground hover:bg-muted"><MoreHorizontal size={15} /></button></div>)}</div><button onClick={onAdd} className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-2 text-[10px] font-medium text-muted-foreground hover:bg-muted"><Plus size={13} /> Add to your day</button></Card>;
}

function TasksWidget({ tasks, toggle, onAdd }: { tasks: Task[]; toggle: (id: number) => void; onAdd: () => void }) {
  return <Card title="A few things to do" icon={ListTodo} action={<button onClick={onAdd} className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-primary hover:bg-muted"><Plus size={13} /> Add task</button>}><div className="space-y-1">{tasks.map((task) => <div key={task.id} className="flex items-center gap-2.5 rounded-xl px-1 py-2"><button onClick={() => toggle(task.id)} aria-label={`${task.done ? "Mark incomplete" : "Complete"}: ${task.title}`} aria-pressed={task.done} className={`grid size-[17px] shrink-0 place-items-center rounded-[6px] border transition-colors ${task.done ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-ring"}`}>{task.done && <Check size={11} strokeWidth={3} />}</button><span className={`min-w-0 flex-1 truncate text-[11px] ${task.done ? "text-muted-foreground line-through" : "font-medium text-foreground"}`}>{task.title}</span><span className={`hidden rounded-md px-1.5 py-1 text-[8px] sm:inline ${task.priority === "High" ? "bg-destructive/10 text-destructive" : task.priority === "Medium" ? "bg-secondary text-warning" : "bg-accent text-primary"}`}>{task.priority}</span><span className="w-[47px] text-right text-[9px] tabular-nums text-muted-foreground">{task.time}</span></div>)}</div><div className="mt-2 flex items-center justify-between border-t border-border pt-3 text-[9px] text-muted-foreground"><span>{tasks.filter((task) => !task.done).length} still on your list</span><button onClick={onAdd} className="flex items-center gap-1 font-medium text-primary">See all <ArrowRight size={12} /></button></div></Card>;
}

function AddModal({ type, value, onChange, onClose, onSubmit }: { type: "task" | "event"; value: string; onChange: (value: string) => void; onClose: () => void; onSubmit: () => void }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/30 p-4 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><form onSubmit={(event) => { event.preventDefault(); onSubmit(); }} className="w-full max-w-[390px] rounded-[22px] border border-border bg-card p-5 soft-shadow"><div className="mb-4 flex items-center justify-between"><div><p className="text-[10px] font-semibold tracking-[.13em] text-primary">MAKE A LITTLE SPACE</p><h2 className="serif-heading mt-1 text-[25px]">Add {type === "task" ? "a task" : "to your day"}</h2></div><button type="button" onClick={onClose} aria-label="Close dialog" className="grid size-8 place-items-center rounded-full hover:bg-muted"><X size={16} /></button></div><label htmlFor="new-title" className="mb-1.5 block text-[11px] font-medium">What would you like to remember?</label><input id="new-title" autoFocus value={value} onChange={(event) => onChange(event.target.value)} placeholder={type === "task" ? "e.g. Send the kind email" : "e.g. Coffee with Mia"} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20" /><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={onClose} className="rounded-xl px-4 py-2 text-xs text-muted-foreground hover:bg-muted">Cancel</button><button type="submit" disabled={!value.trim()} className="rounded-xl bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50">Add {type}</button></div></form></div>;
}

function Popover({ title, text, onClose }: { title: string; text: string; onClose: () => void }) {
  return <div className="absolute right-0 top-11 z-40 w-64 rounded-2xl border border-border bg-card p-4 soft-shadow"><button onClick={onClose} aria-label="Close notifications" className="absolute right-2 top-2 grid size-6 place-items-center rounded-full hover:bg-muted"><X size={13} /></button><div className="mb-2 grid size-8 place-items-center rounded-xl bg-accent text-primary"><Bell size={15} /></div><p className="text-xs font-semibold">{title}</p><p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">{text}</p></div>;
}
function ProfileMenu({ onClose }: { onClose: () => void }) {
  return <div className="absolute bottom-[76px] left-4 z-40 w-[210px] rounded-2xl border border-border bg-card p-2 soft-shadow"><div className="px-3 py-2"><p className="text-xs font-semibold">Alex Morgan</p><p className="text-[10px] text-muted-foreground">alex@example.com</p></div>{[{ label: "Your profile", icon: Users }, { label: "Preferences", icon: Settings }, { label: "Help & support", icon: CircleHelp }].map(({ label, icon: Icon }) => <button key={label} onClick={onClose} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[11px] text-foreground hover:bg-muted"><Icon size={14} />{label}</button>)}</div>;
}
