"use client";

import { useEffect, useRef } from "react";
import QRCode from "qrcode";

interface QRCodeDisplayProps {
  value: string;
  size?: number;
  color?: string;
  className?: string;
}

export function QRCodeDisplay({
  value,
  size = 200,
  color = "#000000",
  className = "",
}: QRCodeDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    QRCode.toCanvas(canvasRef.current, value, {
      width: size,
      margin: 2,
      color: {
        dark: color,
        light: "#ffffff",
      },
    });
  }, [value, size, color]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ width: size, height: size }}
    />
  );
}

interface QRStickerProps {
  goal: {
    title: string;
    icon: string;
    color: string;
    qrToken: string;
  };
  baseUrl: string;
  size?: number;
}

export function QRSticker({ goal, baseUrl, size = 200 }: QRStickerProps) {
  const checkInUrl = `${baseUrl}/check/${goal.qrToken}`;

  return (
    <div
      className="flex flex-col items-center gap-2 p-4 rounded-2xl border-2 bg-white"
      style={{ borderColor: goal.color, width: size + 48 }}
    >
      <div className="flex items-center gap-2">
        <span className="text-2xl">{goal.icon}</span>
        <span
          className="text-sm font-bold truncate max-w-[120px]"
          style={{ color: goal.color }}
        >
          {goal.title}
        </span>
      </div>
      <QRCodeDisplay value={checkInUrl} size={size} color={goal.color} />
      <p className="text-xs text-gray-400 text-center">스캔하면 달성 체크!</p>
    </div>
  );
}
