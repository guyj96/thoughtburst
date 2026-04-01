import { useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useCanvasStore } from '@/store/canvasStore';
import type { IdeaCategory, IdeaNode } from '@/types';

export function useCanvas() {
  const nodes    = useCanvasStore((s) => s.nodes);
  const addNodes = useCanvasStore((s) => s.addNodes);

  // 기존 노드 수에 따라 캔버스 중앙 근처에 배치
  const getNextPosition = useCallback(() => {
    const offset = nodes.length * 30;
    return {
      x: 300 + offset + Math.random() * 60 - 30,
      y: 200 + offset + Math.random() * 60 - 30,
    };
  }, [nodes.length]);

  const createNode = useCallback(
    (label: string, category: IdeaCategory = 'idea', description?: string) => {
      const node: IdeaNode = {
        id: uuidv4(),
        type: 'idea',
        position: getNextPosition(),
        data: { label, category, description },
      };
      addNodes([node]);
      return node;
    },
    [addNodes, getNextPosition],
  );

  return { createNode };
}
