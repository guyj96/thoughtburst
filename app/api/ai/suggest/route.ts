import { NextRequest, NextResponse } from 'next/server';

// TODO: Anthropic SDK 연동 후 실제 AI 응답으로 교체
export async function POST(req: NextRequest) {
  const { topic } = await req.json();

  if (!topic) {
    return NextResponse.json({ error: 'topic is required' }, { status: 400 });
  }

  // 임시 목업 응답 (Claude API 연동 전 개발용)
  const mockSuggestions = [
    `${topic} 관련 타겟 사용자 페르소나 정의`,
    `경쟁 서비스 차별화 포인트 도출`,
    `핵심 기능 3가지를 MVP로 압축`,
    `수익 모델 후보 나열 (구독/광고/B2B)`,
    `사용자 여정 시나리오 작성`,
  ];

  return NextResponse.json({ suggestions: mockSuggestions });
}
