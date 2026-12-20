"use client";

import { useEffect } from "react";
import { useLocalStorageState } from "@/lib/use-local-storage";
import type { HabitRecord, HealthData, JournalEntry, Workout } from "@/lib/lifestyle-types";
import { seedDeadlines, seedProjects, seedTasks, type Deadline, type PlannerTask, type Project } from "@/lib/planner-types";
import type { FinanceData, FocusTimerState, GrowthData, PlannerGoal, StudyData } from "@/lib/phase4-types";
import { defaultPreferences, type PlannerPreferences, type ProgressData } from "@/lib/progress";

const emptyHealth: HealthData = { goalWater: 2000, goalSleep: 8, goalSteps: 8000, days: {} };
const emptyStudy: StudyData = { courses: [], assignments: [], exams: [], sessions: [] };
const emptyFinance: FinanceData = { currency: "EUR", monthlyBudgetCents: 0, categoryBudgets: [], transactions: [], savings: [], subscriptions: [], expenseCategories: [], incomeCategories: [] };
const emptyGrowth: GrowthData = { annualReadingGoal: 12, books: [], bucketList: [], wishlist: [], notes: [] };
const emptyTimer: FocusTimerState = { mode: "Focus", duration: 25, remaining: 1500, endsAt: null, running: false, startedAt: 0, log: [] };

export function useProgressData() {
  const [tasks] = useLocalStorageState<PlannerTask[]>("phase2-tasks", seedTasks);
  const [deadlines] = useLocalStorageState<Deadline[]>("phase2-deadlines", seedDeadlines);
  const [projects] = useLocalStorageState<Project[]>("phase2-projects", seedProjects);
  const [habits] = useLocalStorageState<HabitRecord[]>("phase3-habits", []);
  const [health] = useLocalStorageState<HealthData>("phase3-health", emptyHealth);
  const [workouts] = useLocalStorageState<Workout[]>("phase3-workouts", []);
  const [journal] = useLocalStorageState<JournalEntry[]>("phase3-journal", []);
  const [goals] = useLocalStorageState<PlannerGoal[]>("phase4-goals", []);
  const [study] = useLocalStorageState<StudyData>("phase4-study", emptyStudy);
  const [timer] = useLocalStorageState<FocusTimerState>("phase4-focus-timer", emptyTimer);
  const [finance] = useLocalStorageState<FinanceData>("phase4-finance", emptyFinance);
  const [growth] = useLocalStorageState<GrowthData>("phase4-growth", emptyGrowth);
  const [preferences, setPreferences] = useLocalStorageState<PlannerPreferences>("phase5-preferences", defaultPreferences());
  useEffect(() => {
    const sync = (event: Event) => {
      const next = (event as CustomEvent<PlannerPreferences>).detail;
      if (next) setPreferences(next);
    };
    window.addEventListener("planner-preferences-change", sync);
    return () => window.removeEventListener("planner-preferences-change", sync);
  }, [setPreferences]);
  const data: ProgressData = { tasks, deadlines, projects, habits, health, workouts, journal, goals, study, timer, finance, growth };
  return { data, preferences, setPreferences };
}
