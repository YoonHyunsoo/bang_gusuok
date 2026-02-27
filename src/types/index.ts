export type Frequency = "DAILY" | "WEEKLY" | "SPECIFIC_DAYS" | "ONE_TIME";

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description?: string | null;
  icon: string;
  color: string;
  frequency: Frequency;
  targetDays: number[];
  qrToken: string;
  isActive: boolean;
  checkIns: CheckIn[];
  createdAt: string;
  updatedAt: string;
}

export interface CheckIn {
  id: string;
  goalId: string;
  date: string; // "YYYY-MM-DD"
  note?: string | null;
  checkedAt: string;
}

export interface GoalWithStats extends Goal {
  streak: number;
  totalCheckIns: number;
  todayCheckedIn: boolean;
  completionRate: number; // 0~100
}

export interface CheckInResult {
  success: boolean;
  alreadyCheckedIn: boolean;
  streak: number;
  goal: {
    id: string;
    title: string;
    icon: string;
    color: string;
  };
  message: string;
}

export const DAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

export const FREQUENCY_LABELS: Record<Frequency, string> = {
  DAILY: "매일",
  WEEKLY: "주 1회",
  SPECIFIC_DAYS: "특정 요일",
  ONE_TIME: "단발성",
};

export const GOAL_ICONS = [
  "🎯", "💪", "📚", "🏃", "🧘", "💧", "🥗", "😴",
  "✍️", "🎨", "🎵", "🌱", "🧹", "💻", "🎮", "🤝",
  "🛁", "☕", "🚴", "🏊", "⭐", "🌙", "❤️", "🔥",
];

export const GOAL_COLORS = [
  "#6366f1", // indigo
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#ef4444", // red
  "#f97316", // orange
  "#eab308", // yellow
  "#22c55e", // green
  "#14b8a6", // teal
  "#06b6d4", // cyan
  "#3b82f6", // blue
];
