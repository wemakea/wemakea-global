#!/usr/bin/env python3
"""Builds wemakea.com/en, /jp, /tw, /cn from one template.
Run: python3 build.py   (PREVIEW=1 adds noindex for the review stage)"""
import html, json, os, re

PREVIEW = os.environ.get("PREVIEW", "0") == "1"
CDN = "https://cdn.imweb.me/thumbnail/"  # source only; pages use ../img/
LOGO_SRC = "https://global.wma.co.kr/img/logo-black.png"
LOGO = "../img/"
SITE = "https://global.wma.co.kr"
LASTMOD = "2026-12-23"

IMG = {
 "C075":"20260903/054476f0cae7b.jpg","C029-1":"20250410/c22d5a409e5dc.jpg","C052":"20260409/940845e6765be.jpg",
 "F015":"20260330/384d7938637c3.jpg","C015":"20250410/bef18205fc1f7.jpg","C011":"20250429/706bab0d0365a.jpg",
 "C019-1":"20250410/60363e5cbb2d6.jpg","C045":"20251119/8f9646ca41127.jpg","C047":"20260327/8098e7291405b.jpg",
 "C076":"20260904/72a64ac6db59f.jpg","F014":"20260330/a27956e005d73.jpg","C032":"20250415/a1097d09dc93a.jpg",
 "C065":"20260327/189e61f2c8984.jpg","C031":"20250410/4d238fcbfc52a.jpg","C071":"20260903/408c87fcbacd7.jpg",
 "E007":"20250407/ee51b4593d7d9.jpg","E021":"20250527/a0b8cef11371c.jpg","E033":"20260330/c0d8898dd495f.jpg",
 "C055":"20260327/3e0157f85a713.jpg","C070":"20260903/a7da70f17b59e.jpg","E008":"20250404/4ef59dff00c46.jpg",
 "C018":"20250410/ee9d20a42fdb2.jpg","F019":"20260914/ecbbecf21d6c8.jpg","F020":"20260914/5348b614233d0.jpg",
 "C048":"20260327/b694f674a9be7.jpg","E031":"20251120/da12c38a553b8.jpg","F007":"20250410/6aaebe0599dd2.jpg",
 "F010-1":"20250410/822aac33081c0.jpg","F017":"20260330/011699e075b9f.jpg","C001":"20250410/e781975ffdd9e.jpg",
 "E020":"20250526/cb0e1494aa791.jpg","C053":"20260409/a4d94fba1e169.jpg","C013":"20250410/8f5cf3e4c0dfd.jpg",
 "E026":"20250924/bf5a23adcf572.jpg","C006":"20250410/72dcc1d65603b.jpg",
}

LANGS = {
"en": dict(
  lang="en", hreflang="en", font='system-ui,-apple-system,"Segoe UI",Roboto,Arial',
  title="WE MAKE A | Event Agency, PCO & DMC in Korea",
  desc="WE MAKE A Co., Ltd. is a Korean PCO, PEO and DMC with offices in Seoul and Busan, planning and running corporate events, conferences, festivals, pop-up stores and event videos fully in-house.",
  name="WE MAKE A Co., Ltd.",
  nav=["Services","Work","About","Contact"], hero="C075", cap="Milliken Carpet-Tile Asia Dealers",
  h1="Your events in Korea, from concept to completion.",
  lead="WE MAKE A is a Korea-based professional conference organizer (PCO), exhibition organizer (PEO) and destination management company (DMC) with offices in Seoul and Busan. Our own team plans, designs, films and runs corporate events, conferences, festivals and pop-up stores across Korea, for global brands and public institutions alike.",
  cta="Talk to us about your event",
  facts=[("In-house","Planning, design, video\nand on-site, one team"),
         ("Nationwide","Offices in Seoul and Busan\nEvents across Korea"),
         ("Registered in Korea","Professional Conference Organizer (PCO)\nComprehensive travel agency"),
         ("ISO certified","ISO 9001 · 14001 · 45001\nQuality, environment, safety")],
  svc_h="What we do",
  svc_lead="A single point of contact from initial planning to post-event reporting. With our producers, designers and video team working together in-house, what is planned is what appears on the day.",
  svc=[("Corporate events for global brands","Launches, dealer and partner meetings, town halls, gala dinners and family days for international companies in Korea."),
       ("Conferences and forums","International meetings, business forums, seminars and networking receptions, with registration and protocol."),
       ("Ceremonies","Openings, groundbreakings, anniversaries, award ceremonies and commencements."),
       ("Pop-up stores and exhibitions","Brand pop-ups and expo booths, from 2D and 3D space design to build and staffing."),
       ("Event video","Highlight films, live streaming and corporate videos shot by our own crew.")],
  work_h="Selected work",
  work=[("C075","Milliken Carpet-Tile Asia Dealers","Asia dealer meeting"),
        ("C052","BAT Korea Launch Event","Facility launch ceremony"),
        ("C029-1","BAT Korea OLG Dinner","Corporate dinner"),
        ("C015","APMEA North Town Hall","Corporate town hall"),
        ("C045","KR Night, Korean Register","Networking night"),
        ("C019-1","FSC Korea Business Forum 2024","Business forum"),
        ("E007","Jellycat Pop-up at Starfield","Brand pop-up store"),
        ("C047","TEDx Seoul Crossover","Talk event"),
        ("C076","UST 2026 Fall Commencement","Commencement ceremony"),
        ("C032","Surplus Global Semiconductor Cluster","Completion ceremony"),
        ("C065","32nd Korea Gas Safety Awards","National award ceremony"),
        ("F014","Global Pyeongtaek Festival 2025","International exchange festival")],
  steps_h="How we work",
  steps=[("Brief","Purpose, date, budget, venue and guests."),("Proposal","Concept, programme, key visual and quotation."),
         ("Production","Talent booking, printing, stage, equipment and safety plan."),("On site","Setup, rehearsals, event operations and filming."),
         ("Wrap-up","Dismantling, post-event report, and delivery of photos and video.")],
  about_h="About WE MAKE A",
  about="Founded in 2018 and incorporated in 2024. We run events across Korea for global brands, public agencies and universities. Our slogan says it plainly: we can make a difference.",
  creds=["Registered in Korea as an international conference planning business (PCO) and a comprehensive travel agency",
         "ISO 9001, ISO 14001, ISO 45001 certified",
         "Certified Venture Enterprise (Innovation Growth Category), industrial design firm, in-house R&D center",
         "2026 Korea Public PR Awards, Excellence Award",
         "Selected as a 2025 Busan Service Champion",
         "Member of KAPCO, Korea MICE Association and Busan MICE Alliance"],
  contact_h="Planning an event in Korea?",
  contact="Send us the date, city, number of guests and what you have in mind. We will get back to you by email.",
  dl=[("Email","we@wma.co.kr"),("Phone","+82 10 2962 2457"),
      ("Busan HQ","668 Jungang-daero, #407, Busanjin-gu, Busan"),("Seoul","12 Teheran-ro 70-gil, #402, Gangnam-gu, Seoul")],
  foot="Business reg. 298-87-03022",
),
"jp": dict(
  lang="ja", hreflang="ja", font='"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic UI","Yu Gothic",Meiryo,system-ui',
  title="WE MAKE A（ウィメイカー）| 韓国のイベント会社・PCO",
  desc="WE MAKE A（ウィメイカー）は韓国のイベント会社です。企業イベント、式典、国際会議、ポップアップストアの企画から映像制作、当日運営まで自社チームで行います。",
  name="WE MAKE A Co., Ltd.（ウィメイカー）",
  nav=["サービス","実績","会社概要","お問い合わせ"], hero="C065", cap="第32回 韓国ガス安全大賞 授賞式",
  h1="韓国でのイベントを、企画から運営・事後報告まで。",
  lead="WE MAKE A（ウィメイカー）はソウルと釜山に拠点を置く国際会議運営会社（PCO）・現地手配会社（DMC）です。韓国全土で企業イベント、式典、会議、ポップアップストアを自社チームで企画・制作・運営しています。",
  cta="イベントのご相談はこちら",
  facts=[("自社一貫体制","企画・デザイン・映像・現場運営を\n一つのチームで"),
         ("全国対応","ソウル・釜山に拠点\n韓国全土で実施"),
         ("韓国で正式登録","国際会議企画業（PCO）\n総合旅行業"),
         ("ISO認証","ISO 9001・14001・45001\n品質・環境・労働安全衛生")],
  svc_h="サービス",
  svc_lead="初回のご相談から実施報告まで、一つの窓口で対応いたします。デザインと映像のチームも社内にいるため、企画意図を共有し、当日の会場づくりや運営に一貫して反映します。",
  svc=[("企業イベント","新製品発表会、販売代理店・取引先向け会議、周年記念式典、懇親会。"),
       ("式典・授賞式","竣工式、開所式、授賞式、学位授与式など、進行の正確さが求められる式典。"),
       ("会議・フォーラム","国際会議、ビジネスフォーラム、セミナー、交流会。受付から来賓対応・式典運営まで対応。"),
       ("ポップアップ・展示","ブランドのポップアップストア、展示ブースの空間デザインから施工・運営まで。"),
       ("イベント映像","ハイライト映像、ライブ配信、企業PR映像を自社の映像制作チームが制作。")],
  work_h="主な実績",
  work=[("E021","リンナイコリア × 永宗島サンセットマラソン","スポーツイベント"),
        ("E033","リンナイコリア 青年の日ブース","展示ブース"),
        ("C075","Milliken Carpet-Tile Asia Dealers","アジア代理店ミーティング"),
        ("C055","大同 協力会社 Partnership Day","協力会社ミーティング"),
        ("C045","韓国船級協会 KR Night","交流会"),
        ("C065","第32回 韓国ガス安全大賞","授賞式"),
        ("C076","UST 2026 秋季学位授与式","学位授与式"),
        ("C032","サープラスグローバル 半導体クラスター","竣工式"),
        ("C013","KORAIL流通 創立20周年","周年記念式典"),
        ("E008","釜山市 都市ブランド ポップアップストア","ポップアップストア"),
        ("C018","BUSAN BEER NIGHT","交流イベント"),
        ("F019","オーシャンハーモニー音楽会","コンサート")],
  steps_h="進め方",
  steps=[("ヒアリング","目的、日程、予算、会場、参加者。"),("ご提案","コンセプト、プログラム、キービジュアル、お見積り。"),
         ("準備・制作","出演者、印刷物、ステージ、機材、安全管理計画。"),("当日運営","設営、リハーサル、進行、撮影。"),
         ("報告","撤収、結果報告、写真・映像の納品。")],
  about_h="会社概要",
  about="2018年に創業し、2024年に法人化しました。公共機関、大学、グローバル企業のイベントを韓国全土で手がけています。スローガンは we can make a difference.",
  creds=["韓国の国際会議企画業（PCO）・総合旅行業 登録事業者",
         "ISO 9001・ISO 14001・ISO 45001 認証",
         "韓国ベンチャー企業認定（革新成長型）・産業デザイン専門会社・企業付設研究所",
         "2026年 大韓民国公共PR大賞 優秀賞 受賞",
         "2025年 釜山市サービス産業優良企業に選定",
         "韓国PCO協会（KAPCO）・韓国MICE協会・釜山MICEアライアンス 会員"],
  contact_h="韓国でのイベントをご検討中ですか？",
  contact="日程、都市、人数、ご希望の内容をお送りください。担当者よりメールにてご返信いたします。",
  dl=[("メール","we@wma.co.kr"),("電話","+82 10 2962 2457"),
      ("釜山本社","釜山広域市 釜山鎮区 中央大路668, 407号"),("ソウル支社","ソウル特別市 江南区 テヘラン路70ギル12, 402号")],
  foot="事業者登録番号 298-87-03022",
),
"tw": dict(
  lang="zh-Hant-TW", hreflang="zh-Hant-TW", font='"PingFang TC","Microsoft JhengHei","Noto Sans TC",system-ui',
  title="維美創 WE MAKE A | 韓國活動企劃・獎勵旅遊・PCO",
  desc="維美創 WE MAKE A 是韓國的活動企劃公司，提供企業活動、企業獎勵旅遊與團體活動、節慶、快閃店與影像製作，從企劃到現場執行一站式服務。",
  name="維美創 WE MAKE A Co., Ltd.",
  nav=["服務","案例","關於我們","聯絡我們"], hero="F014", cap="2025 全球平澤國際交流節",
  h1="在韓國舉辦活動，從企劃到執行，由我們全程服務。",
  lead="維美創 WE MAKE A 是以首爾、釜山為據點的 PCO・DMC，活動遍及全韓國。企業活動、企業獎勵旅遊與團體活動、節慶、演出活動與快閃店，由專業自有團隊全程負責企劃、設計、影像與現場執行。",
  cta="洽詢活動",
  facts=[("一站式服務","企劃、設計、影像、現場執行\n同一團隊完成"),
         ("韓國全境服務","首爾・釜山據點\n活動遍及全韓國"),
         ("韓國正式登記","國際會議籌辦業（PCO）\n綜合旅行業"),
         ("ISO 認證","ISO 9001・14001・45001\n品質、環境、職業安全衛生")],
  svc_h="服務項目",
  svc_lead="從第一次洽詢到結案報告，只需一個窗口。設計與影像團隊皆為自有團隊，確保企劃理念能完整融入活動現場。",
  svc=[("獎勵旅遊・團體活動","為赴韓企業團體安排迎賓晚宴、團隊凝聚活動（Team Building）、主題派對與在地體驗。"),
       ("節慶・演出活動","城市節慶、音樂會、運動賽事活動，含藝人邀請與舞台製作。"),
       ("企業活動・典禮","發表會、週年慶典、頒獎典禮、開幕與竣工典禮。"),
       ("快閃店・展覽","品牌快閃店與展覽攤位，從空間設計到施工與營運。"),
       ("活動影像","精華影片、直播與企業宣傳影片，由自家團隊拍攝。")],
  work_h="精選案例",
  work=[("C018","BUSAN BEER NIGHT","交流派對"),
        ("F019","Ocean Harmony 音樂會","音樂會"),
        ("E008","釜山市城市品牌快閃店","快閃店"),
        ("E007","Jellycat 快閃店 × Starfield","品牌快閃店"),
        ("E031","媒體藝術展「田浦時代」","展覽"),
        ("F007","樂天巨人「棒球王，Marines!」","棒球主題活動"),
        ("F010-1","樂天巨人 Born to Be 大賽","棒球主題活動"),
        ("F014","2025 全球平澤國際交流節","國際交流節慶"),
        ("F017","大成能源 團結大會","團隊凝聚活動"),
        ("F015","BAT Korea 智異山登頂","團隊凝聚活動"),
        ("E026","GOLDEN SEASON : GYEONGNAM","地方觀光推廣"),
        ("C001","韓國觀光公社 觀光Dure","觀光活動")],
  steps_h="合作流程",
  steps=[("需求確認","目的、日期、預算、場地與人數。"),("提案","概念、流程、主視覺與報價。"),
         ("籌備製作","演出、印刷、舞台、設備與安全計畫。"),("現場執行","佈置、彩排、活動進行與拍攝。"),
         ("結案","撤場、結案報告、照片與影片交付。")],
  about_h="關於維美創",
  about="2018 年創立，2024 年完成公司法人設立。我們在全韓國為公部門、大學與國際品牌執行活動。我們的標語是 we can make a difference.",
  creds=["依法於韓國完成國際會議籌辦業（PCO）及綜合旅行業登記",
         "ISO 9001・ISO 14001・ISO 45001 認證",
         "韓國認證創新型企業（創新成長類型）・產業設計專業公司・企業附設研發中心",
         "榮獲 2026 韓國公共公關大獎 優秀獎",
         "2025 年獲選釜山市服務業優良企業",
         "韓國 PCO 協會（KAPCO）・韓國 MICE 協會・釜山 MICE 聯盟 會員"],
  contact_h="計畫來韓國辦活動嗎？",
  contact="請告訴我們日期、城市、人數與需求，我們會以電子郵件回覆。",
  dl=[("電子郵件","we@wma.co.kr"),("電話","+82 10 2962 2457"),
      ("釜山總部","釜山廣域市 釜山鎮區 中央大路 668, 407號"),("首爾分公司","首爾特別市 江南區 德黑蘭路 70街 12, 402號")],
  foot="營業登記號碼 298-87-03022",
),
"cn": dict(
  lang="zh-Hans-CN", hreflang="zh-Hans-CN", font='"PingFang SC","Microsoft YaHei","Noto Sans SC",system-ui',
  title="维美创 WE MAKE A | 韩国活动策划・会奖・PCO公司",
  desc="维美创 WE MAKE A 是韩国的活动策划公司，提供韩国入境 MICE、会奖旅游、大型典礼、演出与活动执行一站式服务。",
  name="维美创 WE MAKE A Co., Ltd.",
  nav=["服务","案例","关于我们","联系我们"], hero="C031", cap="海洋警察节纪念仪式",
  h1="韩国入境会奖旅游（MICE）与活动执行，一站式服务",
  lead="维美创 WE MAKE A 是在首尔和釜山设有办公室的专业会议组织机构（PCO）及目的地管理公司（DMC），活动覆盖韩国全境。从入境团组的会议、颁奖、晚宴到大型典礼与演出，策划、设计、视频制作与现场执行全部由自有团队完成。",
  cta="咨询活动",
  facts=[("一站式服务","策划、设计、视频、现场执行\n同一团队完成"),
         ("韩国全境服务","首尔・釜山设有办公室\n覆盖韩国全境"),
         ("韩国正式注册","国际会议策划业（PCO）\n综合旅行业"),
         ("ISO 认证","ISO 9001・14001・45001\n质量、环境、职业健康安全")],
  svc_h="服务内容",
  svc_lead="从首次咨询到总结报告，只需一个对接窗口。项目策划、设计与视频制作团队内部协同，确保策划方案在活动现场得到有效落实。",
  svc=[("会奖旅游・入境团组","会议、颁奖典礼、欢迎晚宴、团队建设，并可协调地接服务。"),
       ("大型典礼","政府与公共机构纪念仪式、颁奖典礼、开幕式、竣工仪式。"),
       ("演出・节庆","音乐会、城市节庆、主题派对，包括艺人邀请与舞台制作。"),
       ("快闪店・展览","品牌快闪店与展位，从空间设计到搭建与运营。"),
       ("活动视频","精彩集锦、直播与企业宣传片，由自有团队拍摄。")],
  work_h="项目案例",
  work=[("C031","海洋警察节纪念仪式","国家纪念仪式"),
        ("C065","第32届韩国燃气安全大奖","颁奖典礼"),
        ("C076","UST 2026 秋季学位授予仪式","学位授予仪式"),
        ("C013","韩国铁道流通 成立20周年","周年庆典"),
        ("F019","Ocean Harmony 音乐会","音乐会"),
        ("C018","BUSAN BEER NIGHT","交流派对"),
        ("F014","2025 全球平泽国际交流节","国际交流节庆"),
        ("C052","BAT Korea CBN 启用仪式","设施启用仪式"),
        ("C075","Milliken Carpet-Tile Asia Dealers","亚洲经销商大会"),
        ("C045","韩国船级社 KR Night","交流晚宴"),
        ("E008","釜山市城市品牌快闪店","快闪店"),
        ("C032","Surplus Global 半导体产业园","竣工仪式")],
  steps_h="合作流程",
  steps=[("需求沟通","目的、日期、预算、场地与人数。"),("方案策划与提交","概念、流程、主视觉与报价。"),
         ("筹备制作","演出、印刷、舞台、设备与安全方案。"),("现场执行","搭建、彩排、活动执行与拍摄。"),
         ("总结","撤场、总结报告、照片与视频交付。")],
  about_h="关于维美创",
  about="2018 年创立，2024 年完成公司法人注册。我们在韩国全境为政府机构、大学与国际品牌执行活动。我们的口号是 we can make a difference.",
  creds=["在韩国依法登记的国际会议策划业（PCO）及综合旅行社",
         "ISO 9001・ISO 14001・ISO 45001 认证",
         "韩国认证创新型企业（创新成长类）・工业设计专业公司・企业附设研发中心",
         "荣获 2026 韩国公共公关大奖 优秀奖",
         "2025 年入选釜山市服务业优质企业",
         "韩国 PCO 协会（KAPCO）・韩国 MICE 协会・釜山 MICE 联盟 会员"],
  contact_h="计划来韩国举办活动？",
  contact="请告诉我们日期、城市、人数与需求，我们会通过电子邮件回复。",
  dl=[("电子邮箱","we@wma.co.kr"),("电话","+82 10 2962 2457"),
      ("釜山总部","釜山广域市 釜山镇区 中央大路 668, 407号"),("首尔分公司","首尔特别市 江南区 德黑兰路 70街 12, 402号")],
  foot="韩国营业登记号码 298-87-03022",
),
}
LANG_LABEL = [("en","EN"),("jp","日本語"),("tw","繁體中文"),("cn","简体中文")]

WORK = {k: v for k, v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "work.json"))).items() if not k.startswith("_")}
STYLE = open(os.path.join(os.path.dirname(__file__), "style.css")).read()
e = html.escape

def page(code, d):
    alts = "\n".join(f'<link rel="alternate" hreflang="{LANGS[c]["hreflang"]}" href="{SITE}/{c}/">' for c, _ in LANG_LABEL)
    alts += f'\n<link rel="alternate" hreflang="ko" href="https://wma.co.kr/">\n<link rel="alternate" hreflang="x-default" href="{SITE}/en/">'
    ld = {"@context":"https://schema.org","@type":"Organization","@id":"https://wma.co.kr/#organization",
          "name":d["name"],"alternateName":["WE MAKE A Co., Ltd.","WEMAKEA","위메이커","주식회사 위메이커","维美创","維美創"],
          "url":f"{SITE}/{code}/","sameAs":["https://wma.co.kr/","https://www.linkedin.com/company/wemakea"],"logo":LOGO_SRC,"email":"we@wma.co.kr",
          "telephone":"+82-10-2962-2457","foundingDate":"2018-11","areaServed":"KR","slogan":"we can make a difference.",
          "address":{"@type":"PostalAddress","streetAddress":"668 Jungang-daero, #407, Busanjin-gu","addressLocality":"Busan","addressCountry":"KR"}}
    nav = "".join(f'<a href="#{a}">{e(t)}</a>' for a, t in zip(["services","work","about","contact"], d["nav"]))
    lang = "".join(f'<a href="../{c}/"{" aria-current=\"page\"" if c==code else ""}>{e(l)}</a>' for c, l in LANG_LABEL)
    lang += '<a href="https://wma.co.kr/" lang="ko">한국어</a>'
    facts = "".join("<div><b>" + e(a) + "</b><span>" + "".join(f"<i>{e(x)}</i>" for x in b_.split("\n")) + "</span></div>" for a, b_ in d["facts"])
    svc = "".join(f"<li><h3>{e(a)}</h3><p>{e(b)}</p></li>" for a, b in d["svc"])
    def card(i, t, s):
        img = f'<img loading="lazy" decoding="async" width="800" height="600" src="../img/{i}.webp" alt="{e(t)}">'
        cap = f'<figcaption><b>{e(t)}</b><span>{e(s)}</span></figcaption>'
        if code in WORK.get(i, {}):
            return f'<figure class="card"><a href="work/{i.lower()}/">{img}{cap}</a></figure>'
        return f'<figure class="card">{img}{cap}</figure>'
    work = "".join(card(i, t, s) for i, t, s in d["work"])
    steps = "".join(f"<div><h3>{n}. {e(a)}</h3><p>{e(b)}</p></div>" for n, (a, b) in enumerate(d["steps"], 1))
    creds = "".join(f"<li>{e(c)}</li>" for c in d["creds"])
    dl = "".join(f'<dt>{e(a)}</dt><dd{" class=\"wrapok\"" if i>1 else ""}>{e(b)}</dd>' for i, (a, b) in enumerate(d["dl"]))
    style = STYLE.replace("__FONT__", d["font"])
    robots = '<meta name="robots" content="noindex">\n' if PREVIEW else ""
    return f"""<!DOCTYPE html>
<html lang="{d['lang']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="naver-site-verification" content="81dca46389af91e035c1e5067e0186dd542d0600" />
<meta name="msvalidate.01" content="9AF82D3B6FDCC22BD001A79FAB5E3D43" />
{robots}<title>{e(d['title'])}</title>
<meta name="description" content="{e(d['desc'])}">
<link rel="canonical" href="{SITE}/{code}/">
{alts}
<meta property="og:title" content="{e(d['title'])}">
<meta property="og:description" content="{e(d['desc'])}">
<meta property="og:image" content="{SITE}/img/{d['hero']}-hero.webp">
<link rel="preload" as="image" href="../img/hero-poster.webp" fetchpriority="high">
<link rel="preconnect" href="https://player.vimeo.com"><link rel="preconnect" href="https://vod-adaptive-ak.vimeocdn.com">
<link rel="preload" as="font" type="font/woff2" href="../fonts/space-grotesk-latin-700-normal.woff2" crossorigin>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
{style}
</head>
<body>
<header class="top"><div class="wrap">
<a href="#top" class="brand"><img class="logo lb" src="{LOGO}logo-black.png" width="82" height="40" alt="WE MAKE A"><img class="logo lw" src="{LOGO}logo-white.png" width="82" height="40" alt="" aria-hidden="true"></a>
<nav class="nav">{nav}</nav>
<div class="lang">{lang}</div>
</div></header>
<main id="top">
<section class="hero">
<div class="hvw" aria-hidden="true"><img src="../img/hero-poster.webp" width="1280" height="720" alt="" fetchpriority="high"><iframe id="hv" src="https://player.vimeo.com/video/1221992054?background=1&amp;autoplay=1&amp;loop=1&amp;muted=1&amp;autopause=0&amp;dnt=1" title="WE MAKE A showreel" allow="autoplay; fullscreen; picture-in-picture" tabindex="-1" loading="eager"></iframe></div>
<button class="vbtn" id="vbtn" type="button" aria-label="Pause video">❚❚</button>
<div class="in"><h1>{e(d['h1'])}</h1><p>{e(d['lead'])}</p><a class="btn" href="#contact">{e(d['cta'])}</a></div>
</section>
<section class="facts band"><div class="wrap">{facts}</div></section>
<section class="band" id="services"><div class="wrap svc">
<div><h2>{e(d['svc_h'])}</h2><p class="lead">{e(d['svc_lead'])}</p></div>
<ul class="list">{svc}</ul>
</div></section>
<section class="band" id="work" style="padding-top:0"><div class="wrap"><h2>{e(d['work_h'])}</h2><div class="work">{work}</div></div></section>
<section class="band" style="padding-top:0"><div class="wrap"><h2>{e(d['steps_h'])}</h2><div class="steps">{steps}</div></div></section>
<section class="band creds" id="about"><div class="wrap"><h2>{e(d['about_h'])}</h2><p class="about">{e(d['about'])}</p><ul>{creds}</ul></div></section>
<section class="band contact" id="contact"><div class="wrap">
<div><h2>{e(d['contact_h'])}</h2><p>{e(d['contact'])}</p>{contact_btns(code)}</div>
<dl>{dl}</dl>
</div></section>
</main>
<footer><div class="wrap"><span>© WE MAKE A Co., Ltd. · {e(d['foot'])}</span><span>we can make a difference.</span></div></footer>
<script>(function(){{var f=document.getElementById("hv"),w=f&&f.parentNode,b=document.getElementById("vbtn"),p=0;if(!f)return;function fit(){{var W=w.clientWidth,H=w.clientHeight,x=Math.max(W,H*16/9);f.style.width=x+"px";f.style.height=(x*9/16)+"px"}}fit();addEventListener("resize",fit);function cmd(m){{f.contentWindow.postMessage(JSON.stringify({{method:m}}),"https://player.vimeo.com")}}function s(){{b.textContent=p?"▶":"❚❚";b.setAttribute("aria-label",p?"Play video":"Pause video")}}var c=navigator.connection;if((window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)||(c&&c.saveData)){{f.addEventListener("load",function(){{cmd("pause")}});p=1;s()}}b.addEventListener("click",function(){{p=!p;cmd(p?"pause":"play");s()}})}})();</script>
</body>
</html>
"""

# 문의 버튼: 메일은 공통, 그 밖의 창구는 언어별. qr = (이미지, 안내 문구)
CONTACT = {
 "en": dict(links=[("WhatsApp", "https://wa.me/821029622457"), ("LinkedIn", "https://www.linkedin.com/in/sanghun-lee-wemakea/")]),
 "jp": dict(links=[("LINE", "https://line.me/ti/p/j8ke5rWX8a")], qr=("qr-line.png", "LINEで友だち追加")),
 "tw": dict(links=[("LINE", "https://line.me/ti/p/j8ke5rWX8a")], qr=("qr-line.png", "掃描 QR Code 加入 LINE 好友")),
 "cn": dict(links=[], qr=("qr-wechat.png", "微信扫一扫，添加好友")),
}
def contact_btns(code, img="../img/"):
    c = CONTACT.get(code, {})
    extra = "".join(f'<a class="btn ghost" href="{u}" target="_blank" rel="noopener">{e(t)}</a>' for t, u in c.get("links", []))
    qr = ""
    if c.get("qr"):
        f, cap = c["qr"]
        qr = f'<figure class="qr"><img src="{img}{f}" width="132" height="132" alt="{e(cap)}" loading="lazy"><figcaption>{e(cap)}</figcaption></figure>'
    return f'<div class="btns"><a class="btn" href="mailto:we@wma.co.kr">we@wma.co.kr</a>{extra}</div>{qr}'

CASE_L = {
 "en": dict(back="All work", client="Client", year="Year", venue="Venue", works="What we did", more="More work", cta_h="Planning something similar in Korea?", cta="Tell us the date, city and number of guests. We will get back to you by email."),
 "jp": dict(back="実績一覧", client="クライアント", year="実施年", venue="会場", works="担当業務", more="その他の実績", cta_h="韓国で同じようなイベントをご検討ですか？", cta="日程、都市、人数をお知らせください。担当者よりメールにてご返信いたします。"),
 "tw": dict(back="全部案例", client="客戶", year="年份", venue="地點", works="執行項目", more="更多案例", cta_h="正在韓國籌劃類似的活動嗎？", cta="請告訴我們日期、城市與人數，我們將以電子郵件回覆。"),
 "cn": dict(back="全部案例", client="客户", year="年份", venue="地点", works="执行内容", more="更多案例", cta_h="正在韩国筹划类似的活动吗？", cta="请告诉我们日期、城市与人数，我们将通过电子邮件回复。"),
}

def case(code, d, i):
    w = WORK[i][code]; L = CASE_L[code]
    url = f"{SITE}/{code}/work/{i.lower()}/"
    photos = "".join(f'<img loading="{"eager" if n == 1 else "lazy"}" decoding="async" src="../../../img/w/{i}-{n}.webp" alt="{e(w["title"])} {n}">' for n in range(1, len(WORK[i]["photos"]) + 1))
    works = "".join(f"<li>{e(x)}</li>" for x in w["works"])
    others = [x for x in d["work"] if x[0] != i and code in WORK.get(x[0], {})][:3]
    more = "".join(f'<figure class="card"><a href="../{o[0].lower()}/"><img loading="lazy" decoding="async" width="800" height="600" src="../../../img/{o[0]}.webp" alt="{e(o[1])}"><figcaption><b>{e(o[1])}</b><span>{e(o[2])}</span></figcaption></a></figure>' for o in others)
    alts = "".join(f'<link rel="alternate" hreflang="{LANGS[c]["hreflang"]}" href="{SITE}/{c}/work/{i.lower()}/">' for c in LANGS if c in WORK[i])
    ld = {"@context":"https://schema.org","@type":"CreativeWork","name":w["title"],"description":w["sub"],"dateCreated":w["year"],
          "locationCreated":{"@type":"Place","name":w["venue"]},"creator":{"@id":"https://wma.co.kr/#organization","@type":"Organization","name":"WE MAKE A Co., Ltd."},
          "image":f"{SITE}/img/w/{i}-1.webp","url":url,"inLanguage":d["hreflang"]}
    lang = "".join(f'<a href="../../../{c}/"{" aria-current=\"page\"" if c==code else ""}>{e(l)}</a>' for c, l in LANG_LABEL) + '<a href="https://wma.co.kr/" lang="ko">한국어</a>'
    nav = "".join(f'<a href="../../#{a}">{e(t)}</a>' for a, t in zip(["services","work","about","contact"], d["nav"]))
    style = STYLE.replace("__FONT__", d["font"]).replace("../fonts/", "../../../fonts/")
    return f"""<!DOCTYPE html>
<html lang="{d['lang']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(w['title'])} | WE MAKE A</title>
<meta name="description" content="{e(w['sub'] + '. ' + w['body'][:120])}">
<link rel="canonical" href="{url}">
{alts}
<meta property="og:title" content="{e(w['title'])} | WE MAKE A">
<meta property="og:image" content="{SITE}/img/w/{i}-1.webp">
<link rel="preload" as="image" href="../../../img/w/{i}-1.webp" fetchpriority="high">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
{style}
</head>
<body>
<header class="top"><div class="wrap">
<a href="../../" class="brand"><img class="logo lb" src="../../../img/logo-black.png" width="82" height="40" alt="WE MAKE A"><img class="logo lw" src="../../../img/logo-white.png" width="82" height="40" alt="" aria-hidden="true"></a>
<nav class="nav">{nav}</nav>
<div class="lang">{lang}</div>
</div></header>
<main class="case">
<section class="band"><div class="wrap">
<a class="back" href="../../#work">← {e(L['back'])}</a>
<h1>{e(w['title'])}</h1>
<p class="sub">{e(w['sub'])}</p>
<dl class="meta"><div><dt>{e(L['client'])}</dt><dd>{e(w['client'])}</dd></div><div><dt>{e(L['year'])}</dt><dd>{e(w['year'])}</dd></div><div><dt>{e(L['venue'])}</dt><dd>{e(w['venue'])}</dd></div></dl>
<div class="gallery">{photos}</div>
<div class="casebody"><p>{e(w['body'])}</p><div><h2>{e(L['works'])}</h2><ul>{works}</ul></div></div>
</div></section>
<section class="band" style="padding-top:0"><div class="wrap"><h2>{e(L['more'])}</h2><div class="work">{more}</div></div></section>
<section class="band contact"><div class="wrap"><div><h2>{e(L['cta_h'])}</h2><p>{e(L['cta'])}</p>{contact_btns(code, "../../../img/")}</div>
<dl><dt>{e(d['dl'][0][0])}</dt><dd>we@wma.co.kr</dd><dt>{e(d['dl'][1][0])}</dt><dd>+82 10 2962 2457</dd></dl></div></section>
</main>
<footer><div class="wrap"><span>© WE MAKE A Co., Ltd. · {e(d['foot'])}</span><span>we can make a difference.</span></div></footer>
</body>
</html>
"""

if __name__ == "__main__":
    base = os.path.dirname(os.path.abspath(__file__))
    urls = []
    for code, d in LANGS.items():
        for i, _, _ in d["work"]:
            assert i in IMG, i
        os.makedirs(os.path.join(base, code), exist_ok=True)
        open(os.path.join(base, code, "index.html"), "w").write(page(code, d))
        urls.append((f"{SITE}/{code}/", None))
        for i, _, _ in d["work"]:
            if code in WORK.get(i, {}):
                p = os.path.join(base, code, "work", i.lower())
                os.makedirs(p, exist_ok=True)
                open(os.path.join(p, "index.html"), "w").write(case(code, d, i))
                urls.append((f"{SITE}/{code}/work/{i.lower()}/", i))
    # sitemap
    def alt_links(i):
        cs = [c for c in LANGS if (i is None or c in WORK[i])]
        path = (lambda c: f"{SITE}/{c}/") if i is None else (lambda c: f"{SITE}/{c}/work/{i.lower()}/")
        return "".join(f'<xhtml:link rel="alternate" hreflang="{LANGS[c]["hreflang"]}" href="{path(c)}"/>' for c in cs)
    body = "".join(f"<url><loc>{u}</loc><lastmod>{LASTMOD}</lastmod>{alt_links(i)}</url>" for u, i in urls)
    open(os.path.join(base, "sitemap.xml"), "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' + body + "</urlset>\n")
    # photo list for the images workflow
    # case photos come from the Works drive portfolio folders (see work.json "photos"), compressed into img/w/ by hand
    lines = [l for l in open(os.path.join(base, "img-list.txt")).read().splitlines() if l and not l.startswith("w/")]
    open(os.path.join(base, "img-list.txt"), "w").write("\n".join(lines) + "\n")
    print("built", list(LANGS), len(urls), "urls")
