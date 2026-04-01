'use client';

/**
 * CanvasStage — React Flow와 Zustand 스토어 연결 예시
 *
 * 연결 구조:
 *   useCanvasStore  ──nodes──▶  <ReactFlow nodes={nodes} />
 *                  ◀─onChange──  onNodesChange (드래그·선택 등 내부 이벤트)
 *
 * - nodes / onNodesChange 만 있으면 드래그·줌·패닝이 모두 동작한다.
 * - 노드 클릭 선택은 onNodeClick → selectNode 로 명시적으로 처리한다.
 * - edges는 이번 단계에서 사용하지 않으므로 빈 배열을 전달한다.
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

// ── edge 없이 사용하는 빈 배열 (안정적 참조) ─────────────────────
const EMPTY_EDGES: never[] = [];

export default function CanvasStage() {
  // 스토어에서 필요한 상태·액션만 구독
  const nodes        = useCanvasStore((s) => s.nodes);
  const onNodesChange = useCanvasStore((s) => s.onNodesChange);
  const selectNode   = useCanvasStore((s) => s.selectNode);

  // 캔버스 빈 영역 클릭 → 선택 해제
  const handlePaneClick = useCallback(() => selectNode(null), [selectNode]);

  // 노드 클릭 → 해당 노드 선택
  const handleNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => selectNode(node.id),
    [selectNode],
  );

  // edge 스타일 (이후 연결 기능 추가 시 사용)
  const defaultEdgeOptions = useMemo(
    () => ({ style: { strokeWidth: 1.5, stroke: '#cbd5e1' } }),
    [],
  );

  return (
    <ReactFlow
      // ── 데이터 ──────────────────────────────────────────────────
      nodes={nodes}
      edges={EMPTY_EDGES}
      nodeTypes={NODE_TYPES}
      defaultEdgeOptions={defaultEdgeOptions}

      // ── React Flow → 스토어 동기화 ──────────────────────────────
      // 드래그·선택·위치 변경 등 모든 내부 변경을 스토어로 전달
      onNodesChange={onNodesChange}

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
