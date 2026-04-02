import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { BrainstormStyle } from '@/store/canvasStore';
import type { AIState, IdeaCategory, IdeaNode } from '@/types';

// ─── Mock 데이터 ───────────────────────────────────────────────────
// 스타일별로 다른 관점의 아이디어 6개를 반환한다.
// 실제 API 연동 시 이 부분만 교체하면 된다.

type MockTemplate = { label: string; category: IdeaCategory };

const MOCK: Record<BrainstormStyle, (keyword: string) => MockTemplate[]> = {
  creative: (k) => [
    { label: `${k}을 게임으로 만든다면?`,         category: 'idea' },
    { label: `${k} × 커뮤니티의 시너지`,           category: 'idea' },
    { label: `${k}에서 감정적 가치는 무엇인가?`,   category: 'question' },
    { label: `${k}의 반대 개념을 상상해보기`,       category: 'idea' },
    { label: `어린이용 ${k}을 설계하기`,            category: 'action' },
    { label: `${k} + AI = 어떤 경험?`,              category: 'note' },
  ],
  practical: (k) => [
    { label: `${k} 핵심 기능 3가지 정의`,           category: 'action' },
    { label: `${k} 타겟 페르소나 설정`,              category: 'idea' },
    { label: `${k}의 경쟁사는 누구인가?`,           category: 'question' },
    { label: `${k} MVP 범위 결정하기`,               category: 'action' },
    { label: `${k} 수익 모델 후보 나열`,             category: 'idea' },
    { label: `${k} 3개월 로드맵 초안`,               category: 'note' },
  ],
  wild: (k) => [
    { label: `${k}이 살아있는 생명체라면?`,          category: 'idea' },
    { label: `${k}을 우주에서 운영한다면?`,          category: 'idea' },
    { label: `${k} × 호러 장르의 조합`,              category: 'question' },
    { label: `${k}이 사라진 세계를 상상해봐`,        category: 'note' },
    { label: `${k}을 100배 스케일업하기`,            category: 'action' },
    { label: `${k}의 악당(villain) 버전`,             category: 'idea' },
  ],
};

// ─── 노드 확장(expand) Mock 데이터 ───────────────────────────────
// 부모 노드 레이블 기반으로 3개의 자식 노드를 생성한다.

const EXPAND_TEMPLATES: Record<BrainstormStyle, (label: string) => MockTemplate[]> = {
  creative: (label) => [
    { label: `${label} — 더 색다른 형태로`,    category: 'idea' },
    { label: `${label}에서 영감받은 것은?`,    category: 'question' },
    { label: `${label}을 시각적으로 표현하기`, category: 'note' },
  ],
  practical: (label) => [
    { label: `${label} — 실행 계획 세우기`,    category: 'action' },
    { label: `${label}의 리스크는?`,            category: 'question' },
    { label: `${label} 성공 지표 정의`,         category: 'note' },
  ],
  wild: (label) => [
    { label: `${label}을 극단까지 밀어붙이면?`, category: 'idea' },
    { label: `${label} × 전혀 다른 분야`,        category: 'idea' },
    { label: `${label}이 불가능한 이유`,          category: 'question' },
  ],
};

// 부모 기준 오른쪽으로 팬 형태로 배치
const EXPAND_OFFSETS = [
  { x: 270, y: -170 },
  { x: 290, y:    0 },
  { x: 270, y:  170 },
];

/** 부모 노드를 확장해 자식 노드 3개를 생성한다 */
export function buildExpandNodes(
  parentId: string,
  parentLabel: string,
  parentPosition: { x: number; y: number },
  style: BrainstormStyle,
): IdeaNode[] {
  const templates = EXPAND_TEMPLATES[style](parentLabel);
  return templates.map((t, i) => ({
    id: uuidv4(),
    type: 'idea' as const,
    position: {
      x: parentPosition.x + EXPAND_OFFSETS[i].x,
      y: parentPosition.y + EXPAND_OFFSETS[i].y,
    },
    data: {
      label: t.label,
      category: t.category,
      parentId,
    },
  }));
}

// ─── 노드 배치 레이아웃 (3×2 그리드) ─────────────────────────────
// 캔버스 중앙 하단에 새 노드 6개를 고르게 배치한다.
const LAYOUT_OFFSETS = [
  { x: 0,   y: 0   },
  { x: 220, y: 0   },
  { x: 440, y: 0   },
  { x: 0,   y: 200 },
  { x: 220, y: 200 },
  { x: 440, y: 200 },
];

const BASE_POSITION = { x: 120, y: 420 };

function buildNodes(keyword: string, style: BrainstormStyle): IdeaNode[] {
  const templates = MOCK[style](keyword);

  return templates.map((t, i) => ({
    id: uuidv4(),
    type: 'idea' as const,
    position: {
      x: BASE_POSITION.x + LAYOUT_OFFSETS[i].x,
      y: BASE_POSITION.y + LAYOUT_OFFSETS[i].y,
    },
    data: {
      label: t.label,
      category: t.category,
    },
  }));
}

// ─── Hook ─────────────────────────────────────────────────────────

const INITIAL_STATE: AIState = { nodes: [], loading: false };

export function useAI() {
  const [state, setState] = useState<AIState>(INITIAL_STATE);

  /**
   * keyword + style 기반으로 아이디어 노드 6개를 생성한다.
   * 현재는 Mock(800ms 딜레이) — 실제 API 연동 시 buildNodes() 호출부를
   * fetch 응답 파싱으로 교체하면 된다.
   */
  const generate = useCallback(
    async (keyword: string, style: BrainstormStyle): Promise<IdeaNode[]> => {
      setState({ nodes: [], loading: true });

      try {
        // TODO: 실제 API로 교체 시 아래 블록을 fetch('/api/ai/suggest', ...) 로 변경
        const nodes = await new Promise<IdeaNode[]>((resolve) => {
          setTimeout(() => resolve(buildNodes(keyword, style)), 800);
        });

        setState({ nodes, loading: false });
        return nodes;
      } catch (err) {
        const error = err instanceof Error ? err.message : '알 수 없는 오류';
        setState({ nodes: [], loading: false, error });
        return [];
      }
    },
    [],
  );

  const reset = useCallback(() => setState(INITIAL_STATE), []);

  return {
    nodes: state.nodes,
    loading: state.loading,
    error: state.error,
    generate,
    reset,
  };
}
