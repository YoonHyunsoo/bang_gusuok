"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { CheckInResult } from "@/types";

type Status = "loading" | "success" | "already" | "error";

export default function CheckInPage() {
  const { qrToken } = useParams<{ qrToken: string }>();
  const [status, setStatus] = useState<Status>("loading");
  const [result, setResult] = useState<CheckInResult | null>(null);

  useEffect(() => {
    const doCheckIn = async () => {
      try {
        const res = await fetch(`/api/check/${qrToken}`, { method: "POST" });
        const data: CheckInResult = await res.json();

        if (!res.ok) {
          setStatus("error");
          return;
        }

        setResult(data);
        setStatus(data.alreadyCheckedIn ? "already" : "success");
      } catch {
        setStatus("error");
      }
    };

    doCheckIn();
  }, [qrToken]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-5xl mb-4 animate-bounce">📱</div>
          <p className="text-gray-600 font-medium">체크인 중...</p>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="text-center max-w-sm">
          <div className="text-5xl mb-4">😢</div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">목표를 찾을 수 없어요</h1>
          <p className="text-gray-500 text-sm mb-6">
            QR코드가 만료되었거나 잘못된 링크입니다.
          </p>
          <Link
            href="/"
            className="bg-indigo-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-indigo-700 transition-colors"
          >
            홈으로 가기
          </Link>
        </div>
      </div>
    );
  }

  const goal = result?.goal;

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background: `linear-gradient(135deg, ${goal?.color}30, ${goal?.color}10)`,
      }}
    >
      <div className="text-center max-w-sm w-full">
        {/* 결과 이모지 + 애니메이션 */}
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 shadow-lg"
          style={{
            backgroundColor: status === "success" ? goal?.color : "#9ca3af",
            animation: status === "success" ? "ping 0.5s ease-out" : "none",
          }}
        >
          {status === "success" ? "✅" : "📅"}
        </div>

        {/* 목표 정보 */}
        <div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-white font-bold text-lg mb-4"
          style={{ backgroundColor: goal?.color }}
        >
          <span>{goal?.icon}</span>
          <span>{goal?.title}</span>
        </div>

        {/* 메시지 */}
        <h1 className="text-2xl font-black text-gray-900 mb-2">
          {status === "success" ? "달성 완료!" : "오늘은 이미 달성했어요!"}
        </h1>
        <p className="text-gray-600 mb-6">{result?.message}</p>

        {/* 스트릭 */}
        <div
          className="bg-white rounded-2xl p-4 mb-6 shadow-sm"
          style={{ border: `2px solid ${goal?.color}30` }}
        >
          <p className="text-3xl font-black mb-1" style={{ color: goal?.color }}>
            🔥 {result?.streak}일
          </p>
          <p className="text-sm text-gray-500">연속 달성 중</p>
        </div>

        {/* 마일스톤 메시지 */}
        {status === "success" && result && result.streak > 0 && (
          <div className="mb-6">
            {result.streak === 7 && (
              <p className="text-indigo-600 font-bold">🏆 1주일 달성! 놀라워요!</p>
            )}
            {result.streak === 30 && (
              <p className="text-indigo-600 font-bold">🥇 한 달 달성! 당신은 챔피언!</p>
            )}
            {result.streak === 100 && (
              <p className="text-indigo-600 font-bold">💎 100일 달성! 전설이에요!</p>
            )}
          </div>
        )}

        {/* 링크 */}
        <Link
          href="/dashboard"
          className="block w-full py-3 rounded-xl font-bold text-white transition-opacity"
          style={{ backgroundColor: goal?.color }}
        >
          대시보드 보기
        </Link>
        <Link
          href="/"
          className="block mt-3 text-sm text-gray-400 hover:text-gray-600 transition-colors"
        >
          방긋 앱 알아보기
        </Link>
      </div>
    </div>
  );
}
