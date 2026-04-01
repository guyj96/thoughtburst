'use client';

import { useState } from 'react';
import { useCanvas } from '@/hooks/useCanvas';
import { useCanvasStore } from '@/store/canvasStore';
import type { IdeaCategory } from '@/types';

const CATEGORIES: { value: IdeaCategory; label: string }[] = [
  { value: 'idea',     label: '💡 아이디어' },
  { value: 'question', label: '❓ 질문' },
  { value: 'action',   label: '✅ 액션' },
  { value: 'note',     label: '📝 메모' },
];

export default function CanvasToolbar() {
  const { createNode } = useCanvas();
  const { keyword, toggleAIPanel, isAIPanelOpen } = useCanvasStore((s) => ({
    keyword: s.keyword,
    toggleAIPanel: s.toggleAIPanel,
    isAIPanelOpen: s.isAIPanelOpen,
  }));

  const [label, setLabel] = useState('');
  const [category, setCategory] = useState<IdeaCategory>('idea');

  const handleAdd = () => {
    if (!label.trim()) return;
    createNode(label.trim(), category);
    setLabel('');
  };

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-white rounded-xl shadow-md px-4 py-2">
      <span className="text-sm font-semibold text-gray-700 mr-2 whitespace-nowrap">
        {keyword}
      </span>

      <select
        value={category}
        onChange={(e) => setCategory(e.target.value as IdeaCategory)}
        className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
      >
        {CATEGORIES.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </select>

      <input
        type="text"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
        placeholder="노드 텍스트 입력..."
        className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 w-52 focus:outline-none focus:ring-2 focus:ring-brand-500"
      />

      <button
        onClick={handleAdd}
        disabled={!label.trim()}
        className="text-sm bg-brand-500 text-white rounded-lg px-3 py-1.5 font-medium hover:bg-brand-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        추가
      </button>

      <div className="w-px h-5 bg-gray-200 mx-1" />

      <button
        onClick={toggleAIPanel}
        className={`text-sm rounded-lg px-3 py-1.5 font-medium transition-colors ${
          isAIPanelOpen
            ? 'bg-brand-500 text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        }`}
      >
        ✨ AI 제안
      </button>
    </div>
  );
}
