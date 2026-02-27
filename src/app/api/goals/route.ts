import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { getTodayString, calculateStreak } from "@/lib/streak";

const CreateGoalSchema = z.object({
  title: z.string().min(1).max(50),
  description: z.string().max(200).optional(),
  icon: z.string().default("🎯"),
  color: z.string().default("#6366f1"),
  frequency: z.enum(["DAILY", "WEEKLY", "SPECIFIC_DAYS", "ONE_TIME"]).default("DAILY"),
  targetDays: z.array(z.number().min(0).max(6)).default([]),
});

// GET /api/goals - 내 목표 목록
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const goals = await prisma.goal.findMany({
    where: { userId: session.user.id, isActive: true },
    include: { checkIns: { orderBy: { date: "desc" }, take: 100 } },
    orderBy: { createdAt: "desc" },
  });

  const today = getTodayString();

  const goalsWithStats = goals.map((goal) => {
    const dates = goal.checkIns.map((c) => c.date);
    return {
      ...goal,
      streak: calculateStreak(dates),
      totalCheckIns: goal.checkIns.length,
      todayCheckedIn: dates.includes(today),
      completionRate:
        goal.checkIns.length > 0
          ? Math.min(100, Math.round((goal.checkIns.length / 30) * 100))
          : 0,
    };
  });

  return NextResponse.json(goalsWithStats);
}

// POST /api/goals - 목표 생성
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = CreateGoalSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.format() }, { status: 400 });
  }

  const goal = await prisma.goal.create({
    data: {
      userId: session.user.id,
      ...parsed.data,
    },
  });

  return NextResponse.json(goal, { status: 201 });
}
