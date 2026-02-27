import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { calculateStreak, getTodayString, getMonthDates } from "@/lib/streak";
import { FREQUENCY_LABELS } from "@/types";

export default async function GoalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const { id } = await params;
  const goal = await prisma.goal.findFirst({
    where: { id, userId: session.user.id, isActive: true },
    include: { checkIns: { orderBy: { date: "desc" } } },
  });

  if (!goal) notFound();

  const dates = goal.checkIns.map((c) => c.date);
  const streak = calculateStreak(dates);
  const today = getTodayString();
  const todayCheckedIn = dates.includes(today);

  // 이번 달 히트맵 데이터
  const now = new Date();
  const monthDates = getMonthDates(now.getFullYear(), now.getMonth() + 1);
  const dateSet = new Set(dates);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="p-2 rounded-xl hover:bg-gray-100">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <span className="text-xl">{goal.icon}</span>
            <h1 className="font-bold text-lg truncate max-w-[160px]">{goal.title}</h1>
          </div>
          <Link
            href={`/goals/${goal.id}/qr`}
            className="text-sm font-bold px-3 py-2 rounded-xl text-white"
            style={{ backgroundColor: goal.color }}
          >
            QR 보기
          </Link>
        </div>
      </header>

      <div className="max-w-md mx-auto px-4 py-5 space-y-4">
        {/* 오늘 상태 카드 */}
        <div
          className="rounded-2xl p-5 text-white"
          style={{ backgroundColor: goal.color }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-80">오늘 달성</p>
              <p className="text-3xl font-black mt-1">
                {todayCheckedIn ? "✅ 완료!" : "⏳ 미완료"}
              </p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-black">{streak}</p>
              <p className="text-xs opacity-80">🔥 연속</p>
            </div>
          </div>
          <div className="mt-3 flex gap-4 text-sm">
            <span className="opacity-80">
              {FREQUENCY_LABELS[goal.frequency as keyof typeof FREQUENCY_LABELS]}
            </span>
            <span className="opacity-80">총 {goal.checkIns.length}회 달성</span>
          </div>
        </div>

        {/* 이번 달 히트맵 */}
        <div className="bg-white rounded-2xl p-4">
          <h3 className="font-bold text-gray-900 mb-3">
            {now.getMonth() + 1}월 달성 현황
          </h3>
          <div className="grid grid-cols-7 gap-1.5">
            {["일", "월", "화", "수", "목", "금", "토"].map((d) => (
              <div key={d} className="text-center text-xs text-gray-400 font-medium">
                {d}
              </div>
            ))}
            {/* 첫 날의 요일 offset */}
            {Array.from({ length: new Date(now.getFullYear(), now.getMonth(), 1).getDay() }).map(
              (_, i) => (
                <div key={`empty-${i}`} />
              )
            )}
            {monthDates.map((date) => {
              const checked = dateSet.has(date);
              const dayNum = parseInt(date.split("-")[2]);
              const isPast = date <= today;
              return (
                <div
                  key={date}
                  className="aspect-square rounded-lg flex items-center justify-center text-xs font-medium"
                  style={{
                    backgroundColor: checked
                      ? goal.color
                      : isPast
                      ? "#f3f4f6"
                      : "transparent",
                    color: checked ? "white" : isPast ? "#9ca3af" : "#e5e7eb",
                    border: date === today ? `2px solid ${goal.color}` : "none",
                  }}
                >
                  {dayNum}
                </div>
              );
            })}
          </div>
        </div>

        {/* 최근 체크인 */}
        <div className="bg-white rounded-2xl p-4">
          <h3 className="font-bold text-gray-900 mb-3">최근 체크인</h3>
          {goal.checkIns.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">
              아직 체크인이 없어요. QR 스캔으로 시작하세요!
            </p>
          ) : (
            <div className="space-y-2">
              {goal.checkIns.slice(0, 10).map((c) => (
                <div key={c.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: goal.color }}
                  />
                  <span className="text-sm text-gray-700">{c.date}</span>
                  {c.note && (
                    <span className="text-xs text-gray-400 truncate">{c.note}</span>
                  )}
                </div>
              ))}
              {goal.checkIns.length > 10 && (
                <p className="text-xs text-gray-400 text-center pt-1">
                  외 {goal.checkIns.length - 10}개 더
                </p>
              )}
            </div>
          )}
        </div>

        {/* QR 코드 링크 */}
        <Link
          href={`/goals/${goal.id}/qr`}
          className="flex items-center justify-between bg-white rounded-2xl p-4 hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: `${goal.color}20` }}
            >
              <svg className="w-5 h-5" style={{ color: goal.color }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 3h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
            </div>
            <div>
              <p className="font-medium text-gray-900">QR 스티커 출력</p>
              <p className="text-xs text-gray-400">인쇄하거나 다운로드하세요</p>
            </div>
          </div>
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
