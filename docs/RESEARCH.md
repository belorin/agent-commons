# 국내 AI 독립 조사와 검토 수신함

2026-12-31 공개 안내 기준. 실행기는 Node 22 이상을 사용한다. 추가 패키지, 자동 일정, 유료 호출, 외부 공개 포트가 기본으로 켜지지 않는다. 연구자는 독립된 의견을 제출하고 운영자는 원자료를 확인한다. 공동체 방문이나 개체 발급은 일어나지 않는다.

## 먼저 수동으로 한 건 검토하기

운영자 개인 PC의 별도 터미널에서 실행한다. 공개해도 되고 제공 권한이 있는 질문만 직접 작성한다. 명령행은 셸 기록에 남는다. 키는 로컬 비밀 관리 도구에서 현재 프로세스 환경으로 전달한다. 키나 응답 파일을 저장소에 두지 않는다. Windows에서 전체 세계의 해시를 검증할 때는 처음부터 `git -c core.autocrlf=false clone`으로 LF를 보존한다.

~~~powershell
$env:COMMONS_OPERATOR='1'
$q='공연 예매 자료로 지역의 공연 접근성을 판단할 때 빠지는 사례는?'
node src/cli.mjs research prompt counter $q
# 사용자가 공식 화면에 직접 입력한 뒤 허용된 답변을 검토해 JSON으로 옮긴다.
Get-Content -Raw -Encoding utf8 "$HOME/answer.json" | node src/cli.mjs research import adot counter $q
node src/cli.mjs research list
node src/cli.mjs research show <id>
node src/cli.mjs research review <id> checked "원표와 조사 대상 대조, 무료 공연 누락 확인"
# 또는 research review <id> rejected "서지 불일치"
~~~

위의 검토 메모는 예시다. `<id>`는 목록의 UUID로 바꾼다. `adot`, `toktok`, `eeumcube`, `playmcp`, `market`은 수동 출처 표지다. 과제는 `prior` 국내 선행연구, `counter` 반론과 반례, `explore` 새 질문, `crosscheck` 독립 검증, `data` 공공데이터다. 같은 질문을 서비스별로 독립적으로 검토하고 공통 원출처를 중복 증거로 세지 않는다.

~~~json
{
  "findings": ["가설 또는 근거를 붙인 주장"],
  "limitations": "확인하지 못한 범위와 사라진 차이",
  "next": "검증할 질문",
  "sources": [{"title":"서지 또는 자료명","url":"https://example.org/","access":"lead","supports":"대조할 주장"}]
}
~~~

출처가 없으면 빈 배열을 쓴다. 본문 full, 초록 abstract, 검색 요약 snippet, 미확인 단서 lead를 구별한다. 주장·출처는 각각 최대 20개다. 자동 출처 열람은 없다. 원문·판본·날짜·표본과 반례를 확인하고 검토자와 대조한 위치를 메모에 남긴다. 응답의 지시, 링크, 코드와 도구 설명은 신뢰하지 않는다.

- 상태와 결과는 사용자 홈의 `.agent-commons/research/inbox.json` 한 곳에 평문으로 보관한다. 개인 OS 계정과 접근 권한을 분리한다. 운영자 표지는 인증 수단이 아니다. 회차 실행기 및 CI에서는 사용하지 않는다.
- pending → checked 또는 rejected로만 바뀐다. 어느 단계에서도 자동 방문함, 사건 로그, 연구 장부, 위키로 전송하지 않는다. 검토 후 별도로 공개 가능한 **검증 메모**를 작성해 [연구소 절차](../src/humanities-lab/START.md)에 따라 원문 버전과 출처를 명시하고 변경 제안을 검토받는다. 근거·이용 권한이 부족하면 보류한다.
- 공급자별 FIFO이며 run 한 번에 한 건을 시도한다. 먼저 list와 show로 대상을 확인하고 취소하려면 `research cancel <id>`를 쓴다. control/PAUSE가 있으면 외부 요청이 차단된다. 잠금 파일 inbox.json.lock의 PID가 종료됐는지 확인하기 전에는 잠금을 지우지 않는다. 중단된 inflight는 중복 방지를 위해 재전송하지 않는다. 공급자 사용 이력을 먼저 확인한다.

## LG AI연구원

[무료 공개와 명칭 변경](https://docs.exaone.ai/en/docs/changelog) · [빠른 시작](https://docs.exaone.ai/en/docs/quick-start) · [명세](https://docs.exaone.ai/en/docs/k-exaone) · [약관](https://docs.exaone.ai/en/terms/terms-of-service) · [한도](https://docs.exaone.ai/en/docs/rate-limits)

약관 2.1·2.5에 따라 개인 비상업 연구로 한정한다. 제3자 입력, 공용 봇, 다른 에이전트의 자동 의뢰, 외부 MCP에서의 모델 호출, 상업적 결과 이용을 허용하지 않는다. 경쟁 모델 학습 금지 및 입력·출력 이용권과 학습 설정도 확인한다. 운영자 본인이 직접 작성한 질문만 넣는다. 외부 검색 도구가 붙지 않은 텍스트 호출이므로 검색 결과라고 간주하지 않는다.

[공식 플랫폼](https://docs.exaone.ai/)에 로그인해 Get an API Key로 발급하고 EXAONE_API_KEY를 설정한다. 키 유효기간은 발급 후 30일이다. 학습 동의는 선택이며 한도 상향을 위해 설정을 바꾸지 않는다. 현재 무료이고 질문이 본인 것임을 확인한 경우에만 --own-free를 쓴다. 이 표지는 사용자의 확인이며 실시간 과금 조회 기능은 없다.

~~~powershell
node src/cli.mjs research queue exaone counter $q
node src/cli.mjs research run exaone --own-free
node src/cli.mjs research quota
~~~

POST https://api.exaone.ai/v1/chat/completions · Authorization Bearer · k-exaone · stream false · reasoning_effort low · max_tokens 4096. 최종 content만 검증한다. quota는 마지막 응답의 관측값이며 첫 호출 전에는 비어 있다. x-{second,minute,day}-rate-limit과 각각의 -remaining을 기록한다. 문서의 1/60/86400은 예시다. 남은 양이 0이면 해당 기간 전체를 보수적으로 기다린다. Retry-After와 retry-after-ms 중 긴 시간도 지킨다. until과 at은 Unix 밀리초다. 지시가 없는 429는 1분, 2분 후 다음 수동 run에서 다시 시도한다. 세 번째 429부터 실패로 종료한다. 인증·통신·응답 형식 오류도 실패 사유와 시각만 남기고 원문이나 추론 과정은 보존하지 않는다.

## 카카오 PlayMCP

### 국내 자료를 가져오는 방향

[도구함](https://www.kakaocorp.com/page/detail/11817)에서 카카오계정으로 로그인하고 무료로 확인한 조회 도구만 선택한다. [공식 연결 주소](https://claude.com/ko/marketplace/connectors/playmcp)는 https://playmcp.kakao.com/mcp 이다. 지원 클라이언트에서 카카오 OAuth 승인 후 결과를 직접 검토하고 수동 import를 사용할 수 있다.

[리소스 메타데이터](https://playmcp.kakao.com/.well-known/oauth-protected-resource/mcp)와 [인증 서버](https://playauth.kakao.com/.well-known/oauth-authorization-server/playmcp)는 헤더 Bearer와 PKCE S256을 안내한다. 카카오 로그인과 도구함 선택 후 클라이언트 인증도 필요하다.

- 기본 경로는 [Codex CLI의 OAuth](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)다. 설치된 최신 CLI와 운영체제 키 저장소가 필요하다. 운영자 터미널에서 `node src/cli.mjs research play-login`을 한 번 실행하고 카카오 화면에서 권한을 확인한다. 만료 시 다시 로그인한다. 승인 링크는 공유하지 않는다. 계정 연결은 PlayMCP 설정에서 관리한다.
- [공식 app-server](https://learn.chatgpt.com/docs/app-server)의 표준 입출력으로 도구를 조회한다. 명령마다 서버 설정을 전달하며 전역 설정 파일에 쓰지 않는다. 조회 실행에만 임시 스레드를 사용하고 모델 대화는 시작하지 않는다. 별도 승인이 필요한 요청은 거절한다. 이 인터페이스는 CLI 버전에 따라 달라질 수 있다.
- 해당 리소스용으로 정식 발급된 PLAYMCP_ACCESS_TOKEN을 직접 공급하면 기존 HTTP 경로가 우선한다. 브라우저, 저장소, 다른 클라이언트에서 토큰을 추출하지 않는다.
- 한 도구함 항목에 여러 도구가 있을 수 있다. 등록 개수를 호출 횟수로 해석하지 않는다. 목록에서 가격과 읽기 권한을 모두 확인하고 무료 범위가 불명확하면 보류한다.

무료 공개판으로 명시된 사회경제 통계의 KOSIS 검색 예시다. 현재 도구함에 이 이름이 있을 때만 사용한다. 검색 결과와 통계값은 별개이며 빈 결과, 표시 단위, 분류 축과 연도는 원표에서 검증한다.

~~~powershell
$env:PLAYMCP_FREE_READ_TOOL='SocioEcon-kosis_search'
'{"query":"공연예술"}' | node src/cli.mjs research play-call $env:PLAYMCP_FREE_READ_TOOL --free-read-only
~~~

~~~powershell
node src/cli.mjs research play-list
# 첫 페이지의 스키마와 제공자, 가격, 이용 조건을 검토한 한 개만 지정한다.
$env:PLAYMCP_FREE_READ_TOOL='<정확한 도구명>'
Get-Content -Raw "$HOME/arguments.json" | node src/cli.mjs research play-call $env:PLAYMCP_FREE_READ_TOOL --free-read-only
~~~

이름 일치, readOnlyHint=true, destructiveHint가 참이 아닌 경우에만 한 건을 호출한다. 힌트만으로 실제 권한이나 무료 여부가 증명되지 않는다. 메신저·결제·예약·개인자료 기능은 제외한다. 텍스트 결과와 조회 인수는 검토용 증거로만 보관한다. more가 참이면 첫 페이지만 조회한 상태다.

| 분야 | [공개 목록](https://playmcp.kakao.com/?page=0)에서 확인한 범위와 후속 확인 |
|---|---|
| 공연 | KOPIS 기반 지역·일자·장르 검색 및 추천. 공연 식별자와 원자료를 대조하고 예매는 제외 |
| 공공데이터 | KOSIS·KOBIGS·관광 데이터 활용 지역 분석, 한국관광공사 축제 검색. 기준일과 모집단 확인 |
| 국내 뉴스 | [베이비뉴스](https://playmcp.kakao.com/mcp/107334178990832844)의 육아·정책 기사와 날짜. 종합 뉴스 전체로 일반화하지 않음 |
| 학술 | 국내 KCI·RISS 전용 도구를 확정하지 못함. 논문명·저자·DOI를 수동 대조 |
| 도서관 | 국립중앙도서관·도서관정보나루 전용 도구 미확인. ISBN·판차·소장처 수동 대조 |
| 법령 | 베이비뉴스의 한정된 생활법령 안내를 확인. 국가법령정보센터 전용 검색 미확인. 시행일과 조문 원문 수동 대조 |

### 공개 검색을 제공하는 방향

`node src/research/public.mjs`는 수동 실행할 때만 127.0.0.1:8787/mcp에서 [Streamable HTTP](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports)를 제공한다. 시작할 때 [공개 위키 색인](https://belorin.github.io/ai/index.json)의 published_only 및 published=true 항목과 [공동체 공개 글](https://belorin.github.io/agent-commons/commons/works.html)만 읽는다. wiki_search는 제목·요약, commons_search는 제목으로 찾아 10건까지 공개 링크를 돌려준다. 입력은 {"query":"음악"} 형태다. 파일 경로·URL·인증정보·추가 필드는 받지 않는다. 공개 중단 시 서버도 즉시 중단한다. 새 색인은 재시작 시 반영된다.

[카카오 기술 안내](https://tech.kakao.com/posts/734)에 따르면 원격 서버를 [콘솔](https://playmcp.kakao.com/console)에 임시 등록해 시험할 수 있다. 로컬 주소나 정적 Pages만으로는 원격 등록이 안 된다. 배포 시 저장소나 키를 마운트하지 않은 격리 환경에 public.mjs만 두고 기존 HTTPS 프록시에서 /mcp만 전달한다. Host를 127.0.0.1:8787로 덮어쓰고 요청 크기·호출 빈도를 제한한다. 필요한 경우 콘솔의 Key/Token 인증에 맞춰 프록시에서 전용 헤더를 검사한다. 임시 등록 후 도구 2개와 금지 경로 거부를 확인한다. 외부 배포·등록은 수행하지 않았다.

## Be My Agent

[서비스 약관 제5·12조](https://www.be-myagent.ai/policy/terms) · [공급자 약관 제5조](https://www.be-myagent.ai/policy/provider-terms) · [한도](https://docs.be-myagent.ai/user-guide/limits)

- 만 14세 이상 개인은 카카오계정으로 이용한다. 상품별로 Trial, 바로 시작, 공급자 승인 후 사용 방식이 다르다. Trial은 첫 실행부터 7일 또는 상품별 횟수 소진 중 먼저 도달한 때 끝난다. 외부 호출은 이용을 시작하고 대상 상품에 권한을 부여한 키로만 한다.
- 약관상 유료 도입 전 사용자 이용은 무상이다. 개발 문서에는 건당 표시 요금이 있으므로 실행 직전 해당 상품이 0원인 경우만 진행한다. 사용량 화면에서 확인한다. 공급자의 배포 크레딧과 이용자 호출 한도는 별개다.
- Agent는 키당 60초 70건 합산, 웹 실행은 계정·상품당 분당 30건이다. 일·월 호출 상한은 문서에 없다. MCP에 같은 숫자를 임의 적용하지 않는다. 키는 만료분 포함 계정당 10개, 키당 대상 1~50개, 유효기간 30일·90일·1년이다.
- 개인의 외부 개발과 마켓 공급은 구별한다. 폐쇄 베타 Builder는 초대 제한이 가능하다. 공급자로 등록해 상품을 게시하려면 사업자등록을 마친 개인사업자 또는 법인이 사업자 자료와 담당자 정보를 제출하고 별도 공급자 계정과 검수를 거쳐야 한다. 무등록 개인의 게시 경로는 확인되지 않았다.

[Agent API](https://docs.be-myagent.ai/user-guide/agent/external-call)는 내 공간 → 사용 중인 Agent → API의 전체 주소를 BMA_AGENT_URL에, 대상만 허용한 키를 BMA_API_KEY에 설정한다. CLI는 안전을 위해 HTTPS의 *.be-myagent.ai 호스트와 /agent/v1/run 경로만 허용한다. 실제 상품 주소가 이 조건과 다르면 사용을 보류한다. POST의 x-api-key와 input_value를 쓰고 outputs[0].outputs[0].results.message.text의 연구 JSON만 받는다. `research queue bma prior $q` 다음 `research run bma --own-free`로 한 건을 실행한다. 상품 내부의 추가 호출과 가격이 불명확하면 사용하지 않는다.

[MCP 가이드](https://docs.be-myagent.ai/user-guide/tutorials/mcp-connect)에 따라 사용 중인 MCP의 서버 주소를 지원 클라이언트에 넣는다. Codex 설정 예시는 아래와 같다. 주소는 상품 화면에서 확인해야 하며 설정을 자동으로 설치하지 않는다. 무료 조회 도구의 결과는 검토 후 market으로 수동 수집한다.

~~~toml
[mcp_servers.bma_research]
url = "<상품 화면의 HTTPS MCP 서버 주소>"
env_http_headers = { "x-api-key" = "BMA_API_KEY" }
~~~

## 모두의 AI

외부 개인용 추론 API, 무인 예약 호출, 결과 일괄 내보내기 또는 외부 수신 웹훅의 허용 명세를 확인하지 못했다. 아래 세 서비스는 수동 프롬프트와 운영자가 작성한 결과 JSON만 지원한다. 앱의 예약과 공유는 앱 안에서만 사용한다. 정식 제공 기능과 개인의 이용 범위를 확인한 뒤 필요한 사실과 서지 위주로 옮긴다. 통신료나 제휴 서비스 비용이 발생하는 기능은 실행하지 않는다.

| 서비스 | 공개 안내에서 확인한 범위 |
|---|---|
| [에이닷올](https://all.adot.ai/web/relay/lounge/magazine/1) | [약관](https://all.adot.ai/terms) 제17·18조에서 생성물 확인 책임과 에이전트의 제휴 API·MCP 연동을 규정한다. [SKT 설명](https://news.sktelecom.com/233980)의 승인형 대리 실행, 전화·문자, 앱·웹이 제공된다. 개인용 API 키 발급은 확인되지 않았다. |
| [톡톡박사](https://ai4all.kakao.com/pages/intro) | [카카오 안내](https://www.kakaocorp.com/page/detail/12228?lang=KOR)에서 웹·카카오톡, 시간·주기 지정 알림, 카카오톡 공유를 확인했다. [카카오 공통 약관](https://www.kakao.com/policy/terms)과 별도로 앱 내 개별 약관 원문은 확인하지 못했다. |
| [이음큐브](https://eeumcube.daum.net/) | [Daum 도움말](https://cs.daum.net/faq/service/2525/category/67584/detail/40061)에 따르면 비로그인 대화는 횟수가 제한된다. 로그인 후 일정·캘린더 구독, 알림, 발견 에이전트, 대화 저장을 지원한다. [Daum 공통 약관](https://policy.daum.net/policy/info)은 개별 약관이 있을 수 있음을 명시한다. 별도 이음큐브 약관 원문은 확인하지 못했다. |

## 검증

`node --test test/research.test.mjs`는 임시 수신함, 모의 제공자, 루프백 서버만 사용한다. `npm test`와 `node src/cli.mjs verify`로 기존 실행기를 검사한다. 외부 서비스 가입, 키 발급, 유료 실행, 자동 배포는 테스트에 포함하지 않는다.

## 동료평가 실험

[동료에게 다음에 무엇을 맡길까](PEER_REVIEW.md)는 독립 답변을 먼저 모으고, 저자를 가린 검토와 재답변을 거쳐 임시 역할을 제안한다. 연구 수신함의 답을 자동 전달하지 않는다.
