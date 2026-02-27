import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function LandingPage() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");

  const steps = [
    { icon: "🎯", title: "목표 만들기", desc: "달성하고 싶은 습관을 입력하세요" },
    { icon: "🖨️", title: "QR 스티커 출력", desc: "목표별 QR코드를 인쇄해 붙이세요" },
    { icon: "📱", title: "스캔으로 체크인", desc: "카메라로 스캔하면 즉시 기록됩니다" },
    { icon: "📈", title: "성장 확인", desc: "스트릭과 히트맵으로 진행상황 파악" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-md mx-auto px-4 pt-20 pb-12 text-center">
        <div className="text-6xl mb-4">😊</div>
        <h1 className="text-4xl font-black text-gray-900 mb-3">
          방<span className="text-indigo-600">긋</span>
        </h1>
        <p className="text-lg text-gray-600 mb-2">QR 스티커로 시작하는 습관 만들기</p>
        <p className="text-sm text-gray-400 mb-8">스캔 한 번으로 오늘의 목표를 달성하세요</p>
        <Link
          href="/login"
          className="inline-block bg-indigo-600 text-white font-bold px-8 py-3 rounded-2xl text-lg shadow-lg hover:bg-indigo-700 transition-colors"
        >
          무료로 시작하기
        </Link>
      </div>

      <div className="max-w-md mx-auto px-4 pb-20">
        <h2 className="text-xl font-bold text-center text-gray-800 mb-6">이렇게 사용해요</h2>
        <div className="space-y-4">
          {steps.map((step, i) => (
            <div key={i} className="flex items-start gap-4 bg-white rounded-2xl p-4 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-xl flex-shrink-0">
                {step.icon}
              </div>
              <div>
                <p className="font-bold text-gray-900">
                  <span className="text-indigo-500 mr-1">{i + 1}.</span>
                  {step.title}
                </p>
                <p className="text-sm text-gray-500 mt-0.5">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-indigo-600 rounded-2xl p-5 text-white">
          <h3 className="font-bold text-lg mb-3">왜 QR 스티커인가요?</h3>
          <ul className="space-y-2 text-sm text-indigo-100">
            <li>✅ 앱 열지 않아도 스캔만으로 체크인</li>
            <li>✅ 물리적 스티커가 자연스러운 행동 유도</li>
            <li>✅ 목표를 잊지 않도록 공간과 연결</li>
            <li>✅ 스트릭으로 꾸준함을 시각화</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
