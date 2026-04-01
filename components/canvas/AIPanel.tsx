'use client';

import { useAI } from '@/hooks/useAI';
import { useCanvasStore } from '@/store/canvasStore';

export default function AIPanel() {
  const keyword  = useCanvasStore((s) => s.keyword);
  const style    = useCanvasStore((s) => s.style);
  const addNodes = useCanvasStore((s) => s.addNodes);

  const { nodes, loading, error, generate, reset } = useAI();

  const handleGenerate = async () => {
    const generated = await generate(keyword, style);
    if (generated.length > 0) addNodes(generated);
  };

  return (
    <div className="absolute right-4 top-20 bottom-4 w-72 z-10 flex flex-col bg-white rounded-2xl shadow-lg overflow-hidden">
      {/* 헤더 */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <h2 className="text-sm font-bold text-gray-800">✨ AI 아이디어 제안</h2>
        <button
          onClick={reset}
          className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
        >
          초기화
        </button>
      </div>

      {/* 컨텍스트 */}
      <div className="px-4 py-2 bg-violet-50 border-b border-violet-100">
        <p className="text-[10px] font-semibold text-violet-500 uppercase tracking-wide mb-0.5">키워드</p>
        <p className="text-xs text-gray-700 font-medium truncate">{keyword}</p>
        <p className="text-[10px] text-violet-400 mt-0.5">
          스타일: {{ creative: '🎨 창의적', practical: '🔧 실용적', wild: '⚡ 미침' }[style]}
        </p>
      </div>

      {/* 생성 버튼 */}
      <div className="px-4 py-3">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full bg-gradient-to-r from-violet-600 to-indigo-500 text-white text-sm font-semibold rounded-xl py-2.5
            hover:from-violet-700 hover:to-indigo-600
            disabled:opacity-50 disabled:cursor-not-allowed
            transition-all active:scale-[0.98]"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              생성 중...
            </span>
          ) : (
            '아이디어 6개 생성'
          )}
        </button>
      </div>

      {/* 결과 */}
      <div className="flex-1 overflow-y-auto px-4 pb-4 flex flex-col gap-2">
        {error && (
          <p className="text-xs text-red-500 bg-red-50 rounded-xl px-3 py-2">{error}</p>
        )}

        {nodes.length === 0 && !loading && !error && (
          <p className="text-xs text-gray-400 text-center mt-8 leading-relaxed">
            버튼을 누르면 AI가<br />아이디어 6개를 캔버스에 추가합니다.
          </p>
        )}

        {nodes.map((node) => (
          <div
            key={node.id}
            className="flex items-start gap-2 bg-gray-50 rounded-xl px-3 py-2.5"
          >
            <span className="text-[10px] text-gray-400 mt-0.5 shrink-0 uppercase font-semibold">
              {node.data.category}
            </span>
            <p className="text-xs text-gray-700 leading-snug">{node.data.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
