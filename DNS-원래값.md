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
