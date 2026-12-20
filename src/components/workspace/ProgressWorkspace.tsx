"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowLeft, ArrowRight, Award, BookOpen, Check, Clock3, Dumbbell, Flame, Goal, Moon, Palette, Settings2, Target } from "lucide-react";
import { Button, PageHeading, Panel, SelectField } from "@/components/workspace/Workspace";
import { useProgressData } from "@/lib/use-progress";
import { useLocalStorageState } from "@/lib/use-local-storage";
import { calculateDailyProgress, calculatePeriodStats, dateFromKey, dateRange, formatDate, localDateKey, periodBounds, progressCategories, type DailyProgress, type ProgressCategory } from "@/lib/progress";

type Period = "day" | "week" | "month" | "quarter" | "year";
const periodNames: Record<Period, string> = { day: "Day", week: "Week", month: "Month", quarter: "Quarter", year: "Year" };
const categoryNames: Record<ProgressCategory, string> = { tasks: "Tasks", deadlines: "Deadlines", projects: "Projects", habits: "Habits", study: "Study", fitness: "Fitness", goals: "Goals", health: "Health", journal: "Journal", finance: "Savings", reading: "Reading" };
const accents = { sage: "#687a61", lavender: "#71648e", rose: "#966862", blue: "#41648a", teal: "#3b726d", neutral: "#55544d" };

export function AppearanceController() {
  const { preferences } = useProgressData();
  useEffect(() => {
    const root = document.documentElement;
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const applyTheme = () => {
      const dark = preferences.theme === "dark" || (preferences.theme === "system" && system.matches);
      root.classList.toggle("dark", dark);
      root.dataset.themePreset = preferences.themePreset;
      root.style.setProperty("--sage", accents[preferences.accent]);
      root.style.setProperty("--accent", accents[preferences.accent]);
      root.style.colorScheme = dark ? "dark" : "light";
    };
    applyTheme();
    if (preferences.theme !== "system") return;
    system.addEventListener("change", applyTheme);
    return () => system.removeEventListener("change", applyTheme);
  }, [preferences]);
  return null;
}

export function ProgressWorkspace({ section }: { section: string }) {
  const { data, preferences, setPreferences } = useProgressData();
  const [history, setHistory] = useLocalStorageState<Record<string, DailyProgress>>("phase5-progress-history", {});
  const [period, setPeriod] = useState<Period>("week");
  const [anchor, setAnchor] = useState(() => new Date());
  const year = preferences.activeYear;
  const periodAnchor = anchor.getFullYear() === year ? anchor : new Date(year, anchor.getMonth(), Math.min(anchor.getDate(), 28), 12);
  const bounds = period === "year" ? periodBounds(year, period) : periodBounds(year, period, periodAnchor, preferences.firstDayOfWeek);
  const stats = calculatePeriodStats(bounds[0], bounds[1], data, preferences);
  const previous = previousStats(bounds[0], bounds[1], data, preferences);
  const healthEntries = Object.entries(data.health.days).filter(([date]) => date >= bounds[0] && date <= bounds[1]);
  const waterDays = healthEntries.filter(([, day]) => day.water.length > 0);
  const stepDays = healthEntries.filter(([, day]) => day.steps > 0);
  const avgWater = waterDays.reduce((sum, [, day]) => sum + day.water.reduce((total, amount) => total + amount, 0), 0) / Math.max(1, waterDays.length);
  const avgSteps = stepDays.reduce((sum, [, day]) => sum + day.steps, 0) / Math.max(1, stepDays.length);
  const yearDays = useMemo(() => dateRange(`${year}-01-01`, `${year}-12-31`).map((date) => calculateDailyProgress(date, data, preferences)), [year, data, preferences]);
  useEffect(() => {
    const timer = window.setTimeout(() => setHistory((previousHistory) => {
      const next = { ...previousHistory };
      for (const day of yearDays) if (day.score !== null) next[day.date] = day;
      return next;
    }), 0);
    return () => window.clearTimeout(timer);
  }, [yearDays, setHistory]);

  function updatePreference<K extends keyof typeof preferences>(key: K, value: (typeof preferences)[K]) {
    setPreferences((current) => ({ ...current, [key]: value }));
  }
  function move(direction: -1 | 1) {
    const next = new Date(periodAnchor);
    if (period === "year") { updatePreference("activeYear", year + direction); next.setFullYear(year + direction); }
    else if (period === "quarter") { next.setDate(1); next.setMonth(next.getMonth() + direction * 3); }
    else if (period === "month") { next.setDate(1); next.setMonth(next.getMonth() + direction); }
    else if (period === "week") next.setDate(next.getDate() + direction * 7);
    else next.setDate(next.getDate() + direction);
    setAnchor(next);
    if (period !== "year") updatePreference("activeYear", next.getFullYear());
  }
  const label = period === "year" ? String(year) : bounds[0] === bounds[1] ? formatDate(bounds[0], preferences) : `${formatDate(bounds[0], preferences)} – ${formatDate(bounds[1], preferences)}`;

  if (section === "Settings") return <SettingsPage preferences={preferences} updatePreference={updatePreference} />;
  return <>
    <PageHeading eyebrow="NOTICE THE GROUND YOU HAVE COVERED" title="Statistics" detail="A clear view of your time, effort, and gentle progress." action={null} />
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-white p-2.5 soft-shadow">
      <div className="flex gap-1 overflow-x-auto">{(Object.keys(periodNames) as Period[]).map((item) => <button key={item} onClick={() => setPeriod(item)} className={`rounded-xl px-3 py-2 text-[10px] ${period === item ? "bg-[#e9eee6] font-semibold text-[#56684f]" : "text-muted-foreground hover:bg-muted"}`}>{periodNames[item]}</button>)}</div>
      <div className="flex items-center gap-2"><button onClick={() => move(-1)} aria-label="Previous period" className="grid size-8 place-items-center rounded-lg border border-border"><ArrowLeft size={14} /></button><span className="min-w-32 text-center text-[10px] font-semibold">{label}</span><button onClick={() => move(1)} aria-label="Next period" className="grid size-8 place-items-center rounded-lg border border-border"><ArrowRight size={14} /></button><Button secondary onClick={() => { setPeriod("day"); setAnchor(new Date()); updatePreference("activeYear", new Date().getFullYear()); }}>Today</Button></div>
    </div>
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <ScoreCard title={`${periodNames[period]} progress`} value={stats.score === null ? "—" : `${stats.score}%`} detail={`${stats.daysTracked} day${stats.daysTracked === 1 ? "" : "s"} with recorded activity`} icon={Target} />
      <ScoreCard title="Tasks completed" value={String(stats.tasksCompleted)} detail={stats.taskRate === null ? "No tasks due in this period" : `${stats.taskRate}% of due tasks`} icon={Check} />
      <ScoreCard title="Study time" value={formatMinutes(stats.studyMinutes)} detail={`${stats.workouts} completed workout${stats.workouts === 1 ? "" : "s"}`} icon={Clock3} />
      <ScoreCard title="Average sleep" value={stats.sleepAverage === null ? "—" : `${stats.sleepAverage} h`} detail={`${stats.booksCompleted} book${stats.booksCompleted === 1 ? "" : "s"} completed`} icon={Moon} />
    </section>
    <section className="mt-3 grid gap-3 xl:grid-cols-[1.25fr_.75fr]">
      <Panel><div className="mb-4 flex items-start justify-between gap-4"><div><h2 className="text-sm font-semibold">Progress over time</h2><p className="mt-1 text-[9px] text-muted-foreground">Average of the activity categories you enabled. Untracked days are left blank.</p></div><span className="rounded-full bg-[#f1f0eb] px-2.5 py-1 text-[9px]">{stats.score === null ? "No recorded activity" : `${stats.score}% average`}</span></div><DailyBars days={stats.daily} /></Panel>
      <Panel><div className="mb-3 flex items-center justify-between"><div><h2 className="text-sm font-semibold">This period</h2><p className="mt-1 text-[9px] text-muted-foreground">A few useful measures, without a wall of charts.</p></div><Activity size={17} className="text-[#7c8d75]" /></div><div className="grid grid-cols-2 gap-2"><SmallStat label="Habit marks" value={stats.habitRate === null ? "—" : `${stats.habitRate}%`} /><SmallStat label="Goals completed" value={String(stats.goalsCompleted)} /><SmallStat label="Water average" value={avgWater ? `${Math.round(avgWater)} ml` : "—"} /><SmallStat label="Steps average" value={avgSteps ? Math.round(avgSteps).toLocaleString() : "—"} /><SmallStat label="Savings added" value={currency(stats.savingsCents, preferences.currency)} /><SmallStat label="Savings progress" value={stats.savingsProgressPercent === null ? "—" : `${stats.savingsProgressPercent}% (${currency(stats.savingsCurrentCents, preferences.currency)})`} /><SmallStat label="Income / expenses" value={`${currency(stats.incomeCents, preferences.currency)} / ${currency(stats.expenseCents, preferences.currency)}`} /></div>{previous.score !== null && stats.score !== null && <p className="mt-3 rounded-xl bg-[#f7f6f2] p-3 text-[9px] text-muted-foreground">Compared with the previous period, your average progress is <strong className={stats.score >= previous.score ? "text-[#597052]" : "text-[#98716b]"}>{Math.abs(stats.score - previous.score)} points {stats.score >= previous.score ? "higher" : "lower"}</strong>.</p>}</Panel>
    </section>
    <section className="mt-3 grid gap-3 xl:grid-cols-[1fr_.7fr]">
      <Panel><div className="mb-3 flex items-start justify-between"><div><h2 className="text-sm font-semibold">Progress calendar</h2><p className="mt-1 text-[9px] text-muted-foreground">Select a day to inspect it. Empty days carry no score.</p></div><SelectField label="Year" value={String(year)} options={yearOptions(year, data)} onChange={(value) => updatePreference("activeYear", Number(value))} /></div><Heatmap year={year} days={history} firstDay={preferences.firstDayOfWeek} onSelect={(date) => { setPeriod("day"); setAnchor(dateFromKey(date)); }} /></Panel>
      <Panel><h2 className="mb-3 text-sm font-semibold">How today is counted</h2><p className="mb-3 text-[9px] leading-relaxed text-muted-foreground">Each enabled category with an explicit plan or recorded activity contributes one category score. Your daily score is the average of those category scores, so a busy list does not outweigh a smaller one. Unrecorded activity is left out.</p><div className="space-y-2">{calculateDailyProgress(localDateKey(), data, preferences).breakdown.length ? calculateDailyProgress(localDateKey(), data, preferences).breakdown.map((item) => <div key={item.category} className="flex items-center justify-between border-t border-border pt-2 text-[9px]"><span>{categoryNames[item.category]}</span><span className="font-semibold">{item.percent}% · {item.completed}/{item.total}</span></div>) : <p className="rounded-xl bg-[#f7f6f2] p-3 text-[9px] text-muted-foreground">Nothing is currently counted. Complete or record an activity to start a history.</p>}</div></Panel>
    </section>
    {preferences.gamificationEnabled && <Achievements data={data} />}
  </>;
}

function SettingsPage({ preferences, updatePreference }: { preferences: ReturnType<typeof useProgressData>["preferences"]; updatePreference: <K extends keyof ReturnType<typeof useProgressData>["preferences"]>(key: K, value: ReturnType<typeof useProgressData>["preferences"][K]) => void }) {
  const { data } = useProgressData();
  return <><PageHeading eyebrow="MAKE THIS SPACE YOURS" title="Settings" detail="Preferences are stored on this device and can be changed anytime." action={null} /><div className="grid gap-3 xl:grid-cols-2">
    <Panel><h2 className="mb-1 flex items-center gap-2 text-sm font-semibold"><Palette size={15} /> Appearance</h2><p className="mb-4 text-[9px] text-muted-foreground">Choose a comfortable theme and a quiet accent color.</p><div className="grid gap-3 sm:grid-cols-2"><SelectField label="Theme" value={preferences.theme} options={["light", "dark", "system"]} onChange={(value) => updatePreference("theme", value as typeof preferences.theme)} /><SelectField label="Theme preset" value={preferences.themePreset} options={["soft", "classic", "contrast"]} onChange={(value) => updatePreference("themePreset", value as typeof preferences.themePreset)} /></div><div className="mt-4"><p className="mb-2 text-[9px] font-semibold">Accent color</p><div className="flex flex-wrap gap-2">{(Object.keys(accents) as Array<keyof typeof accents>).map((accent) => <button key={accent} onClick={() => updatePreference("accent", accent)} aria-pressed={preferences.accent === accent} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-[9px] capitalize ${preferences.accent === accent ? "border-[#7c8d75] ring-1 ring-[#7c8d75]" : "border-border"}`}><span className="size-3 rounded-full" style={{ backgroundColor: accents[accent] }} />{accent}</button>)}</div></div></Panel>
      <Panel><h2 className="mb-1 flex items-center gap-2 text-sm font-semibold"><Settings2 size={15} /> General preferences</h2><p className="mb-4 text-[9px] text-muted-foreground">Calendar and display defaults for your planner.</p><div className="grid gap-3 sm:grid-cols-2"><SelectField label="First day of week" value={preferences.firstDayOfWeek === 1 ? "Monday" : "Sunday"} options={["Monday", "Sunday"]} onChange={(value) => updatePreference("firstDayOfWeek", value === "Monday" ? 1 : 0)} /><SelectField label="Date format" value={preferences.dateFormat} options={["en-GB", "en-US", "iso"]} onChange={(value) => updatePreference("dateFormat", value as typeof preferences.dateFormat)} /><SelectField label="Time format" value={preferences.timeFormat} options={["24h", "12h"]} onChange={(value) => updatePreference("timeFormat", value as typeof preferences.timeFormat)} /><SelectField label="Default currency" value={preferences.currency} options={["EUR", "USD", "GBP", "CAD", "AUD"]} onChange={(value) => { updatePreference("currency", value); localStorage.setItem("phase4-finance", JSON.stringify({ ...data.finance, currency: value })); }} /><SelectField label="Active planner year" value={String(preferences.activeYear)} options={yearOptions(preferences.activeYear, data)} onChange={(value) => updatePreference("activeYear", Number(value))} /><label className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-[10px]"><input type="checkbox" checked={preferences.gamificationEnabled} onChange={(event) => updatePreference("gamificationEnabled", event.target.checked)} /> Optional achievements</label></div></Panel>
    <Panel className="xl:col-span-2"><h2 className="mb-1 text-sm font-semibold">Daily progress categories</h2><p className="mb-3 text-[9px] text-muted-foreground">Turn categories on or off. Skipped and rest-day habits are excluded; missing records are not failures.</p><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">{progressCategories.map((category) => <label key={category} className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-[10px]"><input type="checkbox" checked={preferences.progressCategories[category]} onChange={(event) => updatePreference("progressCategories", { ...preferences.progressCategories, [category]: event.target.checked })} />{categoryNames[category]}</label>)}</div></Panel>
  </div></>;
}

function ScoreCard({ title, value, detail, icon: Icon }: { title: string; value: string; detail: string; icon: typeof Target }) { return <Panel><div className="flex items-start justify-between"><div><p className="text-[9px] text-muted-foreground">{title}</p><p className="mt-1.5 text-xl font-semibold">{value}</p><p className="mt-1 text-[8px] text-muted-foreground">{detail}</p></div><Icon size={16} className="text-[#81917a]" /></div></Panel>; }
function SmallStat({ label, value }: { label: string; value: string }) { return <div className="min-w-0 rounded-xl bg-[#f7f6f2] p-3"><p className="text-[8px] text-muted-foreground">{label}</p><p className="mt-1 truncate text-[10px] font-semibold">{value}</p></div>; }
function DailyBars({ days }: { days: DailyProgress[] }) {
  const sample = days.length > 35 ? days.filter((_, index) => index % Math.ceil(days.length / 28) === 0 || index === days.length - 1) : days;
  return <div className="flex h-36 items-end gap-1 overflow-x-auto border-b border-border pb-1">{sample.map((day) => <div key={day.date} title={`${day.date}: ${day.score === null ? "no data" : day.score + "%"}`} className="group flex h-full min-w-2 flex-1 flex-col items-center justify-end"><div className="w-full max-w-5 rounded-t-sm transition-colors" style={{ height: `${day.score === null ? 3 : Math.max(6, day.score)}%`, background: day.score === null ? "var(--border)" : day.score > 75 ? "var(--sage)" : day.score > 40 ? "#c7bde0" : "#d8b5b0" }} /><span className="mt-1 text-[6px] text-muted-foreground">{day.date.slice(-2)}</span></div>)}</div>;
}
function Heatmap({ year, days, firstDay, onSelect }: { year: number; days: Record<string, DailyProgress>; firstDay: 0 | 1; onSelect: (date: string) => void }) {
  const start = new Date(year, 0, 1, 12); const offset = (start.getDay() - firstDay + 7) % 7;
  return <div className="overflow-x-auto pb-2"><div className="grid w-fit grid-flow-col grid-rows-7 gap-1" style={{ paddingLeft: `${offset * 13}px` }}>{dateRange(`${year}-01-01`, `${year}-12-31`).map((date) => { const score = days[date]?.score; const shade = score === undefined || score === null ? "bg-[#f0efeb]" : score >= 80 ? "bg-[#75866f]" : score >= 60 ? "bg-[#a8b5a0]" : score >= 35 ? "bg-[#d5dfd1]" : "bg-[#ede5dc]"; return <button key={date} onClick={() => onSelect(date)} title={`${date} · ${score === undefined || score === null ? "not tracked" : score + "%"}`} aria-label={`${date}: ${score === undefined || score === null ? "not tracked" : score + " percent"}`} className={`size-[10px] rounded-[2px] ${shade}`} />; })}</div><div className="mt-2 flex items-center justify-between text-[8px] text-muted-foreground"><span>Jan</span><span>Mar</span><span>Jun</span><span>Sep</span><span>Dec</span></div></div>;
}
function Achievements({ data }: { data: ReturnType<typeof useProgressData>["data"] }) {
  const completedTasks = data.tasks.filter((item) => item.status === "Completed").length;
  const finishedBooks = data.growth.books.filter((item) => item.status === "Completed").length;
  const workouts = data.workouts.filter((item) => item.completed).length;
  const streak = Math.max(0, ...data.habits.map((habit) => {
    let count = 0;
    for (let offset = 0; offset < 400; offset += 1) {
      const date = new Date(); date.setHours(12, 0, 0, 0); date.setDate(date.getDate() - offset);
      const mark = habit.history[localDateKey(date)];
      if (mark === "done") count += 1;
      else if (mark === "rest" || mark === "skipped") continue;
      else break;
    }
    return count;
  }));
  const studyHours = Math.floor((data.study.sessions.reduce((sum, item) => sum + item.duration, 0) + data.timer.log.filter((item) => item.mode === "Focus" && item.completed).reduce((sum, item) => sum + item.duration, 0)) / 60);
  const xp = completedTasks * 10 + finishedBooks * 80 + workouts * 20 + studyHours * 15 + data.goals.filter((item) => item.status === "Completed").length * 60;
  const level = Math.floor(xp / 250) + 1;
  const badges = [{ label: "First steps", detail: "Complete 10 tasks", earned: completedTasks >= 10, icon: Check }, { label: "Steady rhythm", detail: "Reach a 7-day habit streak", earned: streak >= 7, icon: Flame }, { label: "Pages turned", detail: "Finish 3 books", earned: finishedBooks >= 3, icon: BookOpen }, { label: "In motion", detail: "Complete 10 workouts", earned: workouts >= 10, icon: Dumbbell }, { label: "Deep focus", detail: "Study for 10 hours", earned: studyHours >= 10, icon: Clock3 }, { label: "A promise kept", detail: "Complete 3 goals", earned: data.goals.filter((goal) => goal.status === "Completed").length >= 3, icon: Goal }];
  return <Panel className="mt-3"><div className="mb-3 flex items-center gap-2"><Award size={16} className="text-[#a58b5e]" /><div><h2 className="text-sm font-semibold">Quiet milestones</h2><p className="text-[9px] text-muted-foreground">Optional keepsakes from the work you have already done · Level {level} · {xp} XP</p></div></div><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{badges.map(({ label, detail, earned, icon: Icon }) => <div key={label} className={`rounded-xl border p-3 ${earned ? "border-[#d9d4c3] bg-[#faf8f1]" : "border-border opacity-65"}`}><Icon size={15} className={earned ? "text-[#9a8151]" : "text-muted-foreground"} /><p className="mt-2 text-[9px] font-semibold">{label}</p><p className="mt-1 text-[8px] text-muted-foreground">{earned ? "Earned" : detail}</p></div>)}</div></Panel>;
}
function previousStats(start: string, end: string, data: ReturnType<typeof useProgressData>["data"], preferences: ReturnType<typeof useProgressData>["preferences"]) {
  const days = wholeDays(start, end) + 1; const prevEnd = new Date(dateFromKey(start)); prevEnd.setDate(prevEnd.getDate() - 1); const prevStart = new Date(prevEnd); prevStart.setDate(prevStart.getDate() - days + 1);
  return calculatePeriodStats(localDateKey(prevStart), localDateKey(prevEnd), data, preferences);
}
function wholeDays(start: string, end: string) { return Math.round((dateFromKey(end).getTime() - dateFromKey(start).getTime()) / 86_400_000); }
function yearOptions(year: number, data: ReturnType<typeof useProgressData>["data"]) { const years = new Set<number>([year, new Date().getFullYear()]); for (const date of [...data.tasks.map((item) => item.dueDate), ...data.deadlines.map((item) => item.dueDate), ...data.workouts.map((item) => item.date), ...data.journal.map((item) => item.date)]) if (date) years.add(Number(date.slice(0, 4))); return [...years].sort((a, b) => b - a).map(String); }
function formatMinutes(minutes: number) { return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`; }
function currency(cents: number, code: string) { return new Intl.NumberFormat("en", { style: "currency", currency: code, maximumFractionDigits: 0 }).format(cents / 100); }
