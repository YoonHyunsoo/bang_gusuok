"use client";

import { QRCodeDisplay } from "./QRCodeDisplay";
import { useState } from "react";

interface QRStickerPrintProps {
  goal: {
    id: string;
    title: string;
    icon: string;
    color: string;
    qrToken: string;
  };
  baseUrl: string;
}

const SIZES = [
  { label: "소 (3cm)", value: 160 },
  { label: "중 (5cm)", value: 240 },
  { label: "대 (8cm)", value: 320 },
];

export function QRStickerPrint({ goal, baseUrl }: QRStickerPrintProps) {
  const [size, setSize] = useState(240);
  const checkInUrl = `${baseUrl}/check/${goal.qrToken}`;

  const handleDownload = async () => {
    const canvas = document.querySelector("canvas") as HTMLCanvasElement;
    if (!canvas) return;

    // 스티커 캔버스 생성
    const stickerCanvas = document.createElement("canvas");
    const padding = 32;
    const headerHeight = 56;
    const footerHeight = 32;
    stickerCanvas.width = size + padding * 2;
    stickerCanvas.height = size + padding * 2 + headerHeight + footerHeight;

    const ctx = stickerCanvas.getContext("2d")!;

    // 배경 (흰색 + 둥근 테두리)
    ctx.fillStyle = "#ffffff";
    ctx.roundRect(0, 0, stickerCanvas.width, stickerCanvas.height, 24);
    ctx.fill();

    // 테두리
    ctx.strokeStyle = goal.color;
    ctx.lineWidth = 4;
    ctx.roundRect(2, 2, stickerCanvas.width - 4, stickerCanvas.height - 4, 22);
    ctx.stroke();

    // 헤더 텍스트
    ctx.fillStyle = goal.color;
    ctx.font = `bold 22px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(
      `${goal.icon} ${goal.title}`,
      stickerCanvas.width / 2,
      padding + 28
    );

    // QR 코드 그리기
    ctx.drawImage(canvas, padding, padding + headerHeight, size, size);

    // 하단 안내 텍스트
    ctx.fillStyle = "#9ca3af";
    ctx.font = "13px sans-serif";
    ctx.fillText(
      "스캔하면 달성 체크!",
      stickerCanvas.width / 2,
      padding + headerHeight + size + 22
    );

    // 다운로드
    const link = document.createElement("a");
    link.download = `방긋-${goal.title}-QR.png`;
    link.href = stickerCanvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="space-y-5">
      {/* 안내 */}
      <div className="bg-indigo-50 rounded-2xl p-4">
        <p className="text-sm text-indigo-700 font-medium mb-1">사용 방법</p>
        <ol className="text-sm text-indigo-600 space-y-1 list-decimal list-inside">
          <li>아래 QR코드를 다운로드하거나 인쇄하세요</li>
          <li>목표와 관련된 장소에 스티커로 붙이세요</li>
          <li>매일 해당 장소에서 QR을 스캔해 체크인!</li>
        </ol>
      </div>

      {/* 크기 선택 */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">출력 크기</p>
        <div className="flex gap-2">
          {SIZES.map((s) => (
            <button
              key={s.value}
              onClick={() => setSize(s.value)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                size === s.value ? "text-white" : "bg-gray-100 text-gray-600"
              }`}
              style={size === s.value ? { backgroundColor: goal.color } : {}}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* QR 스티커 미리보기 */}
      <div className="flex justify-center">
        <div
          className="flex flex-col items-center gap-3 p-6 rounded-3xl border-4 bg-white shadow-lg"
          style={{ borderColor: goal.color }}
        >
          <p className="text-xl font-bold" style={{ color: goal.color }}>
            {goal.icon} {goal.title}
          </p>
          <QRCodeDisplay value={checkInUrl} size={size} color={goal.color} />
          <p className="text-sm text-gray-400">스캔하면 달성 체크!</p>
        </div>
      </div>

      {/* URL 표시 */}
      <div className="bg-gray-100 rounded-xl p-3">
        <p className="text-xs text-gray-500 mb-1">체크인 URL</p>
        <p className="text-xs text-gray-700 font-mono break-all">{checkInUrl}</p>
      </div>

      {/* 액션 버튼 */}
      <div className="flex gap-3">
        <button
          onClick={handleDownload}
          className="flex-1 py-3 rounded-xl font-bold text-white transition-opacity"
          style={{ backgroundColor: goal.color }}
        >
          📥 다운로드
        </button>
        <button
          onClick={() => window.print()}
          className="flex-1 py-3 rounded-xl font-bold border-2 transition-colors hover:bg-gray-50"
          style={{ borderColor: goal.color, color: goal.color }}
        >
          🖨️ 인쇄
        </button>
      </div>
    </div>
  );
}
