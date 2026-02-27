/**
 * 체크인 날짜 목록으로부터 현재 연속 달성 스트릭을 계산합니다.
 * @param dates "YYYY-MM-DD" 형식의 날짜 배열 (오름차순 정렬됨)
 * @returns 현재 스트릭 일수
 */
export function calculateStreak(dates: string[]): number {
  if (dates.length === 0) return 0;

  const sorted = [...dates].sort((a, b) => b.localeCompare(a)); // 최신순
  const today = toDateString(new Date());
  const yesterday = toDateString(subtractDays(new Date(), 1));

  // 오늘 또는 어제 체크인이 없으면 스트릭 0
  if (sorted[0] !== today && sorted[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const expected = toDateString(subtractDays(parseDate(sorted[0]), i));
    if (sorted[i] === expected) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

/**
 * 특정 기간의 달성률을 계산합니다.
 * @param dates 체크인 날짜 배열
 * @param startDate 시작일
 * @param endDate 종료일
 * @returns 0~100 사이의 달성률
 */
export function calculateCompletionRate(
  dates: string[],
  startDate: Date,
  endDate: Date
): number {
  const totalDays = Math.ceil(
    (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
  ) + 1;

  const datesInRange = dates.filter((d) => {
    return d >= toDateString(startDate) && d <= toDateString(endDate);
  });

  return totalDays > 0 ? Math.round((datesInRange.length / totalDays) * 100) : 0;
}

export function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTodayString(): string {
  return toDateString(new Date());
}

function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function subtractDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() - days);
  return result;
}

/**
 * 이번 달의 모든 날짜를 반환합니다.
 */
export function getMonthDates(year: number, month: number): string[] {
  const dates: string[] = [];
  const daysInMonth = new Date(year, month, 0).getDate();
  for (let d = 1; d <= daysInMonth; d++) {
    dates.push(`${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
  }
  return dates;
}
