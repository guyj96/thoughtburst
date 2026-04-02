'use client';

/**
 * CanvasStage — React Flow와 Zustand 스토어 연결
 *
 * 연결 구조:
 *   useCanvasStore  ──nodes/edges──▶  <ReactFlow nodes={nodes} edges={edges} />
 *                  ◀─onChange──  onNodesChange / onEdgesChange
 */

import { useMemo, useCallback } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  BackgroundVariant,
  type NodeMouseHandler,
} from '@xyflow/react';
import { useCanvasStore } from '@/store/canvasStore';
import IdeaNode from '@/components/canvas/IdeaNode';

// ── 커스텀 노드 타입 등록 ──────────────────────────────────────────
// ReactFlow 외부에서 고정 객체로 정의해야 불필요한 리렌더가 없다.
const NODE_TYPES = { idea: IdeaNode };

export default function CanvasStage() {
  // 스토어에서 필요한 상태·액션만 구독
  const nodes         = useCanvasStore((s) => s.nodes);
  const edges         = useCanvasStore((s) => s.edges);
  const onNodesChange = useCanvasStore((s) => s.onNodesChange);
  const onEdgesChange = useCanvasStore((s) => s.onEdgesChange);
  const selectNode    = useCanvasStore((s) => s.selectNode);

  // 캔버스 빈 영역 클릭 → 선택 해제
  const handlePaneClick = useCallback(() => selectNode(null), [selectNode]);

  // 노드 클릭 → 해당 노드 선택
  const handleNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => selectNode(node.id),
    [selectNode],
  );

  // edge 기본 스타일 — 배경 도트(#d1d5db)와 확실히 구분되는 보라색
  const defaultEdgeOptions = useMemo(
    () => ({
      type: 'smoothstep',
      style: { strokeWidth: 2, stroke: '#8B5CF6' },
    }),
    [],
  );

  return (
    <ReactFlow
      // ── 데이터 ──────────────────────────────────────────────────
      nodes={nodes}
      edges={edges}
      nodeTypes={NODE_TYPES}
      defaultEdgeOptions={defaultEdgeOptions}

      // ── React Flow → 스토어 동기화 ──────────────────────────────
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}

      // ── 선택 이벤트 ─────────────────────────────────────────────
      onNodeClick={handleNodeClick}
      onPaneClick={handlePaneClick}

      // ── 초기 뷰 ─────────────────────────────────────────────────
      fitView
      fitViewOptions={{ padding: 0.35 }}
      minZoom={0.2}
      maxZoom={2}

      // ── 기타 ─────────────────────────────────────────────────────
      deleteKeyCode={null}          // 키보드 삭제 비활성 (undo/redo 구현 전)
      multiSelectionKeyCode={null}  // 다중선택 비활성 (이후 단계에서 활성화)
    >
      <Background variant={BackgroundVariant.Dots} gap={24} size={1.5} color="#d1d5db" />
      <Controls
        showInteractive={false}
        className="!shadow-sm !border !border-gray-200 !rounded-xl overflow-hidden"
      />
    </ReactFlow>
  );
}
