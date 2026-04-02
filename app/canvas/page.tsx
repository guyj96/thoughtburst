'use client';

import { useEffect, useRef } from 'react';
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
  const router        = useRouter();
  const keyword       = useCanvasStore((s) => s.keyword);
  const addNodes      = useCanvasStore((s) => s.addNodes);
  const isAIPanelOpen = useCanvasStore((s) => s.isAIPanelOpen);

  /*
   * React 18 Strict Mode 에서 useEffect는 mount → cleanup → remount 순서로
   * 두 번 실행된다. 이 과정에서 stale closure 문제가 겹치면 더미 노드가 두 배로
   * 생성될 수 있다. 두 가지 방어 레이어를 사용한다.
   *
   *  1. useRef 플래그(initialized): 같은 컴포넌트 인스턴스 수명 안에서 재실행 방지
   *  2. useCanvasStore.getState(): stale closure 대신 스토어를 직접 읽어
   *     "이미 노드가 있으면 건너뜀" 조건을 항상 최신 값으로 평가
   */
  const initialized = useRef(false);

  // keyword 없이 직접 접근 시 EntryPage로 리다이렉트
  useEffect(() => {
    if (!keyword) router.replace('/');
  }, [keyword, router]);

  // 첫 진입 시 더미 노드 3개 초기화
  useEffect(() => {
    if (!keyword || initialized.current) return;
    initialized.current = true;
    if (useCanvasStore.getState().nodes.length === 0) {
      addNodes(makeDummyNodes(keyword));
    }
  }, [keyword, addNodes]);

  if (!keyword) return null;

  return (
    <div className="w-screen h-screen relative bg-gray-50">
      <CanvasToolbar />
      <CanvasStage />
      {isAIPanelOpen && <AIPanel />}
    </div>
  );
}
