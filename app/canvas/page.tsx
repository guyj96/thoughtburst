'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { useCanvasStore } from '@/store/canvasStore';
import CanvasStage from '@/components/canvas/CanvasStage';
import CanvasToolbar from '@/components/canvas/CanvasToolbar';
import AIPanel from '@/components/canvas/AIPanel';
import type { IdeaNode } from '@/types';

function makeDummyNodes(keyword: string): IdeaNode[] {
  return [
    {
      id: uuidv4(),
      type: 'idea',
      position: { x: 80, y: 160 },
      data: { label: `${keyword}의 핵심 가치는?`, category: 'question' },
    },
    {
      id: uuidv4(),
      type: 'idea',
      position: { x: 340, y: 80 },
      data: { label: `${keyword} - 타겟 사용자`, category: 'idea' },
    },
    {
      id: uuidv4(),
      type: 'idea',
      position: { x: 600, y: 180 },
      data: { label: `${keyword}의 첫 번째 액션`, category: 'action' },
    },
  ];
}

export default function CanvasPage() {
  const router       = useRouter();
  const keyword      = useCanvasStore((s) => s.keyword);
  const nodes        = useCanvasStore((s) => s.nodes);
  const addNodes     = useCanvasStore((s) => s.addNodes);
  const isAIPanelOpen = useCanvasStore((s) => s.isAIPanelOpen);

  // keyword 없이 직접 접근 시 EntryPage로 리다이렉트
  useEffect(() => {
    if (!keyword) router.replace('/');
  }, [keyword, router]);

  // 첫 진입 시 더미 노드 3개 초기화
  useEffect(() => {
    if (keyword && nodes.length === 0) {
      addNodes(makeDummyNodes(keyword));
    }
  }, [keyword]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!keyword) return null;

  return (
    <div className="w-screen h-screen relative bg-gray-50">
      <CanvasToolbar />
      <CanvasStage />
      {isAIPanelOpen && <AIPanel />}
    </div>
  );
}
