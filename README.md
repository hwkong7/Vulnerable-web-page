# 🍡 모찌마켓 (Mochi Market)

귀여운 파스텔 컨셉의 쇼핑몰이지만, **보안 교육 / 진단도구 시연을 위해 일부러 취약하게**
만든 실습용 웹앱입니다. 회원가입·로그인·장바구니·좋아요·가상 지갑·(가짜) 결제 기능을 갖추고
있으며, 내부에 OWASP Top 10 계열 취약점이 다수 심어져 있습니다.

> ⚠️ **경고:** 실제 서비스에 절대 배포하지 마세요. 폐쇄망 또는 로컬 Docker 환경에서만
> 사용하세요. 심어둔 취약점 전체 목록과 PoC는 [`VULNERABILITIES.md`](./VULNERABILITIES.md) 참고.

## 구성
```
backend/    FastAPI + SQLite (의도적 취약 API)   :9001
frontend/   React + TypeScript + Vite (nginx)    :8080
scanner/    보안진단도구용 스캔 설정 JSON
docker-compose.yml
```

## 빠른 실행 (Docker — 권장)
```bash
docker compose up --build
```
- 쇼핑몰(프론트): http://localhost:8080
- API(백엔드):   http://localhost:9001  (`/health`, `/api/...`)

프론트엔드 nginx가 `/api` 요청을 백엔드로 프록시하므로, 브라우저는 8080만 보면 됩니다.

## 보안진단도구로 스캔하기
진단도구가 Docker 컨테이너로 동작하는 경우, 같은 호스트에서 `mochi-backend` 는
`http://host.docker.internal:9001` 로 접근됩니다(`docker-compose.yml` 에 `extra_hosts` 설정됨).
`scanner/mochi-scan.json` 을 진단도구에 입력하면 IDOR / 권한 상승 등이 탐지됩니다.

```jsonc
// scanner/mochi-scan.json (요약)
"base_url": "http://host.docker.internal:9001",
"auth": { "auth_type": "cookie", "cookies": { "session": "kim-token" } }
```

## 공개 URL로 배포하기 (Render)
프론트+백엔드를 **한 컨테이너 한 주소**로 묶어 배포합니다(`Dockerfile.render`).
같은 오리진이라 쿠키 로그인이 그대로 동작하고, 진단도구는 이 공개 URL을 직접 스캔할 수 있습니다.

1. https://dashboard.render.com → **New → Blueprint**
2. 이 저장소(`hwkong7/Vulnerable-web-page`)와 브랜치 `claude/epic-euler-A1Gr8` 선택
3. `render.yaml` 이 자동 인식됨 → **Apply** (Free 플랜)
4. 빌드가 끝나면 `https://mochi-market-xxxx.onrender.com` 같은 공개 주소가 생깁니다

> ⚠️ 이 앱은 **일부러 취약하게** 만든 것입니다. 공개 URL은 누구나 악용할 수 있으니
> **발표용으로만 잠깐 띄우고 끝나면 서비스를 Suspend/Delete** 하세요.
> 진단도구에서는 `base_url` 을 이 공개 주소로 바꿔 스캔하면 됩니다(쿠키 `session=kim-token`).

## 로컬 개발 (Docker 없이)
백엔드:
```bash
cd backend
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
PORT=9001 uvicorn app.main:app --reload --port 9001
```
프론트엔드 (Vite dev 서버, `/api` 는 9001로 프록시됨):
```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
```

## 기본 계정
| 아이디 | 비밀번호 | 역할 |
|--------|----------|------|
| kim    | kim1234  | 일반 |
| lee    | lee1234  | 일반 |
| admin  | admin!@# | 관리자 |

자세한 취약점/PoC는 [`VULNERABILITIES.md`](./VULNERABILITIES.md).
