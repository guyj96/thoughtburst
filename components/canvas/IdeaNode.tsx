'use client';

import { memo, useState, useMemo, useCallback } from 'react';
import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { IdeaNodeData, IdeaCategory } from '@/types';
import { useCanvasStore } from '@/store/canvasStore';
import { buildExpandNodes } from '@/hooks/useAI';

// 노드 ID 기반으로 일관된 회전값 배정 (같은 노드는 항상 같은 각도)
const ROTATIONS = [-2.5, -1.6, -0.8, 0.5, 1.2, 2.1, -1.2, 1.7];

const PALETTE: Record<
  IdeaCategory,
  { bg: string; strip: string; label: string; labelColor: string; shadow: string }
> = {
  idea:     { bg: '#FEFCE8', strip: '#FDE047', label: '💡 아이디어', labelColor: '#A16207', shadow: 'rgba(234,179,8,0.25)' },
  question: { bg: '#F0F9FF', strip: '#7DD3FC', label: '❓ 질문',    labelColor: '#0369A1', shadow: 'rgba(14,165,233,0.2)' },
  action:   { bg: '#F0FDF4', strip: '#86EFAC', label: '✅ 액션',    labelColor: '#15803D', shadow: 'rgba(34,197,94,0.2)' },
  note:     { bg: '#FDF4FF', strip: '#E879F9', label: '📝 메모',    labelColor: '#A21CAF', shadow: 'rgba(217,70,239,0.2)' },
};

function IdeaNode({ id, data, selected, positionAbsoluteX, positionAbsoluteY }: NodeProps<IdeaNodeData>) {
  const [hovered, setHovered] = useState(false);
  const [expanding, setExpanding] = useState(false);

  const addChildNodes = useCanvasStore((s) => s.addChildNodes);
  const style         = useCanvasStore((s) => s.style);

  const handleExpand = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      if (expanding) return;
      setExpanding(true);
      await new Promise((r) => setTimeout(r, 600));
      const children = buildExpandNodes(
        id,
        data.label,
        { x: positionAbsoluteX, y: positionAbsoluteY },
        style,
      );
      addChildNodes(id, children);
      setExpanding(false);
    },
    [id, data.label, positionAbsoluteX, positionAbsoluteY, style, addChildNodes, expanding],
  );

  const category = (data.category ?? 'idea') as IdeaCategory;
  const p = PALETTE[category];

  const rotation = useMemo(() => {
    const code = id.charCodeAt(0) + id.charCodeAt(id.length - 1);
    return ROTATIONS[code % ROTATIONS.length];
  }, [id]);

  return (
    /*
     * ─ 구조 설계 ────────────────────────────────────────────────────
     * 외부 래퍼(position: relative)
     *   ├─ 카드 div (rotation + scale 트랜스폼 적용)
     *   │    ├─ Handle (target, Left)
     *   │    ├─ 포스트잇 내용
     *   │    ├─ Handle (source, Right)
     *   │    └─ 접힌 모서리
     *   └─ [+] 확장 버튼 (position: absolute, 카드 바깥 오른쪽)
     *
     * 버튼을 카드 div 바깥에 두는 이유:
     *   1. 카드에 rotation transform이 걸려 있어 내부 absolute 배치가 뒤틀림
     *   2. 외부 래퍼에 position:relative를 걸어 버튼의 좌표 기준을 명확히 함
     *   3. overflow:visible(기본값) 덕분에 카드 너비(-14px) 바깥으로 삐져나와도 보임
     * ────────────────────────────────────────────────────────────────
     */
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',   // ← 확장 버튼의 absolute 기준점
        display: 'inline-block', // 자식 카드 크기에 맞게 줄어듦
      }}
    >
      {/* ── 포스트잇 카드 ─────────────────────────────────────── */}
      <div
        style={{
          width: 180,
          borderRadius: 3,
          backgroundColor: p.bg,
          transform: `rotate(${hovered ? rotation * 0.2 : rotation}deg) scale(${hovered ? 1.05 : 1})`,
          transition: 'transform 0.18s ease, box-shadow 0.18s ease',
          boxShadow: hovered
            ? `3px 8px 28px ${p.shadow}, 0 2px 8px rgba(0,0,0,0.12)`
            : `2px 4px 14px rgba(0,0,0,0.10), 1px 2px 4px rgba(0,0,0,0.06)`,
          outline: selected ? '2px solid #8B5CF6' : '2px solid transparent',
          outlineOffset: 4,
          cursor: 'grab',
          position: 'relative', // 카드 내부 absolute(접힌 모서리)용
        }}
      >
        {/* React Flow 연결 핸들 — 자식은 오른쪽에 배치되므로 Left/Right 사용 */}
        <Handle
          type="target"
          position={Position.Left}
          style={{ opacity: 0, pointerEvents: 'none' }}
        />

        {/* 포스트잇 상단 접착 띠 */}
        <div
          style={{
            height: 10,
            backgroundColor: p.strip,
            borderRadius: '3px 3px 0 0',
            opacity: 0.85,
          }}
        />

        {/* 카드 본문 */}
        <div style={{ padding: '10px 13px 16px' }}>
          {/* 카테고리 레이블 */}
          <p
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: p.labelColor,
              marginBottom: 7,
              letterSpacing: '0.01em',
            }}
          >
            {p.label}
          </p>

          {/* 제목 텍스트 */}
          <p
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: '#1e293b',
              lineHeight: 1.5,
              wordBreak: 'break-word',
            }}
          >
            {data.label}
          </p>

          {/* 설명 텍스트 (있을 때만) */}
          {data.description && (
            <p
              style={{
                marginTop: 8,
                fontSize: 11,
                color: '#64748b',
                lineHeight: 1.45,
                wordBreak: 'break-word',
              }}
            >
              {data.description}
            </p>
          )}
        </div>

        {/* 포스트잇 접힌 모서리 */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            width: 18,
            height: 18,
            background: `linear-gradient(225deg, rgba(0,0,0,0.09) 50%, transparent 50%)`,
            borderRadius: '0 0 3px 0',
          }}
        />

        <Handle
          type="source"
          position={Position.Right}
          style={{ opacity: 0, pointerEvents: 'none' }}
        />
      </div>

      {/* ── 확장 버튼 ────────────────────────────────────────────
       * 외부 래퍼(position:relative) 기준으로 오른쪽 중앙에 배치.
       * 카드 바깥(-14px)에 있어 rotation의 영향을 받지 않는다.
       * ──────────────────────────────────────────────────────── */}
      {(hovered || expanding) && (
        <button
          onMouseDown={(e) => e.stopPropagation()}
          onClick={handleExpand}
          title="아이디어 확장"
          style={{
            position: 'absolute',
            right: -14,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 28,
            height: 28,
            borderRadius: '50%',
            border: `2px solid ${p.strip}`,
            backgroundColor: expanding ? p.strip : '#fff',
            color: expanding ? '#fff' : p.labelColor,
            fontSize: 16,
            lineHeight: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: expanding ? 'default' : 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
            transition: 'background-color 0.15s ease',
            zIndex: 10,
          }}
        >
          {expanding ? (
            <span
              style={{
                display: 'block',
                width: 12,
                height: 12,
                borderRadius: '50%',
                border: '2px solid rgba(255,255,255,0.4)',
                borderTopColor: '#fff',
                animation: 'spin 0.7s linear infinite',
              }}
            />
          ) : (
            '+'
          )}
        </button>
      )}
    </div>
  );
}

export default memo(IdeaNode);
