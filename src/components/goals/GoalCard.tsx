"use client";

import Link from "next/link";
import { GoalWithStats } from "@/types";
import { FREQUENCY_LABELS } from "@/types";

interface GoalCardProps {
  goal: GoalWithStats;
  onCheckIn?: () => void;
}

export function GoalCard({ goal }: GoalCardProps) {
  return (
    <Link href={`/goals/${goal.id}`}>
      <div
        className="relative bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer"
        style={{ borderLeftColor: goal.color, borderLeftWidth: 4 }}
      >
        {/* 오늘 달성 배지 */}
        {goal.todayCheckedIn && (
          <div
            className="absolute top-3 right-3 text-xs font-bold px-2 py-0.5 rounded-full text-white"
            style={{ backgroundColor: goal.color }}
          >
            완료 ✓
          </div>
        )}

        <div className="flex items-start gap-3">
          {/* 아이콘 */}
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
            style={{ backgroundColor: `${goal.color}20` }}
          >
            {goal.icon}
          </div>

          {/* 정보 */}
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-gray-900 truncate">{goal.title}</h3>
            {goal.description && (
              <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                {goal.description}
              </p>
            )}
            <div className="flex items-center gap-3 mt-2">
              <span className="text-xs text-gray-400">
                {FREQUENCY_LABELS[goal.frequency]}
              </span>
              <span className="text-xs font-semibold" style={{ color: goal.color }}>
                🔥 {goal.streak}일 연속
              </span>
              <span className="text-xs text-gray-400">
                총 {goal.totalCheckIns}회
              </span>
            </div>
          </div>
        </div>

        {/* 진행 바 */}
        <div className="mt-3 bg-gray-100 rounded-full h-1.5">
          <div
            className="h-1.5 rounded-full transition-all"
            style={{
              width: `${Math.min(goal.completionRate, 100)}%`,
              backgroundColor: goal.color,
            }}
          />
        </div>
      </div>
    </Link>
  );
}
