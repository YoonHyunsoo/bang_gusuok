import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { GoalCard } from "@/components/goals/GoalCard";
import { calculateStreak, getTodayString } from "@/lib/streak";
import { GoalWithStats } from "@/types";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const goals = await prisma.goal.findMany({
    where: { userId: session.user.id, isActive: true },
    include: { checkIns: { orderBy: { date: "desc" }, take: 100 } },
    orderBy: { createdAt: "asc" },
  });

  const today = getTodayString();

  const goalsWithStats: GoalWithStats[] = goals.map((goal) => {
    const dates = goal.checkIns.map((c) => c.date);
    const totalCheckIns = goal.checkIns.length;
    const daysSinceCreation = Math.max(
      1,
      Math.ceil(
        (Date.now() - new Date(goal.createdAt).getTime()) / (1000 * 60 * 60 * 24)
      )
    );

    return {
      ...goal,
      description: goal.description ?? undefined,
      targetDays: goal.targetDays,
      frequency: goal.frequency as GoalWithStats["frequency"],
      createdAt: goal.createdAt.toISOString(),
      updatedAt: goal.updatedAt.toISOString(),
      checkIns: goal.checkIns.map((c) => ({
        ...c,
        note: c.note ?? undefined,
        checkedAt: c.checkedAt.toISOString(),
      })),
      streak: calculateStreak(dates),
      totalCheckIns,
      todayCheckedIn: dates.includes(today),
      completionRate: Math.min(100, Math.round((totalCheckIns / daysSinceCreation) * 100)),
    };
  });

  const todayCount = goalsWithStats.filter((g) => g.todayCheckedIn).length;
  const maxStreak = goalsWithStats.reduce((max, g) => Math.max(max, g.streak), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">😊</span>
            <span className="font-black text-xl text-gray-900">방긋</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/scan"
              className="p-2 rounded-xl bg-indigo-100 text-indigo-600 hover:bg-indigo-200 transition-colors"
              title="QR 스캔"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 3h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
            </Link>
            <Link
              href="/goals/new"
              className="bg-indigo-600 text-white text-sm font-bold px-3 py-2 rounded-xl hover:bg-indigo-700 transition-colors"
            >
              + 목표
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-md mx-auto px-4 py-5">
        {/* 인사 + 오늘 현황 */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-5 text-white mb-5">
          <p className="text-indigo-200 text-sm">안녕하세요, {session.user.name?.split(" ")[0]}님 👋</p>
          <h2 className="text-xl font-bold mt-1">오늘 {todayCount}/{goals.length}개 달성</h2>
          <div className="flex items-center gap-4 mt-3">
            <div className="text-center">
              <p className="text-2xl font-black">{maxStreak}</p>
              <p className="text-xs text-indigo-200">최장 스트릭</p>
            </div>
            <div className="h-8 w-px bg-indigo-400" />
            <div className="text-center">
              <p className="text-2xl font-black">
                {goalsWithStats.reduce((s, g) => s + g.totalCheckIns, 0)}
              </p>
              <p className="text-xs text-indigo-200">총 체크인</p>
            </div>
            <div className="h-8 w-px bg-indigo-400" />
            <div className="text-center">
              <p className="text-2xl font-black">{goals.length}</p>
              <p className="text-xs text-indigo-200">진행 목표</p>
            </div>
          </div>
        </div>

        {/* 목표 목록 */}
        {goals.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">🎯</div>
            <p className="text-gray-600 font-medium mb-1">아직 목표가 없어요</p>
            <p className="text-gray-400 text-sm mb-6">첫 번째 목표를 만들어보세요!</p>
            <Link
              href="/goals/new"
              className="bg-indigo-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-indigo-700 transition-colors"
            >
              목표 만들기
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-gray-500">나의 목표 ({goals.length})</h3>
            {goalsWithStats.map((goal) => (
              <GoalCard key={goal.id} goal={goal} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
