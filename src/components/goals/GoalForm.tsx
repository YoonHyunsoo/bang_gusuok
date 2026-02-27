"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Frequency, GOAL_ICONS, GOAL_COLORS, FREQUENCY_LABELS, DAY_LABELS } from "@/types";

interface GoalFormData {
  title: string;
  description: string;
  icon: string;
  color: string;
  frequency: Frequency;
  targetDays: number[];
}

interface GoalFormProps {
  initialData?: Partial<GoalFormData>;
  goalId?: string; // 수정 시
  onSuccess?: () => void;
}

export function GoalForm({ initialData, goalId, onSuccess }: GoalFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<GoalFormData>({
    title: initialData?.title ?? "",
    description: initialData?.description ?? "",
    icon: initialData?.icon ?? "🎯",
    color: initialData?.color ?? "#6366f1",
    frequency: initialData?.frequency ?? "DAILY",
    targetDays: initialData?.targetDays ?? [],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = goalId ? `/api/goals/${goalId}` : "/api/goals";
      const method = goalId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error("저장 실패");

      const data = await res.json();
      if (onSuccess) {
        onSuccess();
      } else {
        router.push(`/goals/${data.id}`);
      }
    } catch (err) {
      console.error(err);
      alert("저장에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  const toggleTargetDay = (day: number) => {
    setForm((prev) => ({
      ...prev,
      targetDays: prev.targetDays.includes(day)
        ? prev.targetDays.filter((d) => d !== day)
        : [...prev.targetDays, day],
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 제목 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          목표 이름 <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={form.title}
          onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          placeholder="예: 매일 물 2L 마시기"
          maxLength={50}
          required
          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* 설명 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          설명 (선택)
        </label>
        <textarea
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          placeholder="목표에 대한 짧은 설명"
          maxLength={200}
          rows={2}
          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
        />
      </div>

      {/* 아이콘 선택 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">아이콘</label>
        <div className="grid grid-cols-8 gap-2">
          {GOAL_ICONS.map((icon) => (
            <button
              key={icon}
              type="button"
              onClick={() => setForm((p) => ({ ...p, icon }))}
              className={`p-2 rounded-xl text-xl transition-all ${
                form.icon === icon
                  ? "ring-2 scale-110"
                  : "hover:bg-gray-100"
              }`}
              style={form.icon === icon ? { outline: `2px solid ${form.color}` } : {}}
            >
              {icon}
            </button>
          ))}
        </div>
      </div>

      {/* 색상 선택 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">색상</label>
        <div className="flex gap-3 flex-wrap">
          {GOAL_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setForm((p) => ({ ...p, color }))}
              className={`w-8 h-8 rounded-full transition-transform ${
                form.color === color ? "scale-125 ring-2 ring-offset-2" : "hover:scale-110"
              }`}
              style={{
                backgroundColor: color,
              }}
            />
          ))}
        </div>
      </div>

      {/* 반복 주기 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">반복 주기</label>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(FREQUENCY_LABELS) as Frequency[]).map((freq) => (
            <button
              key={freq}
              type="button"
              onClick={() => setForm((p) => ({ ...p, frequency: freq }))}
              className={`py-2 px-4 rounded-xl text-sm font-medium transition-all ${
                form.frequency === freq
                  ? "text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
              style={
                form.frequency === freq ? { backgroundColor: form.color } : {}
              }
            >
              {FREQUENCY_LABELS[freq]}
            </button>
          ))}
        </div>
      </div>

      {/* 특정 요일 선택 */}
      {form.frequency === "SPECIFIC_DAYS" && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">요일 선택</label>
          <div className="flex gap-2">
            {DAY_LABELS.map((label, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => toggleTargetDay(idx)}
                className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
                  form.targetDays.includes(idx)
                    ? "text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
                style={
                  form.targetDays.includes(idx)
                    ? { backgroundColor: form.color }
                    : {}
                }
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 미리보기 */}
      <div className="p-4 rounded-xl bg-gray-50 flex items-center gap-3">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
          style={{ backgroundColor: `${form.color}20` }}
        >
          {form.icon}
        </div>
        <div>
          <p className="font-bold text-gray-900">{form.title || "목표 이름"}</p>
          <p className="text-xs text-gray-500">{FREQUENCY_LABELS[form.frequency]}</p>
        </div>
      </div>

      {/* 제출 */}
      <button
        type="submit"
        disabled={loading || !form.title}
        className="w-full py-3 rounded-xl font-bold text-white transition-opacity disabled:opacity-50"
        style={{ backgroundColor: form.color }}
      >
        {loading ? "저장 중..." : goalId ? "수정하기" : "목표 만들기"}
      </button>
    </form>
  );
}
