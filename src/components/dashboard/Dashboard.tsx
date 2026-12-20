"use client";

import { useEffect, useState } from "react";
import {
  Activity, Apple, ArrowDown, ArrowRight, Bell, BookOpen, BriefcaseBusiness,
  CalendarDays, Check, ChevronDown, CircleHelp, Clock3,
  Dumbbell, Flower2, Heart, House, Leaf, ListTodo, Menu, MoreHorizontal, Plus,
  Search, Settings, Sparkles, Target, TrendingUp, Users, Wallet, Waves, X,
  type LucideIcon,
} from "lucide-react";

type Task = { id: number; title: string; time: string; priority: "High" | "Medium" | "Low"; done: boolean };
type Habit = { id: number; title: string; icon: LucideIcon; done: boolean; color: string };
type NavigationItem = { label: string; icon: LucideIcon; group: string };

const navigation: NavigationItem[] = [
  { group: "OVERVIEW", label: "Dashboard", icon: House }, { group: "OVERVIEW", label: "Calendar", icon: CalendarDays },
  { group: "ORGANIZE", label: "Tasks", icon: ListTodo }, { group: "ORGANIZE", label: "Deadlines", icon: Clock3 }, { group: "ORGANIZE", label: "Projects", icon: BriefcaseBusiness },
  { group: "LIFESTYLE", label: "Habits", icon: Sparkles }, { group: "LIFESTYLE", label: "Health", icon: Heart }, { group: "LIFESTYLE", label: "Fitness", icon: Dumbbell }, { group: "LIFESTYLE", label: "Journal", icon: BookOpen },
  { group: "PERSONAL", label: "Goals", icon: Target }, { group: "PERSONAL", label: "Studies & Work", icon: BriefcaseBusiness }, { group: "PERSONAL", label: "Finance", icon: Wallet }, { group: "PERSONAL", label: "Personal Growth", icon: Flower2 },
];

const initialTasks: Task[] = [
  { id: 1, title: "Review project proposal", time: "10:30 AM", priority: "High", done: false },
  { id: 2, title: "Pick up a few groceries", time: "1:00 PM", priority: "Low", done: true },
  { id: 3, title: "Read 20 pages", time: "8:00 PM", priority: "Medium", done: false },
];
const initialHabits: Habit[] = [
  { id: 1, title: "Morning pages", icon: BookOpen, done: true, color: "bg-[#e9e3f2] text-[#796b91]" },
  { id: 2, title: "Move my body", icon: Activity, done: true, color: "bg-[#e4ebe1] text-[#64745e]" },
  { id: 3, title: "Take my vitamins", icon: Apple, done: false, color: "bg-[#f3e5e1] text-[#9c6d63]" },
  { id: 4, title: "Evening wind-down", icon: Waves, done: false, color: "bg-[#e3eaf0] text-[#637a8d]" },
];
const schedule = [
  { time: "9:00", period: "AM", title: "Slow morning & journaling", tag: "PERSONAL", color: "bg-[#b8c5ae]" },
  { time: "11:30", period: "AM", title: "Weekly team sync", tag: "WORK", color: "bg-[#c6badb]" },
  { time: "2:00", period: "PM", title: "Lunch with Sofia", tag: "SOCIAL", color: "bg-[#d9b6b0]" },
  { time: "4:30", period: "PM", title: "Pilates class", tag: "WELLNESS", color: "bg-[#b9c9cf]" },
];
const deadlines = [
  { title: "Design portfolio refresh", date: "Oct 24", days: "in 3 days", color: "bg-[#d8b5b0]", flag: "high" },
  { title: "Book club: The Creative Act", date: "Oct 28", days: "in 1 week", color: "bg-[#c7bde0]", flag: "medium" },
  { title: "Submit expense report", date: "Nov 02", days: "in 12 days", color: "bg-[#a8b5a0]", flag: "low" },
];
const weeklyGoals = [
  { title: "Move intentionally", detail: "3 of 5 days", value: 60, color: "bg-[#a8b5a0]" },
  { title: "Read before bed", detail: "4 of 7 days", value: 57, color: "bg-[#c7bde0]" },
  { title: "Save a little extra", detail: "$180 of $250", value: 72, color: "bg-[#d8b5b0]" },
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
const dateLabel = "Sunday, December 20";

export function Dashboard() {
  const [active, setActive] = useState("Dashboard");
  const [tasks, setTasks] = useStored<Task[]>("planner-tasks", initialTasks);
  const [habits, setHabits] = useStored<Habit[]>("planner-habits", initialHabits);
  const [water, setWater] = useStored<number[]>("planner-water", [250, 250, 250, 250]);
  const [modal, setModal] = useState<"task" | "event" | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toast, setToast] = useState("");
  useEffect(() => { if (!toast) return; const timeout = window.setTimeout(() => setToast(""), 2400); return () => window.clearTimeout(timeout); }, [toast]);

  const completedTasks = tasks.filter((task) => task.done).length;
  const completedHabits = habits.filter((habit) => habit.done).length;
  const completion = Math.round(((completedTasks + completedHabits) / Math.max(1, tasks.length + habits.length)) * 100);
  const waterTotal = water.reduce((sum, entry) => sum + entry, 0);
  const waterPercent = Math.min(100, Math.round((waterTotal / 2000) * 100));
  const date = dateLabel;

  function addWater(amount: number) { setWater((entries) => [...entries, amount]); }
  function removeWater() { setWater((entries) => entries.length ? entries.slice(0, -1) : entries); }
  function addItem() {
    const title = newTitle.trim(); if (!title) return;
    if (modal === "task") setTasks((items) => [...items, { id: Date.now(), title, time: "Anytime", priority: "Medium", done: false }]);
    else if (modal === "event") setToast(`“${title}” added to your day`);
    setNewTitle(""); setModal(null);
  }
  function selectNavigation(label: string) { setActive(label); if (label !== "Dashboard") setToast(`${label} view selected`); }

  return <div className="min-h-screen bg-background lg:grid lg:grid-cols-[244px_minmax(0,1fr)]">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[244px] flex-col border-r border-border bg-[#fcfbf9] px-4 py-6 lg:flex">
      <a href="#main" className="mb-9 flex items-center gap-3 px-2" aria-label="My Planner dashboard">
        <span className="grid size-9 place-items-center rounded-xl bg-[#778a70] text-white"><Leaf size={19} /></span>
        <span className="text-[15px] font-semibold tracking-[-.03em]">my planner<span className="text-[#8b9b84]">.</span></span>
      </a>
      <SidebarNavigation active={active} onSelect={selectNavigation} />
      <button onClick={() => setActive("Settings")} className="mt-auto flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-[#777771] hover:bg-[#f1f0eb]"><Settings size={17} /> Settings</button>
      <button onClick={() => setProfileOpen((open) => !open)} className="mt-3 flex w-full items-center gap-3 border-t border-border px-2 pt-4 text-left">
        <span className="grid size-9 place-items-center rounded-full bg-[#ead6d1] text-xs font-semibold text-[#6e514c]">AM</span><span className="min-w-0 flex-1"><span className="block text-xs font-semibold">Alex Morgan</span><span className="text-[11px] text-muted-foreground">Personal space</span></span><MoreHorizontal size={17} className="text-muted-foreground" />
      </button>{profileOpen && <ProfileMenu onClose={() => setProfileOpen(false)} />}
    </aside>

    <div className="min-w-0 lg:col-start-2">
      <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-border/80 bg-background/90 px-5 backdrop-blur-md sm:px-8 lg:px-11">
        <div className="flex items-center gap-2 lg:hidden"><span className="grid size-8 place-items-center rounded-xl bg-[#778a70] text-white"><Leaf size={16} /></span><span className="text-sm font-semibold">my planner.</span></div>
        <div className="hidden items-center gap-2 text-[12px] text-muted-foreground lg:flex"><span>My space</span><span>/</span><span className="font-medium text-foreground">{active}</span></div>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => setSearchOpen((open) => !open)} aria-label="Search" className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-[#eeede8]"><Search size={17} /></button>
          <div className="relative"><button aria-label="Notifications" onClick={() => setNotice((open) => !open)} className="relative grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-[#eeede8]"><Bell size={17} /><span className="absolute right-[7px] top-[7px] size-1.5 rounded-full bg-[#c98c82]" /></button>{notice && <Popover title="You’re all caught up" text="Your day is looking lovely. No new notifications." onClose={() => setNotice(false)} />}</div>
          <button onClick={() => setProfileOpen((open) => !open)} className="ml-1 grid size-8 place-items-center rounded-full bg-[#ead6d1] text-[10px] font-semibold text-[#6e514c] lg:hidden">AM</button>
        </div>
      </header>
      {searchOpen && <div className="absolute right-5 top-[58px] z-40 w-[min(350px,calc(100vw-40px))] rounded-2xl border border-border bg-white p-3 soft-shadow sm:right-8 lg:right-11"><div className="flex items-center gap-2"><Search size={16} className="text-muted-foreground" /><input autoFocus placeholder="Search your planner…" className="w-full bg-transparent py-2 text-sm outline-none" /><button onClick={() => setSearchOpen(false)} aria-label="Close search"><X size={16} /></button></div><p className="border-t border-border pt-2 text-[11px] text-muted-foreground">Search tasks, notes, goals and more</p></div>}

      <main id="main" className="mx-auto max-w-[1440px] px-5 pb-28 pt-7 sm:px-8 sm:pt-9 lg:px-11 lg:pb-10 lg:pt-9">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div><p className="mb-1.5 text-[12px] font-medium tracking-wide text-[#7b8876]">{date}</p><h1 className="serif-heading text-[34px] leading-none sm:text-[40px]">Good morning, Alex <span className="text-[27px]">☀️</span></h1><p className="mt-3 text-[13px] text-muted-foreground">A gentle reminder: you’re allowed to grow at your own pace.</p></div>
          <div className="relative hidden sm:block"><button onClick={() => setMenuOpen((open) => !open)} className="flex h-10 items-center gap-2 rounded-xl border border-border bg-white px-3.5 text-[12px] font-medium text-[#55554f] soft-shadow"><CalendarDays size={15} className="text-[#879581]" /> Today <ChevronDown size={14} /></button>{menuOpen && <div className="absolute right-0 top-12 z-30 w-40 rounded-xl border border-border bg-white p-1.5 soft-shadow">{["Today", "This week", "This month"].map((item) => <button key={item} onClick={() => { setMenuOpen(false); setToast(`${item} view selected`); }} className="w-full rounded-lg px-3 py-2 text-left text-xs hover:bg-[#f5f4f0]">{item}</button>)}</div>}</div>
        </div>

        <section className="grid gap-4 xl:grid-cols-[1.35fr_.95fr]">
          <DailyProgress completion={completion} completedTasks={completedTasks} completedHabits={completedHabits} remaining={tasks.filter((task) => !task.done).length} />
          <WaterTracker total={waterTotal} percent={waterPercent} add={addWater} remove={removeWater} />
        </section>

        <section className="mt-4 grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
          <TodaySchedule onAdd={() => setModal("event")} />
          <TasksWidget tasks={tasks} toggle={(id) => setTasks((items) => items.map((task) => task.id === id ? { ...task, done: !task.done } : task))} onAdd={() => setModal("task")} />
        </section>

        <section className="mt-4 grid gap-4 xl:grid-cols-[.95fr_1.05fr]">
          <HabitTracker habits={habits} toggle={(id) => setHabits((items) => items.map((habit) => habit.id === id ? { ...habit, done: !habit.done } : habit))} />
          <DeadlinesWidget />
        </section>

        <section className="mt-4 grid gap-4 xl:grid-cols-[1.1fr_.9fr]">
          <HealthOverview />
          <WeeklyGoals />
        </section>
        <footer className="mt-8 flex items-center justify-center gap-2 text-[11px] text-[#9a9992]"><Flower2 size={13} /> One thing at a time is still progress.</footer>
      </main>
    </div>
    <MobileNavigation active={active} onSelect={selectNavigation} />
    {modal && <AddModal type={modal} value={newTitle} onChange={setNewTitle} onClose={() => { setModal(null); setNewTitle(""); }} onSubmit={addItem} />}
    {toast && <div role="status" className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#343934] px-4 py-2.5 text-xs font-medium text-white shadow-lg lg:bottom-7">{toast}</div>}
  </div>;
}

function SidebarNavigation({ active, onSelect }: { active: string; onSelect: (label: string) => void }) {
  const groups = [...new Set(navigation.map((item) => item.group))];
  return <nav aria-label="Main navigation" className="thin-scrollbar flex-1 space-y-5 overflow-y-auto">{groups.map((group) => <div key={group}><p className="mb-1.5 px-3 text-[9px] font-semibold tracking-[.14em] text-[#aaa8a1]">{group}</p>{navigation.filter((item) => item.group === group).map(({ label, icon: Icon }) => <button key={label} onClick={() => onSelect(label)} aria-current={active === label ? "page" : undefined} className={`mb-0.5 flex w-full items-center gap-3 rounded-xl px-3 py-[9px] text-left text-[12px] transition-colors ${active === label ? "bg-[#e8ede5] font-semibold text-[#52634c]" : "text-[#777771] hover:bg-[#f2f1ed] hover:text-foreground"}`}><Icon size={16} strokeWidth={active === label ? 2 : 1.7} />{label}</button>)}</div>)}</nav>;
}

function MobileNavigation({ active, onSelect }: { active: string; onSelect: (label: string) => void }) {
  const items = [{ label: "Dashboard", icon: House }, { label: "Calendar", icon: CalendarDays }, { label: "Tasks", icon: ListTodo }, { label: "Habits", icon: Sparkles }, { label: "More", icon: Menu }];
  return <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-white/95 px-1 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur-lg lg:hidden">{items.map(({ label, icon: Icon }) => <button key={label} onClick={() => onSelect(label === "More" ? "Personal Growth" : label)} aria-current={active === label ? "page" : undefined} className={`flex min-h-12 flex-col items-center justify-center gap-1 text-[9px] ${active === label ? "font-semibold text-[#64765e]" : "text-[#93918c]"}`}><Icon size={18} strokeWidth={active === label ? 2.2 : 1.7} />{label}</button>)}</nav>;
}

function Card({ title, icon: Icon, children, action }: { title: string; icon: LucideIcon; children: React.ReactNode; action?: React.ReactNode }) {
  return <section className="rounded-[19px] border border-border bg-white p-5 soft-shadow sm:p-5"><div className="mb-4 flex items-center justify-between"><div className="flex items-center gap-2"><span className="grid size-7 place-items-center rounded-lg bg-[#f2f3ef] text-[#788873]"><Icon size={14} /></span><h2 className="text-[13px] font-semibold tracking-[-.01em]">{title}</h2></div>{action}</div>{children}</section>;
}

function DailyProgress({ completion, completedTasks, completedHabits, remaining }: { completion: number; completedTasks: number; completedHabits: number; remaining: number }) {
  return <section className="relative overflow-hidden rounded-[19px] border border-[#e1e6dd] bg-[#e9eee6] p-5 soft-shadow sm:p-6"><div className="absolute -right-7 -top-14 size-44 rounded-full border border-white/60" /><div className="absolute -right-1 -top-9 size-32 rounded-full border border-white/60" /><div className="relative flex items-start justify-between gap-3"><div><div className="flex items-center gap-2 text-[10px] font-semibold tracking-[.13em] text-[#788773]"><Sparkles size={13} /> YOUR DAY, AT A GLANCE</div><h2 className="serif-heading mt-3 text-[23px]">You’re finding your rhythm.</h2><p className="mt-1 text-[11px] text-[#73796f]">A little progress adds up. Keep going gently.</p></div><div className="relative mt-1 grid size-[76px] shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#788c70 ${completion * 3.6}deg, #d6dfd1 0)` }}><div className="grid size-[62px] place-items-center rounded-full bg-[#e9eee6]"><span className="text-[17px] font-semibold text-[#53634d]">{completion}%</span></div></div></div><div className="relative mt-5 grid grid-cols-3 gap-2 border-t border-[#d6dfd1] pt-4"><Stat value={`${completedTasks}`} label="tasks done" /><Stat value={`${completedHabits}/${completedHabits + Math.max(0, 4 - completedHabits)}`} label="habits today" /><Stat value={`${remaining}`} label="left to do" /></div></section>;
}
function Stat({ value, label }: { value: string; label: string }) { return <div><p className="text-[17px] font-semibold text-[#454c42]">{value}</p><p className="mt-0.5 text-[10px] text-[#7e827a]">{label}</p></div>; }

function WaterTracker({ total, percent, add, remove }: { total: number; percent: number; add: (amount: number) => void; remove: () => void }) {
  return <Card title="Water check-in" icon={Waves} action={<button onClick={remove} aria-label="Remove last water entry" className="grid size-7 place-items-center rounded-lg text-muted-foreground hover:bg-muted"><ArrowDown size={14} /></button>}><div className="flex items-center gap-4"><div className="water-ring grid size-[82px] shrink-0 place-items-center rounded-full" style={{ "--progress": `${percent}%` } as React.CSSProperties}><div className="grid size-[66px] place-items-center rounded-full bg-white"><div className="text-center"><p className="text-[15px] font-semibold">{(total / 1000).toFixed(1)}<span className="text-[9px] font-normal"> L</span></p><p className="text-[8px] text-muted-foreground">of 2.0 L</p></div></div></div><div className="min-w-0 flex-1"><div className="mb-2 flex items-center justify-between text-[10px]"><span className="text-muted-foreground">Daily hydration</span><span className="font-medium text-[#65765f]">{percent}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-[#eeece7]"><div className="h-full rounded-full bg-[#9aaf93] transition-all" style={{ width: `${percent}%` }} /></div><div className="mt-3 flex gap-2">{[150, 250, 350].map((amount) => <button key={amount} onClick={() => add(amount)} className="rounded-lg border border-border px-2.5 py-1.5 text-[9px] text-[#696962] hover:border-[#afbea7] hover:bg-[#f4f6f2]">+{amount} ml</button>)}</div></div></div><p className="mt-3 text-[9px] text-muted-foreground">Tap a glass to log water. Use ↓ to undo your last entry.</p></Card>;
}

function TodaySchedule({ onAdd }: { onAdd: () => void }) {
  return <Card title="Today’s rhythm" icon={CalendarDays} action={<button onClick={onAdd} aria-label="Add an event" className="grid size-7 place-items-center rounded-lg text-muted-foreground hover:bg-muted"><Plus size={15} /></button>}><div className="space-y-0.5">{schedule.map((event) => <div key={event.title} className="flex items-center gap-3 rounded-xl px-1 py-2"><span className="w-[45px] text-right text-[10px] font-medium tabular-nums text-[#777771]">{event.time}<span className="ml-0.5 text-[8px] text-muted-foreground">{event.period}</span></span><span className={`h-8 w-[3px] rounded-full ${event.color}`} /><div className="min-w-0 flex-1"><p className="truncate text-[11px] font-medium">{event.title}</p><p className="mt-0.5 text-[8px] tracking-wide text-muted-foreground">{event.tag}</p></div><button aria-label={`More options for ${event.title}`} onClick={() => onAdd()} className="grid size-7 place-items-center rounded-lg text-muted-foreground hover:bg-muted"><MoreHorizontal size={15} /></button></div>)}</div><button onClick={onAdd} className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#dddcd5] py-2 text-[10px] font-medium text-[#7d7a72] hover:bg-[#faf9f6]"><Plus size={13} /> Add to your day</button></Card>;
}

function TasksWidget({ tasks, toggle, onAdd }: { tasks: Task[]; toggle: (id: number) => void; onAdd: () => void }) {
  return <Card title="A few things to do" icon={ListTodo} action={<button onClick={onAdd} className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-[#6b7b65] hover:bg-[#f1f3ef]"><Plus size={13} /> Add task</button>}><div className="space-y-1">{tasks.map((task) => <div key={task.id} className="flex items-center gap-2.5 rounded-xl px-1 py-2"><button onClick={() => toggle(task.id)} aria-label={`${task.done ? "Mark incomplete" : "Complete"}: ${task.title}`} aria-pressed={task.done} className={`grid size-[17px] shrink-0 place-items-center rounded-[6px] border transition-colors ${task.done ? "border-[#91a38a] bg-[#91a38a] text-white" : "border-[#d7d5ce] hover:border-[#93a38b]"}`}>{task.done && <Check size={11} strokeWidth={3} />}</button><span className={`min-w-0 flex-1 truncate text-[11px] ${task.done ? "text-[#aaa8a1] line-through" : "font-medium text-[#50504b]"}`}>{task.title}</span><span className={`hidden rounded-md px-1.5 py-1 text-[8px] sm:inline ${task.priority === "High" ? "bg-[#f5e8e5] text-[#a46c63]" : task.priority === "Medium" ? "bg-[#f5f0df] text-[#96834c]" : "bg-[#edf1ea] text-[#6d8066]"}`}>{task.priority}</span><span className="w-[47px] text-right text-[9px] tabular-nums text-muted-foreground">{task.time}</span></div>)}</div><div className="mt-2 flex items-center justify-between border-t border-border pt-3 text-[9px] text-muted-foreground"><span>{tasks.filter((task) => !task.done).length} still on your list</span><button onClick={onAdd} className="flex items-center gap-1 font-medium text-[#6e8068]">See all <ArrowRight size={12} /></button></div></Card>;
}

function HabitTracker({ habits, toggle }: { habits: Habit[]; toggle: (id: number) => void }) {
  const done = habits.filter((habit) => habit.done).length;
  return <Card title="Small rituals" icon={Sparkles} action={<span className="rounded-full bg-[#f0f3ed] px-2.5 py-1 text-[9px] font-medium text-[#6b7c65]">{done} of {habits.length} done</span>}><div className="grid grid-cols-2 gap-2">{habits.map(({ id, title, icon: Icon, done: completed, color }) => <button key={id} onClick={() => toggle(id)} aria-pressed={completed} className={`flex min-h-[65px] items-center gap-2 rounded-xl border px-2.5 text-left transition-colors ${completed ? "border-[#e1e8dd] bg-[#f5f7f3]" : "border-border bg-white hover:bg-[#faf9f6]"}`}><span className={`grid size-8 shrink-0 place-items-center rounded-xl ${color}`}><Icon size={15} /></span><span className="min-w-0 flex-1"><span className={`block truncate text-[10px] font-medium ${completed ? "text-[#72806d]" : "text-[#55554f]"}`}>{title}</span><span className="mt-1 flex items-center gap-1 text-[8px] text-muted-foreground">{completed ? <><Check size={10} /> Done for today</> : "A kind promise to yourself"}</span></span></button>)}</div><div className="mt-3 h-1 overflow-hidden rounded-full bg-[#f0efeb]"><div className="h-full rounded-full bg-[#a8b5a0] transition-all" style={{ width: `${habits.length ? done / habits.length * 100 : 0}%` }} /></div></Card>;
}

function DeadlinesWidget() {
  return <Card title="On the horizon" icon={Clock3} action={<button className="rounded-lg px-2 py-1 text-[10px] font-medium text-[#7a786f] hover:bg-muted">View all</button>}><div className="space-y-1">{deadlines.map((deadline) => <div key={deadline.title} className="flex items-center gap-3 rounded-xl px-1 py-2"><span className={`size-2 rounded-full ${deadline.color}`} /><div className="min-w-0 flex-1"><p className="truncate text-[11px] font-medium">{deadline.title}</p><p className="mt-0.5 text-[9px] text-muted-foreground">Due {deadline.date}</p></div><span className="hidden text-[9px] text-muted-foreground sm:block">{deadline.days}</span><span aria-label={`${deadline.flag} priority`} className={`size-1.5 rounded-full ${deadline.flag === "high" ? "bg-[#c7857c]" : deadline.flag === "medium" ? "bg-[#d5b875]" : "bg-[#a8b5a0]"}`} /></div>)}</div><div className="mt-2 flex items-center gap-1.5 rounded-xl bg-[#faf7f5] px-3 py-2 text-[9px] text-[#82746e]"><Sparkles size={12} /> You’ve got room to breathe this week.</div></Card>;
}

function HealthOverview() {
  const stats = [{ icon: Waves, label: "Sleep", value: "7h 42m", sub: "Feeling rested", tone: "bg-[#e7e3f0] text-[#766a8f]" }, { icon: TrendingUp, label: "Steps", value: "6,240", sub: "of 8,000 steps", tone: "bg-[#e4ebe1] text-[#667761]" }, { icon: Dumbbell, label: "Movement", value: "24 min", sub: "Gentle activity", tone: "bg-[#f1e5e2] text-[#9b6e65]" }, { icon: Heart, label: "Mood", value: "Steady", sub: "A good enough day", tone: "bg-[#e8edf0] text-[#687d89]" }];
  return <Card title="How you’re feeling" icon={Heart} action={<button aria-label="Health options" className="grid size-7 place-items-center rounded-lg text-muted-foreground hover:bg-muted"><MoreHorizontal size={15} /></button>}><div className="grid grid-cols-2 gap-2">{stats.map(({ icon: Icon, label, value, sub, tone }) => <div key={label} className="flex items-center gap-2 rounded-xl bg-[#faf9f7] px-2.5 py-2.5"><span className={`grid size-8 shrink-0 place-items-center rounded-xl ${tone}`}><Icon size={14} /></span><div className="min-w-0"><p className="text-[8px] text-muted-foreground">{label}</p><p className="truncate text-[11px] font-semibold">{value}</p><p className="truncate text-[8px] text-muted-foreground">{sub}</p></div></div>)}</div></Card>;
}

function WeeklyGoals() {
  return <Card title="Little by little" icon={Target} action={<button className="flex items-center gap-1 text-[9px] text-muted-foreground">This week <ChevronDown size={12} /></button>}><div className="space-y-4">{weeklyGoals.map((goal) => <div key={goal.title}><div className="mb-1.5 flex items-center justify-between gap-2"><span className="text-[10px] font-medium">{goal.title}</span><span className="text-[9px] text-muted-foreground">{goal.detail}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-[#f0efeb]"><div className={`h-full rounded-full ${goal.color}`} style={{ width: `${goal.value}%` }} /></div></div>)}</div></Card>;
}

function AddModal({ type, value, onChange, onClose, onSubmit }: { type: "task" | "event"; value: string; onChange: (value: string) => void; onClose: () => void; onSubmit: () => void }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-[#292a26]/30 p-4 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><form onSubmit={(event) => { event.preventDefault(); onSubmit(); }} className="w-full max-w-[390px] rounded-[22px] border border-border bg-white p-5 soft-shadow"><div className="mb-4 flex items-center justify-between"><div><p className="text-[10px] font-semibold tracking-[.13em] text-[#82907d]">MAKE A LITTLE SPACE</p><h2 className="serif-heading mt-1 text-[25px]">Add {type === "task" ? "a task" : "to your day"}</h2></div><button type="button" onClick={onClose} aria-label="Close dialog" className="grid size-8 place-items-center rounded-full hover:bg-muted"><X size={16} /></button></div><label htmlFor="new-title" className="mb-1.5 block text-[11px] font-medium">What would you like to remember?</label><input id="new-title" autoFocus value={value} onChange={(event) => onChange(event.target.value)} placeholder={type === "task" ? "e.g. Send the kind email" : "e.g. Coffee with Mia"} className="h-11 w-full rounded-xl border border-border bg-[#fcfbf9] px-3 text-sm outline-none focus:border-[#a8b5a0] focus:ring-2 focus:ring-[#a8b5a0]/20" /><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={onClose} className="rounded-xl px-4 py-2 text-xs text-[#777771] hover:bg-muted">Cancel</button><button type="submit" disabled={!value.trim()} className="rounded-xl bg-[#75866f] px-4 py-2 text-xs font-medium text-white hover:bg-[#66795f] disabled:cursor-not-allowed disabled:opacity-50">Add {type}</button></div></form></div>;
}

function Popover({ title, text, onClose }: { title: string; text: string; onClose: () => void }) {
  return <div className="absolute right-0 top-11 z-40 w-64 rounded-2xl border border-border bg-white p-4 soft-shadow"><button onClick={onClose} aria-label="Close notifications" className="absolute right-2 top-2 grid size-6 place-items-center rounded-full hover:bg-muted"><X size={13} /></button><div className="mb-2 grid size-8 place-items-center rounded-xl bg-[#edf1ea] text-[#6f8069]"><Bell size={15} /></div><p className="text-xs font-semibold">{title}</p><p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">{text}</p></div>;
}
function ProfileMenu({ onClose }: { onClose: () => void }) {
  return <div className="absolute bottom-[76px] left-4 z-40 w-[210px] rounded-2xl border border-border bg-white p-2 soft-shadow"><div className="px-3 py-2"><p className="text-xs font-semibold">Alex Morgan</p><p className="text-[10px] text-muted-foreground">alex@example.com</p></div>{[{ label: "Your profile", icon: Users }, { label: "Preferences", icon: Settings }, { label: "Help & support", icon: CircleHelp }].map(({ label, icon: Icon }) => <button key={label} onClick={onClose} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[11px] text-[#686760] hover:bg-muted"><Icon size={14} />{label}</button>)}</div>;
}
