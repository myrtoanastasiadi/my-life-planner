import type { Priority, Subtask, TaskStatus } from "@/lib/planner-types";

export type GoalPeriod = "Yearly" | "Quarterly" | "Monthly" | "Weekly";
export type GoalStatus = "Not Started" | "In Progress" | "Completed" | "On Hold";
export interface GoalMilestone { id: string; title: string; completed: boolean }
export interface PlannerGoal {
  id: string; title: string; description: string; category: string; period: GoalPeriod; startDate: string;
  targetDate: string; priority: Priority; status: GoalStatus; progress: number; milestones: GoalMilestone[];
  notes: string; projectId: string; taskIds: string[]; archived: boolean;
}
export interface Course { id: string; name: string; instructor: string; period: string; description: string; color: string; notes: string }
export interface Assignment { id: string; courseId: string; title: string; description: string; dueDate: string; priority: Priority; status: TaskStatus; subtasks: Subtask[]; links: string[] }
export interface Exam { id: string; courseId: string; title: string; date: string; time: string; location: string; preparation: "Not started" | "Preparing" | "Ready"; notes: string }
export interface StudySession { id: string; courseId: string; date: string; duration: number; topic: string; notes: string; focus: number }
export interface FocusSession { id: string; mode: "Focus" | "Short break" | "Long break"; duration: number; startedAt: number; endsAt: number; completed: boolean }
export interface FocusTimerState { mode: FocusSession["mode"]; duration: number; remaining: number; endsAt: number | null; running: boolean; startedAt: number; log: FocusSession[] }
export interface StudyData { courses: Course[]; assignments: Assignment[]; exams: Exam[]; sessions: StudySession[] }

export type TransactionKind = "Income" | "Expense";
export type FinanceCategory = string;
export interface Transaction { id: string; kind: TransactionKind; amountCents: number; date: string; category: FinanceCategory; description: string; paymentMethod: string; notes: string }
export interface CategoryBudget { category: string; amountCents: number }
export interface SavingsContribution { id: string; amountCents: number; date: string; note: string }
export interface SavingsGoal { id: string; name: string; targetCents: number; currentCents: number; targetDate: string; contributions: SavingsContribution[] }
export interface Subscription { id: string; name: string; amountCents: number; frequency: "Weekly" | "Monthly" | "Yearly"; nextDate: string; category: string; active: boolean }
export interface FinanceData { currency: string; monthlyBudgetCents: number; categoryBudgets: CategoryBudget[]; transactions: Transaction[]; savings: SavingsGoal[]; subscriptions: Subscription[]; expenseCategories: string[]; incomeCategories: string[] }

export type BookStatus = "Want to Read" | "Reading" | "Completed" | "Paused";
export interface ReadingBook { id: string; title: string; author: string; coverUrl: string; status: BookStatus; startDate: string; completedDate: string; totalPages: number; currentPage: number; rating: number; notes: string }
export interface BucketItem { id: string; title: string; description: string; category: string; priority: Priority; targetDate: string; status: "Planned" | "In Progress" | "Completed"; completedDate: string; notes: string }
export interface WishlistItem { id: string; name: string; description: string; category: string; estimatedPriceCents: number; priority: Priority; link: string; purchased: boolean; createdDate: string }
export interface PersonalNote { id: string; title: string; body: string; date: string; pinned: boolean }
export interface GrowthData { books: ReadingBook[]; annualReadingGoal: number; bucketList: BucketItem[]; wishlist: WishlistItem[]; notes: PersonalNote[] }
