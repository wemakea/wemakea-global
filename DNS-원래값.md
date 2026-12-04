# wma.co.kr DNS 원래 값 (2026-12-03 17:30 기록, 아임웹 > 도메인 > wma.co.kr 네임서버 설정)

| 타입 | 이름 | 값 | 우선순위 |
|---|---|---|---|
| A (자동) | wma.co.kr | d22j4p7nphyht3.cloudfront.net | |
| A (자동) | www.wma.co.kr | d22j4p7nphyht3.cloudfront.net | |
| CNAME | _d5bec9efa3e6e0bdcd3aff8a43a421e0.wma.co.kr | _ec919c5c664dac2c22a8d71081ea1a8a.jkddzztszm.acm-validations.aws. | |
| MX | wma.co.kr | kr1-aspmx1.worksmobile.com. | 10 |
| MX | wma.co.kr | kr1-aspmx2.worksmobile.com. | 20 |
| TXT | wma.co.kr | "v=spf1 include:spf.worksmobile.com ~all" | |
| TXT | naverworks._domainkey.wma.co.kr | (네이버웍스 DKIM 키) | |

## 추가한 것 (되돌리기: 이 줄만 삭제)
| CNAME | global.wma.co.kr | wemakea.github.io. | |

## wemakea.com (손대지 않음)
NS cns1~4.hostcocoa.com / A 아임웹(CloudFront) / MX kr1-aspmx1·2.worksmobile.com / TXT 웍스 인증·SPF

# 아임웹 Header Code 변경 (2026-12-03 18:10)
- 원래 길이 1667자 (gtag + 회사 정보 JSON-LD로 끝남)
- 맨 끝에 '/* 외국어 페이지 → global.wma.co.kr */' 스크립트 1개 추가: wma.co.kr/en, /jp, /cn 접속 시 global.wma.co.kr/en/, /jp/, /cn/로 이동
- 되돌리기: 아임웹 > SEO > Header Code에서 그 <script> 블록만 삭제 후 저장
- 아임웹 메뉴(EN·JP·CN)와 옛 페이지 자체는 건드리지 않음

# 검색 등록 (2026-12-03 19시)
- 구글 서치콘솔(wemakea.ads): sitemap.xml 다시 제출 → 52개 주소 읽힘
- Bing 웹마스터(wma.co.kr과 같은 계정): global.wma.co.kr 추가, 메타 태그(msvalidate.01)로 인증, sitemap.xml 제출. 인증 태그는 모든 페이지 <head>에 있음 — 지우면 인증 풀림
- 네이버 서치어드바이저: 이 브라우저로는 열 수 없음. 이미 등록한 사이트맵을 네이버가 주기적으로 다시 읽음
- 옛 아임웹 /en·/jp·/cn: 확인해 보니 이미 noindex,nofollow, 아임웹 사이트맵에도 없음, 구글 미등록 → 손대지 않음

## 2026-12-04 글로벌 첫 화면·로고
- 루트(global.wma.co.kr/) 원래값: 브라우저 언어로 /en·/jp·/tw·/cn·wma.co.kr로 자동 이동하는 noindex 리다이렉트 페이지 → 배경 영상(KME용 '2608_위메이커 홈페이지 v3.mp4' 압축본) + 언어 선택 랜딩으로 교체, 색인 허용, sitemap에 루트 추가, 각 언어 x-default를 루트로 변경. 404.html은 기존 리다이렉트 유지.
- 영상: video/hero-1280.mp4(PC, 약 8.3MB)·hero-854.mp4(모바일, 약 4.5MB), 무음·반복, 포스터 img/hero-poster.webp.
- 로고 원래값: img/logo.png(아임웹 CDN에서 받은 흰 배경 포함 PNG, 다크모드에서 색 반전 필터) → 구글 드라이브 '위메이커 BI 로고 (PNG 원본)'의 wemakea_logo_en_black/white.png(투명 여백만 잘라 640px)로 교체, 다크모드는 흰색 PNG로 바꿔 보여줌. 높이 28→40px.
- 12/4 12시: 언어별 홈(/en·/jp·/tw·/cn) 첫 화면 원래값: 대표 사진 1장(en C075, jp C065, tw F014, cn C031)+사진 설명 → 같은 KME 영상 롤링(무음·반복·정지 버튼)으로 교체. 대표 사진은 공유 미리보기(og:image)로만 남김.
- 12/4 12:20: 영상 화질 개선 — 자체 압축 mp4(video/ 폴더) 삭제, wma.co.kr과 같은 Vimeo 영상(1221992054 "2608_위메이커 홈페이지", background 모드) 임베드로 교체.
- 12/4 12:10: 상훈 결정으로 루트 언어 선택 랜딩은 없앰 → global.wma.co.kr(및 없는 주소 404)은 언어 상관없이 바로 /en/(영문 홈, 영상 롤링)으로 이동. 일문·번체·간체는 영문 홈 상단 언어 버튼으로 전환. sitemap 루트 제외(52개), x-default는 /en/.
- 12/4 21:35: 글로벌 규정 반영 — 색 원래값: 민트(#b8f5d0) 사실 띠·버튼, 회색 여러 단계 → #000·#212121·#525252·#F6F6F6·#FFF만 사용(사실 띠는 #F6F6F6/다크 #212121, 버튼은 흰 바탕 검정 글씨). ISO 사실 칸 원래값: 제목 'ISO 9001 · 14001 · 45001'(큰 글씨로 줄바꿈) → 제목 'ISO certified/ISO認証/ISO 認證/ISO 认证', 번호는 설명 줄로.
- 12/4 21:50: 일문·번체·간체 사실 칸 설명을 일부러 2줄로 정리(줄마다 끊어 넣고 줄 안에서는 안 꺾이게), 3번째 칸 제목 원래값 '国際会議企画業/國際會議企劃業/国际会议策划业' → 'PCO登録/PCO 登記/PCO 资质'(설명과 중복 제거). 사실 칸 배치는 넓은 화면 4칸 → 중간 2×2 → 휴대폰 1칸.
- 12/4 22:10: 영문 사실 칸도 일부러 2줄로 정리(원래값: 한 문장이 칸 폭에 따라 아무 데서나 꺾임) — Planning, design, video / and on-site, one team · Offices in Seoul and Busan / Events across Korea · International Conference Planner / General travel agency · ISO 9001 · 14001 · 45001 / Quality, environment, safety.
