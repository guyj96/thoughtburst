import { create } from 'zustand';
import { applyNodeChanges, applyEdgeChanges } from '@xyflow/react';
import type { NodeChange, EdgeChange, Edge } from '@xyflow/react';
import type { IdeaNode } from '@/types';

export type BrainstormStyle = 'creative' | 'practical' | 'wild';

// ─── 상태 타입 ────────────────────────────────────────────────────
interface CanvasState {
  // 프로젝트 메타
  keyword: string;
  style: BrainstormStyle;

  // 캔버스 핵심 상태
  nodes: IdeaNode[];
  edges: Edge[];
  selectedId: string | null;
  isGenerating: boolean;

  // UI 상태
  isAIPanelOpen: boolean;
}

// ─── 액션 타입 ────────────────────────────────────────────────────
interface CanvasActions {
  // 프로젝트
  setProject: (keyword: string, style: BrainstormStyle) => void;

  // 노드 CRUD
  setNodes: (nodes: IdeaNode[]) => void;
  addNodes: (nodes: IdeaNode[]) => void;
  addChildNodes: (parentId: string, children: IdeaNode[]) => void;
  moveNode: (id: string, position: { x: number; y: number }) => void;
  clearCanvas: () => void;

  // 선택
  selectNode: (id: string | null) => void;

  // React Flow 내부 변경사항 동기화 (드래그·선택·리사이즈 등)
  onNodesChange: (changes: NodeChange<IdeaNode>[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;

  // AI
  setIsGenerating: (v: boolean) => void;
  toggleAIPanel: () => void;
}

type CanvasStore = CanvasState & CanvasActions;

// ─── 스토어 ───────────────────────────────────────────────────────
export const useCanvasStore = create<CanvasStore>((set) => ({
  // 초기 상태
  keyword: '',
  style: 'creative',
  nodes: [],
  edges: [],
  selectedId: null,
  isGenerating: false,
  isAIPanelOpen: false,

  // ── 프로젝트 ──
  setProject: (keyword, style) => set({ keyword, style }),

  // ── 노드 CRUD ──

  /** 전체 노드 배열을 교체 */
  setNodes: (nodes) => set({ nodes }),

  /** 노드 1개 이상을 기존 배열에 추가 */
  addNodes: (incoming) =>
    set((s) => ({ nodes: [...s.nodes, ...incoming] })),

  /** 자식 노드를 추가하고 부모와 엣지로 연결 */
  addChildNodes: (parentId, children) =>
    set((s) => {
      const newEdges: Edge[] = children.map((child) => ({
        id: `e-${parentId}-${child.id}`,
        source: parentId,
        target: child.id,
      }));
      return {
        nodes: [...s.nodes, ...children],
        edges: [...s.edges, ...newEdges],
      };
    }),

  /** 특정 노드의 위치만 업데이트 */
  moveNode: (id, position) =>
    set((s) => ({
      nodes: s.nodes.map((n) => (n.id === id ? { ...n, position } : n)),
    })),

  /** 캔버스 전체 초기화 */
  clearCanvas: () => set({ nodes: [], edges: [], selectedId: null }),

  // ── 선택 ──

  /**
   * 노드를 선택하거나 선택 해제한다.
   * React Flow의 selected 프로퍼티도 함께 동기화하여
   * 선택 시각 피드백(링)이 정상 동작하게 한다.
   */
  selectNode: (id) =>
    set((s) => ({
      selectedId: id,
      nodes: s.nodes.map((n) => ({ ...n, selected: n.id === id })),
    })),

  // ── React Flow 연동 ──

  /**
   * React Flow가 내부적으로 발생시키는 모든 노드 변경(드래그·선택·삭제 등)을
   * applyNodeChanges 로 처리하고, 선택 상태도 selectedId 에 반영한다.
   */
  onNodesChange: (changes) =>
    set((s) => {
      const nodes = applyNodeChanges(changes, s.nodes);
      const selectedId = nodes.find((n) => n.selected)?.id ?? null;
      return { nodes, selectedId };
    }),

  onEdgesChange: (changes) =>
    set((s) => ({ edges: applyEdgeChanges(changes, s.edges) })),

  // ── AI ──
  setIsGenerating: (v) => set({ isGenerating: v }),
  toggleAIPanel: () => set((s) => ({ isAIPanelOpen: !s.isAIPanelOpen })),
}));
