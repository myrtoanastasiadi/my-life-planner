import type { HabitRecord, HealthData, JournalEntry, Workout } from "@/lib/lifestyle-types";
import type { Deadline, PlannerTask, Project } from "@/lib/planner-types";
import type { FinanceData, FocusTimerState, GrowthData, PlannerGoal, StudyData } from "@/lib/phase4-types";

export const progressCategories = ["tasks", "deadlines", "projects", "habits", "study", "fitness", "goals", "health", "journal", "finance", "reading"] as const;
export type ProgressCategory = typeof progressCategories[number];
export type ThemeMode = "light" | "dark" | "system";
export type AccentPreset = "sage" | "lavender" | "rose" | "ocean" | "teal" | "terracotta" | "graphite" | "violet";

export interface PlannerPreferences {
  theme: ThemeMode;
  accent: AccentPreset;
  themePreset: "soft" | "classic" | "contrast";
  firstDayOfWeek: 0 | 1;
  dateFormat: "en-US" | "en-GB" | "iso";
  timeFormat: "12h" | "24h";
  currency: string;
  activeYear: number;
  gamificationEnabled: boolean;
  progressCategories: Record<ProgressCategory, boolean>;
}

export const defaultPreferences = (): PlannerPreferences => ({
  theme: "light", accent: "sage", themePreset: "soft", firstDayOfWeek: 1,
  dateFormat: "en-GB", timeFormat: "24h", currency: "EUR", activeYear: new Date().getFullYear(),
  gamificationEnabled: false,
  progressCategories: { tasks: true, deadlines: true, projects: true, habits: true, study: true, fitness: true, goals: true, health: false, journal: false, finance: false, reading: false },
});

export interface ProgressData {
  tasks: PlannerTask[]; deadlines: Deadline[]; projects: Project[]; habits: HabitRecord[]; health: HealthData;
  workouts: Workout[]; journal: JournalEntry[]; goals: PlannerGoal[]; study: StudyData; timer: FocusTimerState;
  finance: FinanceData; growth: GrowthData;
}
export interface ProgressBreakdown { category: ProgressCategory; completed: number; total: number; percent: number }
export interface DailyProgress { date: string; score: number | null; breakdown: ProgressBreakdown[]; completed: number; total: number }
export interface PeriodStats { score: number | null; daysTracked: number; taskRate: number | null; habitRate: number | null; studyMinutes: number; workouts: number; sleepAverage: number | null; goalsCompleted: number; tasksCompleted: number; booksCompleted: number; savingsCents: number; savingsCurrentCents: number; savingsTargetCents: number; savingsProgressPercent: number | null; incomeCents: number; expenseCents: number; daily: DailyProgress[] }

export function localDateKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function dateFromKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}
export function dateRange(start: string, end: string): string[] {
  const cursor = dateFromKey(start); const last = dateFromKey(end); const dates: string[] = [];
  while (cursor <= last) { dates.push(localDateKey(cursor)); cursor.setDate(cursor.getDate() + 1); }
  return dates;
}
const completedStatus = (status: string) => status === "Completed";

function sleepHours(bedtime: string, wakeTime: string): number | null {
  if (!bedtime || !wakeTime) return null;
  const parse = (value: string) => { const [hours, minutes] = value.split(":").map(Number); return hours * 60 + minutes; };
  let minutes = parse(wakeTime) - parse(bedtime); if (minutes <= 0) minutes += 24 * 60;
  return minutes / 60;
}

export function calculateDailyProgress(date: string, data: ProgressData, preferences: PlannerPreferences): DailyProgress {
  const rows: ProgressBreakdown[] = [];
  const add = (category: ProgressCategory, completed: number, total: number) => {
    if (preferences.progressCategories[category] && total > 0) rows.push({ category, completed, total, percent: Math.round(completed / total * 100) });
  };
  const tasks = data.tasks.filter((item) => item.dueDate === date);
  add("tasks", tasks.filter((item) => completedStatus(item.status)).length, tasks.length);
  const deadlines = data.deadlines.filter((item) => item.dueDate === date);
  add("deadlines", deadlines.filter((item) => item.completed).length, deadlines.length);
  const projects = data.projects.filter((item) => !item.archived && item.targetDate === date);
  add("projects", projects.filter((item) => item.status === "Completed").length, projects.length);
  const weekday = dateFromKey(date).getDay();
  const markedHabits = data.habits.filter((habit) => !habit.archived && habit.startDate <= date && (habit.frequency === "Daily" || habit.weekdays.includes(weekday)) && (habit.history[date] === "done"));
  // Only an explicit completion contributes. Skips, rest marks and unrecorded days are omitted.
  add("habits", markedHabits.length, markedHabits.length);
  const studySessions = data.study.sessions.filter((item) => item.date === date);
  const focusSessions = data.timer.log.filter((item) => item.completed && item.mode === "Focus" && localDateKey(new Date(item.endsAt)) === date);
  add("study", studySessions.length + focusSessions.length, studySessions.length + focusSessions.length);
  const workouts = data.workouts.filter((item) => item.date === date);
  add("fitness", workouts.filter((item) => item.completed).length, workouts.length);
  const goals = data.goals.filter((item) => !item.archived && item.targetDate === date);
  add("goals", goals.reduce((sum, item) => sum + (item.milestones.length ? item.milestones.filter((step) => step.completed).length / item.milestones.length : item.progress / 100), 0), goals.length);
  const healthDay = data.health.days[date];
  if (healthDay) {
    const healthMeasures: number[] = [];
    if (healthDay.water.length) healthMeasures.push(Math.min(1, healthDay.water.reduce((sum, item) => sum + item, 0) / Math.max(1, data.health.goalWater)));
    if (healthDay.steps > 0) healthMeasures.push(Math.min(1, healthDay.steps / Math.max(1, data.health.goalSteps)));
    const sleep = sleepHours(healthDay.bedtime, healthDay.wakeTime);
    if (sleep !== null) healthMeasures.push(Math.min(1, sleep / Math.max(1, data.health.goalSleep)));
    add("health", healthMeasures.reduce((sum, value) => sum + value, 0), healthMeasures.length);
  }
  const journalCount = data.journal.filter((item) => item.date === date).length;
  add("journal", journalCount, journalCount);
  const contributions = data.finance.savings.flatMap((item) => item.contributions).filter((item) => item.date === date).length;
  add("finance", contributions, contributions);
  const readingDone = data.growth.books.filter((book) => book.status === "Completed" && book.completedDate === date).length;
  add("reading", readingDone, readingDone);

  const score = rows.length ? Math.round(rows.reduce((sum, item) => sum + item.percent, 0) / rows.length) : null;
  return { date, score, breakdown: rows, completed: rows.reduce((sum, item) => sum + item.completed, 0), total: rows.reduce((sum, item) => sum + item.total, 0) };
}

export function calculatePeriodStats(start: string, end: string, data: ProgressData, preferences: PlannerPreferences): PeriodStats {
  const dates = dateRange(start, end);
  const daily = dates.map((date) => calculateDailyProgress(date, data, preferences));
  const tracked = daily.filter((item) => item.score !== null);
  const periodTasks = data.tasks.filter((item) => item.dueDate >= start && item.dueDate <= end);
  const completedTasks = periodTasks.filter((item) => completedStatus(item.status)).length;
  const habits = data.habits.filter((habit) => !habit.archived).flatMap((habit) => Object.entries(habit.history).filter(([date]) => date >= start && date <= end));
  const completedHabits = habits.filter(([, value]) => value === "done").length;
  const eligibleHabits = habits.filter(([, value]) => value === "done").length; // skipped/rest marks are excluded from consistency.
  const sleepDays = Object.entries(data.health.days).filter(([date]) => date >= start && date <= end).map(([, day]) => sleepHours(day.bedtime, day.wakeTime)).filter((value): value is number => value !== null);
  const sessions = data.study.sessions.filter((item) => item.date >= start && item.date <= end).reduce((sum, item) => sum + item.duration, 0);
  const timer = data.timer.log.filter((item) => item.completed && item.mode === "Focus" && localDateKey(new Date(item.endsAt)) >= start && localDateKey(new Date(item.endsAt)) <= end).reduce((sum, item) => sum + item.duration, 0);
  const transactions = data.finance.transactions.filter((item) => item.date >= start && item.date <= end);
  const savingsCurrentCents = data.finance.savings.reduce((sum, item) => sum + item.currentCents, 0);
  const savingsTargetCents = data.finance.savings.reduce((sum, item) => sum + item.targetCents, 0);
  return {
    score: tracked.length ? Math.round(tracked.reduce((sum, item) => sum + (item.score || 0), 0) / tracked.length) : null,
    daysTracked: tracked.length,
    taskRate: periodTasks.length ? Math.round(completedTasks / periodTasks.length * 100) : null,
    habitRate: eligibleHabits ? Math.round(completedHabits / eligibleHabits * 100) : null,
    studyMinutes: sessions + timer, workouts: data.workouts.filter((item) => item.completed && item.date >= start && item.date <= end).length,
    sleepAverage: sleepDays.length ? Math.round(sleepDays.reduce((sum, item) => sum + item, 0) / sleepDays.length * 10) / 10 : null,
    goalsCompleted: data.goals.filter((item) => !item.archived && item.status === "Completed" && item.targetDate >= start && item.targetDate <= end).length,
    tasksCompleted: completedTasks,
    booksCompleted: data.growth.books.filter((item) => item.status === "Completed" && item.completedDate >= start && item.completedDate <= end).length,
    savingsCents: data.finance.savings.reduce((sum, item) => sum + item.contributions.filter((entry) => entry.date >= start && entry.date <= end).reduce((subtotal, entry) => subtotal + entry.amountCents, 0), 0),
    savingsCurrentCents, savingsTargetCents, savingsProgressPercent: savingsTargetCents ? Math.round(savingsCurrentCents / savingsTargetCents * 100) : null,
    incomeCents: transactions.filter((item) => item.kind === "Income").reduce((sum, item) => sum + item.amountCents, 0),
    expenseCents: transactions.filter((item) => item.kind === "Expense").reduce((sum, item) => sum + item.amountCents, 0), daily,
  };
}

export function periodBounds(year: number, period: "day" | "week" | "month" | "quarter" | "year", at = new Date(), firstDay: 0 | 1 = 1): [string, string] {
  const date = new Date(at.getFullYear(), at.getMonth(), at.getDate(), 12);
  let start: Date; let end: Date;
  if (period === "day") start = end = date;
  else if (period === "week") { const back = (date.getDay() - firstDay + 7) % 7; start = new Date(date); start.setDate(date.getDate() - back); end = new Date(start); end.setDate(start.getDate() + 6); }
  else if (period === "month") { start = new Date(date.getFullYear(), date.getMonth(), 1, 12); end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 12); }
  else if (period === "quarter") { const quarterMonth = Math.floor(date.getMonth() / 3) * 3; start = new Date(date.getFullYear(), quarterMonth, 1, 12); end = new Date(date.getFullYear(), quarterMonth + 3, 0, 12); }
  else { start = new Date(year, 0, 1, 12); end = new Date(year, 11, 31, 12); }
  return [localDateKey(start), localDateKey(end)];
}

export function formatDate(key: string, prefs: PlannerPreferences): string {
  if (prefs.dateFormat === "iso") return key;
  return dateFromKey(key).toLocaleDateString(prefs.dateFormat, { day: "numeric", month: "short", year: "numeric" });
}
