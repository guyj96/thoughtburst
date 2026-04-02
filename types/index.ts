import type { Node, Edge } from '@xyflow/react';

// 아이디어 노드 데이터 구조
export interface IdeaNodeData extends Record<string, unknown> {
  label: string;
  description?: string;
  category?: IdeaCategory;
  parentId?: string;
}

export type IdeaCategory = 'idea' | 'question' | 'action' | 'note';

// React Flow 노드 타입 확장
export type IdeaNode = Node<IdeaNodeData, 'idea'>;
export type CanvasEdge = Edge;

// AI 상태 타입 — nodes 는 React Flow에 바로 넣을 수 있는 IdeaNode[]
export interface AIState {
  nodes: IdeaNode[];
  loading: boolean;
  error?: string;
}

// 프로젝트 타입
export interface Project {
  id: string;
  name: string;
  topic: string;
  createdAt: Date;
}
