#!/usr/bin/env bash
# 도구 사용 직후와 사용자 메시지 입력 시마다 한국어 응답 규칙을 모델 컨텍스트에 다시 주입합니다.
event=$(jq -r '.hook_event_name // "PostToolUse"' 2>/dev/null)
[ -z "$event" ] && event="PostToolUse"
jq -n --arg e "$event" '{
  hookSpecificOutput: {
    hookEventName: $e,
    additionalContext: "[언어 규칙 재확인] 사용자에게 보이는 모든 글(최종 답변, 질문, 도구 호출 사이의 중간 진행 설명, 명령 description)은 한국어 존댓말로만 작성합니다. 영어·일본어·중국어 문장은 금지이며 코드·명령어·파일명·고유명사만 예외입니다. 도구 결과가 영어여도 다음 설명은 한국어로 씁니다."
  }
}'
