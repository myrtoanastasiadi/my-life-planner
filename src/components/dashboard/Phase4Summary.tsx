"use client";

import { ArrowRight, BookOpen, CalendarDays, CircleDollarSign, Target } from "lucide-react";
import { seedFinance, seedGoals, seedGrowth, seedStudy } from "@/components/workspace/Phase4Workspace";
import type { FinanceData, FocusTimerState, GrowthData, PlannerGoal, StudyData } from "@/lib/phase4-types";
import { useLocalStorageState } from "@/lib/use-local-storage";
import { localDateKey } from "@/lib/progress";

const today = localDateKey();
const startOfWeek = new Date(today + "T12:00:00");
startOfWeek.setDate(startOfWeek.getDate() - 6);
const weekStart = [startOfWeek.getFullYear(), String(startOfWeek.getMonth() + 1).padStart(2, "0"), String(startOfWeek.getDate()).padStart(2, "0")].join("-");
const currentMonth = today.slice(0, 7);
const money = (cents: number, currency: string) => new Intl.NumberFormat("en", { style: "currency", currency }).format(cents / 100);

export function Phase4Summary({ navigate }: { navigate: (section: string) => void }) {
  const [goals] = useLocalStorageState<PlannerGoal[]>("phase4-goals", seedGoals);
  const [study] = useLocalStorageState<StudyData>("phase4-study", seedStudy);
  const [timer] = useLocalStorageState<FocusTimerState>("phase4-focus-timer", { mode: "Focus", duration: 25, remaining: 1500, endsAt: null, running: false, startedAt: 0, log: [] });
  const [finance] = useLocalStorageState<FinanceData>("phase4-finance", seedFinance);
  const [growth] = useLocalStorageState<GrowthData>("phase4-growth", seedGrowth);
  const activeGoals = goals.filter((goal) => !goal.archived && goal.status !== "Completed");
  const upcoming = [
    ...study.exams.filter((exam) => exam.date >= today).map((exam) => ({ title: exam.title, date: exam.date, kind: "Exam" })),
    ...study.assignments.filter((assignment) => assignment.status !== "Completed" && assignment.dueDate >= today).map((assignment) => ({ title: assignment.title, date: assignment.dueDate, kind: "Assignment" })),
  ].sort((a, b) => a.date.localeCompare(b.date))[0];
  const studyMinutes = study.sessions.filter((session) => session.date >= weekStart && session.date <= today).reduce((sum, session) => sum + session.duration, 0)
    + timer.log.filter((session) => session.mode === "Focus" && session.endsAt >= new Date(weekStart + "T00:00:00").getTime()).reduce((sum, session) => sum + session.duration, 0);
  const monthTransactions = finance.transactions.filter((transaction) => transaction.date.startsWith(currentMonth));
  const income = monthTransactions.filter((transaction) => transaction.kind === "Income").reduce((sum, transaction) => sum + transaction.amountCents, 0);
  const expenses = monthTransactions.filter((transaction) => transaction.kind === "Expense").reduce((sum, transaction) => sum + transaction.amountCents, 0);
  const savings = finance.savings.reduce((sum, goal) => sum + goal.currentCents, 0);
  const savingsTarget = finance.savings.reduce((sum, goal) => sum + goal.targetCents, 0);
  const savingsPercent = savingsTarget ? Math.min(100, Math.round(savings / savingsTarget * 100)) : 0;
  const reading = growth.books.find((book) => book.status === "Reading");
  const bucketDone = growth.bucketList.filter((item) => item.status === "Completed").length;

  return <section aria-label="Your goals and personal progress" className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
    <SummaryCard icon={Target} label="GOALS IN MOTION" value={String(activeGoals.length)} detail={activeGoals.slice(0, 2).map((goal) => goal.title).join(" · ") || "Your next chapter starts here"} onClick={() => navigate("Goals")} />
    <SummaryCard icon={CalendarDays} label="STUDY & WORK" value={upcoming ? upcoming.kind + " · " + new Date(upcoming.date + "T12:00:00").toLocaleDateString("en", { month: "short", day: "numeric" }) : studyMinutes + " min this week"} detail={upcoming?.title || `${studyMinutes} minutes of focus this week`} onClick={() => navigate("Studies & Work")} />
    <SummaryCard icon={CircleDollarSign} label="THIS MONTH" value={money(income - expenses, finance.currency)} detail={`${money(income, finance.currency)} in · ${money(expenses, finance.currency)} out · savings ${savingsPercent}% (${money(savings, finance.currency)})`} onClick={() => navigate("Finance")} />
    <SummaryCard icon={BookOpen} label="PERSONAL GROWTH" value={reading ? `${reading.currentPage} / ${reading.totalPages} pages` : `${bucketDone} experiences completed`} detail={`${reading ? `Currently reading ${reading.title}` : "Reading list ready"} · bucket list ${bucketDone}/${growth.bucketList.length}`} onClick={() => navigate("Personal Growth")} />
  </section>;
}

function SummaryCard({ icon: Icon, label, value, detail, onClick }: { icon: typeof Target; label: string; value: string; detail: string; onClick: () => void }) {
  return <button onClick={onClick} className="group min-w-0 rounded-2xl border border-border bg-white p-4 text-left soft-shadow transition-colors hover:border-[#cbd4c6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#84947d]">
    <div className="flex items-center justify-between"><span className="grid size-8 place-items-center rounded-xl bg-[#eef1eb] text-[#788873]"><Icon size={15} /></span><ArrowRight size={14} className="text-[#aaa9a1] transition-transform group-hover:translate-x-0.5" /></div>
    <p className="mt-3 text-[9px] font-semibold tracking-[.12em] text-muted-foreground">{label}</p><p className="mt-1 truncate text-sm font-semibold text-[#393a35]">{value}</p><p className="mt-1 line-clamp-2 min-h-7 text-[9px] leading-relaxed text-muted-foreground">{detail}</p>
  </button>;
}
