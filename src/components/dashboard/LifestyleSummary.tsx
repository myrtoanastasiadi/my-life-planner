"use client";

import { Activity, BookOpen, Droplets, Dumbbell, Heart, Moon, Sparkles } from "lucide-react";
import { useLocalStorageState } from "@/lib/use-local-storage";
import type { HabitRecord, HealthData, JournalEntry, Workout } from "@/lib/lifestyle-types";
import { initialHealth, seedHabits, seedJournal, seedWorkouts } from "@/components/lifestyle/LifestyleWorkspace";

const today = () => { const date = new Date(); return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-"); };
export function LifestyleSummary({ navigate }: { navigate: (section: string) => void }) {
  const [habits] = useLocalStorageState<HabitRecord[]>("phase3-habits", seedHabits);
  const [health] = useLocalStorageState<HealthData>("phase3-health", initialHealth);
  const [workouts] = useLocalStorageState<Workout[]>("phase3-workouts", seedWorkouts);
  const [journal] = useLocalStorageState<JournalEntry[]>("phase3-journal", seedJournal);
  const day = health.days[today()]; const water = day?.water.reduce((sum, amount) => sum + amount, 0) || 0;
  const completed = habits.filter((habit) => !habit.archived && habit.history[today()] === "done").length;
  const active = habits.filter((habit) => !habit.archived).length;
  const latest = [...journal].sort((a, b) => b.date.localeCompare(a.date))[0];
  const recentWorkout = [...workouts].filter((workout) => workout.completed).sort((a, b) => b.date.localeCompare(a.date))[0];
  const [bh, bm] = (day?.bedtime || "23:00").split(":").map(Number); const [wh, wm] = (day?.wakeTime || "07:00").split(":").map(Number); const sleep = (wh * 60 + wm - bh * 60 - bm + 1440) % 1440;
  const cards = [
    { section: "Habits", icon: Sparkles, title: "Habits", value: completed + " / " + active + " today", detail: completed === active ? "Lovely work showing up" : "Every small promise counts" },
    { section: "Health", icon: Droplets, title: "Water", value: (water / 1000).toFixed(1) + " / " + (health.goalWater / 1000).toFixed(1) + " L", detail: Math.min(100, Math.round(water / health.goalWater * 100)) + "% of your daily goal" },
    { section: "Health", icon: Moon, title: "Sleep", value: Math.floor(sleep / 60) + "h " + sleep % 60 + "m", detail: "Your last night’s rest" },
    { section: "Health", icon: Activity, title: "Steps", value: (day?.steps || 0).toLocaleString(), detail: "of " + health.goalSteps.toLocaleString() + " steps" },
    { section: "Health", icon: Heart, title: "Mood", value: day?.mood || "Not checked in", detail: day ? "Energy " + day.energy + " · stress " + day.stress : "A check-in is here when you need it" },
    { section: "Fitness", icon: Dumbbell, title: "Recent movement", value: recentWorkout?.name || "No workout yet", detail: recentWorkout ? recentWorkout.duration + " min · " + recentWorkout.date : "A walk counts too" },
    { section: "Journal", icon: BookOpen, title: "Latest note", value: latest?.title || "A clear page", detail: latest?.date || "Save a thought for later" },
  ];
  return <section className="mt-4"><div className="mb-2 flex items-center justify-between"><h2 className="text-[11px] font-semibold tracking-wide text-[#6e766a]">LIFE, IN BALANCE</h2><span className="text-[9px] text-muted-foreground">A gentle check-in</span></div><div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({ section, icon: Icon, title, value, detail }) => <button key={title} onClick={() => navigate(section)} className="rounded-2xl border border-border bg-white p-3 text-left soft-shadow transition-colors hover:border-[#cbd6c6] hover:bg-[#fcfcfa]"><span className="flex items-center gap-2 text-[9px] text-muted-foreground"><Icon size={13} className="text-[#82947b]" />{title}</span><span className="mt-2 block truncate text-[12px] font-semibold">{value}</span><span className="mt-0.5 block truncate text-[8px] text-muted-foreground">{detail}</span></button>)}</div></section>;
}
