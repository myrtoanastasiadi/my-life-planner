export type PlannerCategory = "University" | "Work" | "Personal" | "Health" | "Appointments" | "Other";
export type Priority = "Low" | "Medium" | "High" | "Urgent";
export type TaskStatus = "To Do" | "In Progress" | "Completed";
export type ProjectStatus = "Planning" | "Active" | "On Hold" | "Completed";
export type CalendarView = "Year" | "Month" | "Week" | "Day";

export interface CalendarEvent {
  id: string; title: string; description: string; date: string; startTime: string; endTime: string;
  category: PlannerCategory; location: string; allDay: boolean;
}
export interface Subtask { id: string; title: string; completed: boolean }
export interface PlannerTask {
  id: string; title: string; description: string; dueDate: string; priority: Priority; status: TaskStatus;
  category: PlannerCategory; projectId: string; subtasks: Subtask[]; createdAt: string;
}
export interface Deadline {
  id: string; title: string; description: string; dueDate: string; dueTime: string; category: PlannerCategory;
  priority: Priority; completed: boolean; projectId: string; taskId: string; subtasks: Subtask[]; notes: string;
}
export interface Project {
  id: string; name: string; description: string; startDate: string; targetDate: string; status: ProjectStatus;
  priority: Priority; color: string; archived: boolean;
}

export const categories: PlannerCategory[] = ["University", "Work", "Personal", "Health", "Appointments", "Other"];
export const priorities: Priority[] = ["Low", "Medium", "High", "Urgent"];
export const projectColors = ["#a8b5a0", "#d8b5b0", "#c7bde0", "#a9c2c7", "#e4c990", "#d7b6d2"];
export const taskStatuses: TaskStatus[] = ["To Do", "In Progress", "Completed"];

export const seedEvents: CalendarEvent[] = [
  { id: "ev1", title: "Project studio", description: "Concept review with the team", date: "2026-12-21", startTime: "10:00", endTime: "11:30", category: "Work", location: "Studio", allDay: false },
  { id: "ev2", title: "Lunch with Maya", description: "Catch up over lunch", date: "2026-12-21", startTime: "13:00", endTime: "14:00", category: "Personal", location: "Little Fern", allDay: false },
  { id: "ev3", title: "Research methods seminar", description: "Bring reading notes", date: "2026-12-22", startTime: "09:30", endTime: "11:00", category: "University", location: "Room 204", allDay: false },
  { id: "ev4", title: "Pilates", description: "", date: "2026-12-23", startTime: "17:30", endTime: "18:30", category: "Health", location: "", allDay: false },
  { id: "ev5", title: "Dentist appointment", description: "Routine checkup", date: "2026-12-28", startTime: "", endTime: "", category: "Appointments", location: "Elm Street Clinic", allDay: true },
];
export const seedProjects: Project[] = [
  { id: "p1", name: "Portfolio refresh", description: "Bring selected work together into a thoughtful portfolio.", startDate: "2026-11-20", targetDate: "2027-01-15", status: "Active", priority: "High", color: "#d8b5b0", archived: false },
  { id: "p2", name: "Spring semester", description: "Stay on top of coursework and make space for deeper study.", startDate: "2026-12-01", targetDate: "2027-05-30", status: "Planning", priority: "Medium", color: "#c7bde0", archived: false },
  { id: "p3", name: "A gentler routine", description: "Build a few sustainable habits around rest and movement.", startDate: "2026-10-01", targetDate: "2027-02-01", status: "Active", priority: "Low", color: "#a8b5a0", archived: false },
];
export const seedTasks: PlannerTask[] = [
  { id: "t1", title: "Select portfolio case studies", description: "Choose three projects and gather final assets.", dueDate: "2026-12-22", priority: "High", status: "In Progress", category: "Work", projectId: "p1", subtasks: [{ id: "s1", title: "Gather project screenshots", completed: true }, { id: "s2", title: "Write short summaries", completed: false }], createdAt: "2026-12-15T10:00:00.000Z" },
  { id: "t2", title: "Read seminar paper", description: "Make a few notes for discussion.", dueDate: "2026-12-23", priority: "Medium", status: "To Do", category: "University", projectId: "p2", subtasks: [], createdAt: "2026-12-16T10:00:00.000Z" },
  { id: "t3", title: "Book a restorative walk", description: "", dueDate: "2026-12-21", priority: "Low", status: "Completed", category: "Health", projectId: "p3", subtasks: [], createdAt: "2026-12-14T10:00:00.000Z" },
  { id: "t4", title: "Send invoice follow-up", description: "", dueDate: "2026-12-18", priority: "Urgent", status: "To Do", category: "Work", projectId: "", subtasks: [], createdAt: "2026-12-17T10:00:00.000Z" },
];
export const seedDeadlines: Deadline[] = [
  { id: "d1", title: "Portfolio first draft", description: "Share a reviewable first draft with two peers.", dueDate: "2026-12-24", dueTime: "17:00", category: "Work", priority: "High", completed: false, projectId: "p1", taskId: "t1", subtasks: [{ id: "ds1", title: "Choose case studies", completed: true }], notes: "Keep the first pass focused and simple." },
  { id: "d2", title: "Seminar reading response", description: "", dueDate: "2026-12-19", dueTime: "12:00", category: "University", priority: "Medium", completed: false, projectId: "p2", taskId: "t2", subtasks: [], notes: "" },
  { id: "d3", title: "Submit November expenses", description: "", dueDate: "2026-12-15", dueTime: "", category: "Work", priority: "Low", completed: true, projectId: "", taskId: "", subtasks: [], notes: "Submitted through the portal." },
];
