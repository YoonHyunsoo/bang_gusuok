import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTodayString, calculateStreak } from "@/lib/streak";

// POST /api/check/[qrToken] - QR 스캔 체크인
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ qrToken: string }> }
) {
  const { qrToken } = await params;

  const goal = await prisma.goal.findUnique({
    where: { qrToken },
    include: {
      checkIns: { orderBy: { date: "desc" }, take: 200 },
    },
  });

  if (!goal || !goal.isActive) {
    return NextResponse.json(
      { success: false, message: "목표를 찾을 수 없습니다." },
      { status: 404 }
    );
  }

  const today = getTodayString();
  const alreadyCheckedIn = goal.checkIns.some((c) => c.date === today);

  if (alreadyCheckedIn) {
    const streak = calculateStreak(goal.checkIns.map((c) => c.date));
    return NextResponse.json({
      success: true,
      alreadyCheckedIn: true,
      streak,
      goal: {
        id: goal.id,
        title: goal.title,
        icon: goal.icon,
        color: goal.color,
      },
      message: "오늘은 이미 달성했습니다! 내일도 화이팅!",
    });
  }

  // 새 체크인 생성
  await prisma.checkIn.create({
    data: {
      goalId: goal.id,
      date: today,
    },
  });

  const allDates = [today, ...goal.checkIns.map((c) => c.date)];
  const streak = calculateStreak(allDates);

  return NextResponse.json({
    success: true,
    alreadyCheckedIn: false,
    streak,
    goal: {
      id: goal.id,
      title: goal.title,
      icon: goal.icon,
      color: goal.color,
    },
    message:
      streak >= 7
        ? `🔥 ${streak}일 연속 달성! 대단해요!`
        : streak >= 3
        ? `✨ ${streak}일 연속 달성 중!`
        : "오늘도 목표 달성! 잘했어요! 🎉",
  });
}

// GET /api/check/[qrToken] - 목표 정보 조회 (스캔 전 미리보기)
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ qrToken: string }> }
) {
  const { qrToken } = await params;

  const goal = await prisma.goal.findUnique({
    where: { qrToken },
    select: {
      id: true,
      title: true,
      icon: true,
      color: true,
      isActive: true,
      _count: { select: { checkIns: true } },
    },
  });

  if (!goal || !goal.isActive) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(goal);
}
