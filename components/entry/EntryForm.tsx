'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCanvasStore, type BrainstormStyle } from '@/store/canvasStore';

const STYLES: { value: BrainstormStyle; emoji: string; label: string; desc: string; activeClass: string }[] = [
  {
    value: 'creative',
    emoji: '🎨',
    label: '창의적',
    desc: '발산적 사고',
    activeClass: 'bg-violet-500 text-white border-violet-500',
  },
  {
    value: 'practical',
    emoji: '🔧',
    label: '실용적',
    desc: '실행 가능한',
    activeClass: 'bg-blue-500 text-white border-blue-500',
  },
  {
    value: 'wild',
    emoji: '⚡',
    label: '미침',
    desc: '경계 없는',
    activeClass: 'bg-orange-500 text-white border-orange-500',
  },
];

export default function EntryForm() {
  const router = useRouter();
  const setProject = useCanvasStore((s) => s.setProject);

  const [keyword, setKeyword] = useState('');
  const [style, setStyle] = useState<BrainstormStyle>('creative');

  const canSubmit = keyword.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setProject(keyword.trim(), style);
    router.push('/canvas');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-lg bg-white rounded-3xl shadow-2xl shadow-violet-100 border border-gray-100 p-8 flex flex-col gap-7"
    >
      {/* 헤더 */}
      <div className="flex flex-col gap-1">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 bg-violet-50 border border-violet-100 rounded-full px-3 py-1 w-fit">
          ✦ AI Powered
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
          무엇에 대해<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-500">
            브레인스토밍
          </span>
          할까요?
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          키워드를 입력하면 AI가 아이디어를 펼쳐드립니다.
        </p>
      </div>

      {/* 키워드 입력 */}
      <div className="flex flex-col gap-2">
        <label htmlFor="keyword" className="text-sm font-semibold text-gray-700">
          키워드
        </label>
        <input
          id="keyword"
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="예: 2030을 위한 헬스케어 앱"
          autoFocus
          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400
            focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent focus:bg-white
            transition-all duration-150"
        />
      </div>

      {/* 스타일 선택 */}
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-gray-700">아이디어 스타일</span>
        <div className="grid grid-cols-3 gap-2">
          {STYLES.map((s) => {
            const isActive = style === s.value;
            return (
              <button
                key={s.value}
                type="button"
                onClick={() => setStyle(s.value)}
                className={`flex flex-col items-center gap-1 rounded-xl border-2 py-3 px-2 text-center transition-all duration-150
                  ${isActive ? s.activeClass : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50'}`}
              >
                <span className="text-xl leading-none">{s.emoji}</span>
                <span className="text-xs font-bold">{s.label}</span>
                <span className={`text-[10px] ${isActive ? 'opacity-80' : 'text-gray-400'}`}>
                  {s.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 시작 버튼 */}
      <button
        type="submit"
        disabled={!canSubmit}
        className="w-full flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white
          bg-gradient-to-r from-violet-600 to-indigo-500
          hover:from-violet-700 hover:to-indigo-600
          disabled:opacity-40 disabled:cursor-not-allowed
          shadow-lg shadow-violet-200
          transition-all duration-150 active:scale-[0.98]"
      >
        캔버스 시작하기
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
        </svg>
      </button>
    </form>
  );
}
