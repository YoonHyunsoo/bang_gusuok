"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export default function ScanPage() {
  const videoRef = useRef<HTMLDivElement>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startScan = async () => {
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const qrScanner = new Html5Qrcode("qr-reader");
      setScanning(true);
      setError(null);

      await qrScanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          // URL이면 이동
          if (decodedText.includes("/check/")) {
            qrScanner.stop().then(() => {
              window.location.href = decodedText;
            });
          }
        },
        () => {} // 스캔 실패 무시
      );
    } catch {
      setError("카메라 접근이 거부되었습니다. 설정에서 카메라 권한을 허용해주세요.");
      setScanning(false);
    }
  };

  useEffect(() => {
    return () => {
      // cleanup: 카메라 종료
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      {/* 헤더 */}
      <header className="flex items-center gap-3 p-4">
        <Link href="/dashboard" className="p-2 rounded-xl bg-gray-800 text-white">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-white font-bold text-lg">QR 스캔</h1>
      </header>

      {/* 스캐너 영역 */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 gap-6">
        <div className="relative">
          <div
            id="qr-reader"
            className="w-72 h-72 rounded-2xl overflow-hidden bg-gray-800"
          />
          {!scanning && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-800 rounded-2xl">
              <div className="text-center">
                <p className="text-6xl mb-3">📷</p>
                <p className="text-gray-400 text-sm">카메라를 시작하세요</p>
              </div>
            </div>
          )}
          {/* 스캔 가이드 오버레이 */}
          {scanning && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-48 h-48 border-2 border-indigo-400 rounded-xl">
                <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-indigo-400 rounded-tl" />
                <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-indigo-400 rounded-tr" />
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-indigo-400 rounded-bl" />
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-indigo-400 rounded-br" />
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-900/50 rounded-xl px-4 py-3 max-w-xs text-center">
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        )}

        <p className="text-gray-400 text-sm text-center max-w-xs">
          {scanning
            ? "QR 스티커에 카메라를 맞춰주세요"
            : "방긋 QR 스티커를 스캔하면 자동으로 체크인됩니다"}
        </p>

        {!scanning && (
          <button
            onClick={startScan}
            className="bg-indigo-600 text-white font-bold px-8 py-3 rounded-2xl text-lg hover:bg-indigo-700 transition-colors"
          >
            카메라 시작
          </button>
        )}

        <p className="text-gray-600 text-xs text-center">
          외부 카메라 앱으로도 스캔할 수 있습니다
        </p>
      </div>

      <div ref={videoRef} />
    </div>
  );
}
