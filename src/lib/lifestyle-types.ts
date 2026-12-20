export type HabitFrequency = "Daily" | "Specific Days" | "Weekly" | "Custom";
export type HabitMark = "done" | "skipped" | "rest";
export interface HabitRecord {
  id: string; name: string; description: string; icon: string; color: string; frequency: HabitFrequency;
  weekdays: number[]; startDate: string; targetMinutes: number | null; category: string;
  routine: "Morning" | "Evening" | "Anytime"; archived: boolean; history: Record<string, HabitMark>;
}
export interface HealthDay {
  water: number[]; bedtime: string; wakeTime: string; steps: number; mood: string; energy: number; stress: number; notes: string;
}
export interface HealthData { goalWater: number; goalSleep: number; goalSteps: number; days: Record<string, HealthDay> }
export interface ExerciseSet { id: string; exercise: string; sets: number; reps: number; weight: number; minutes: number; distance: number }
export interface Workout {
  id: string; name: string; date: string; duration: number; exercises: ExerciseSet[]; notes: string; completed: boolean;
}
export interface WorkoutPlan { id: string; name: string; description: string; exercises: ExerciseSet[]; }
export interface JournalEntry {
  id: string; title: string; body: string; date: string; mood: string; tags: string[]; pinned: boolean; quick: boolean;
}
