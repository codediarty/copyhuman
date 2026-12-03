/* AMCert 1.4 (2026.12.02 저녁) : AI 작성률 검사 결과확인서(인쇄 · PDF 저장 · 메일 첨부 문서). 카피휴먼과 형제 사이트가 같이 씀.
   대표 11:58 '카피킬러도 잘 참고해봐, 고객 정보나 검사 시간 등 전문성 있게, 각각의 브랜드도 잘 넣어서, 형제 다 마찬가지'
   대표 12:25 '카피킬러랑 완전히 똑같이는 하지 말고 우리만의 디자인도' · 12:31 '색상들 카피킬러처럼 깔끔하게' · 12:32 '상단 로고는 마음에 듦'
   대표 12:43 '숫자는 AI 패턴 감지로 통일, 고위험은 주황색, AI 문체 특성은 우리만의 패턴으로, 휴머나이징 전/후는 제출할 수 없으니 빼고,
     카피휴먼 AI 패턴 분석 · AI 작성률 검사 결과확인서 · AI 패턴 분석 결과 13% · 패턴 감지 수준 · 문서 내 AI 유사 패턴이 일부 감지되었습니다'
   대표 12:59 '우리의 시크릿(AI 작성률을 낮춰 주는 전후 코멘트 문장 등)은 일일이 말해 줄 필요 없음, 우리만의 있어 보일 만한 것 추가'
   → 1.3: 판정 세부 조건 숫자 · 계산식 · 엔진 의견 문장은 넣지 않고(의견은 이 파일이 사실만 만듦), 문서 위치별 AI 패턴 분포 · 패턴 비중 막대를 더함.
     휴머나이징 · 다듬기 · '고치세요' 같은 말은 넣지 않음(그대로 제출할 수 있는 문서)
   대표 13:31 '문서 고유값은 안 넣어도 됨, 분포 · 비중 막대는 20% 이상일 때만(20% 미만은 안전 구간인데 심각해 보여 개선된 것처럼 안 보임),
     20% 미만은 주황이 아니라 초록 · 보통이 아니라 안전, 20% 이상은 휴머나이징 전에 상세 결과를 받는 사람을 위한 것이라 지금처럼'
   → 수준은 AI 작성률로만 정함: 40% 이상 높음(빨강) · 20% 이상 보통(주황) · 20% 미만 안전(초록). 안전이면 분포 · 비중 막대 · 몰린 위치 문장을 빼고 의견을 짧게
   대표 17:13 · 17:16 '상세내역서 전체적으로 비율이나 이런것좀 잘 봐바 완성도 높게, 너무 AI느낌 안나게'
   → 1.4: 공식 문서 짜임(가운데 제목 · 가는 줄 표 · 1. 2. 3. 절 번호 · 맺음말과 발급처), 알약 · 체크 표시 · 색 꼬리표 · 둥근 상자를 뺌.
     색은 수준(빨강 · 주황 · 초록)과 문장 바탕에만. 문장 뒤 'AI 패턴 감지' 꼬리표 대신 바탕색 세기(높음 · 보통 · 낮음)와 범례.
     내용 · 규칙(20% 미만 안전 · 분포 · 비중 막대는 20% 이상만, 고치라는 말 없음)과 AMCert.print · doc 쓰는 법은 1.3 과 같음.
   대표 17:59 '성균관컨설팅 얘기는 빼도 · 맺음이 아래 딱 붙어 비율이 이상 · 감지 높음 보통 낮음 말고 기존처럼 하나로 · 분석 정보는 기존이 더 낫다'
   → 맺음은 기준 표 바로 뒤(쪽 아래에 붙이지 않음) · 운영사 줄 뺌 · 확인란 폭 전체, 문장 표시 · 분포는 한 가지 색(브랜드 색),
     2. 분석 정보는 1.3 처럼 한 줄 숫자 칸(AI 작성률 · 검사 문장 · AI 패턴 문장 · AI 패턴 구간 · 패턴 종류) + 설명 · 수준 척도.
   대표 18:10 '보라색 괜찮았는데 · AI 패턴 감지라고 적혀 있는 게 전문성이 느껴짐 · AI 패턴 구간이랑 감지 패턴 무슨 뜻'
   → AI 패턴 표시(바탕 · 꼬리표 · 분포 · 비중 막대)는 브랜드와 상관없이 보라(#4f46e5), 문장 뒤 'AI 패턴 감지' 꼬리표 다시, '감지 패턴' → '패턴 종류', 의견 (3)에 가짓수.
   1쪽: 브랜드 머리 · 제목 · 요약 · 01 검사 정보 · 02 분석 정보(+ 분포) · 03 분석 의견 · 04 패턴 감지 수준 기준 · 확인란 · 안내 · 인장
   2쪽부터: 05 AI 패턴 문장 표시 · 06 AI 생성 패턴 분석. 쪽마다 아래 브랜드 · 검사번호 · 쪽 번호, 가운데 옅은 브랜드 글자.
   사용: AMCert.print(데이터, 브랜드) · AMCert.doc(데이터, 브랜드)(메일 첨부 PDF 로 바꿀 한 장짜리 HTML) · AMCert.fp(글) → SHA-256 */
(function () {
  'use strict';
  if (window.AMCert && window.AMCert.v >= '1.5') return;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(x) { return Number(x || 0).toLocaleString('ko-KR'); }
  function p2(x) { return ('0' + x).slice(-2); }
  function stamp(d) { d = d ? new Date(d) : new Date(); return d.getFullYear() + '.' + p2(d.getMonth() + 1) + '.' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); }
  function cssStr(s) { return '"' + String(s || '').replace(/["\\]/g, ' ').replace(/[\r\n]+/g, ' ') + '"'; }
  function mask(code) { var c = String(code || '').replace(/[^0-9A-Za-z]/g, ''); return c ? '••••-' + c.slice(-4).toUpperCase() : ''; }
  function hash(s) { var h = 2166136261 >>> 0; s = String(s || ''); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('0000000' + h.toString(16)).slice(-8).toUpperCase(); }
  /* 검사번호가 없을 때: 머리글자-날짜-글 지문(같은 날 같은 글은 같은 번호) */
  function makeNo(prefix, text, at) { var d = at ? new Date(at) : new Date(); return (prefix || 'AM') + '-' + String(d.getFullYear()).slice(2) + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + hash(text).slice(0, 6); }
  /* 문서 고유값: 검사한 본문의 SHA-256(한 글자만 달라도 바뀜). 못 쓰는 브라우저면 '' */
  function fp(text) {
    try {
      if (!window.crypto || !crypto.subtle || !window.TextEncoder) return Promise.resolve('');
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(text || '').replace(/\r\n?/g, '\n').trim())).then(function (b) {
        return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').toUpperCase();
      }, function () { return ''; });
    } catch (e) { return Promise.resolve(''); }
  }
  function josa(w, a, b) { w = String(w || ''); var c = w.charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 === 0 ? b : a; }   // 받침 있으면 a(과), 없으면 b(와)

  /* 브랜드 색과 흰색 섞기(브라우저 · PDF 변환기 모두 같은 색이 나오게 미리 셈) */
  function rgb(c) { var m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(c || '').trim()); if (!m) return [79, 70, 229]; var h = m[1]; if (h.length === 3) h = h.replace(/./g, '$&$&'); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function mix(c, p) { return '#' + rgb(c).map(function (v) { return ('0' + Math.round(v * p + 255 * (1 - p)).toString(16)).slice(-2); }).join(''); }

  /* 패턴 감지 수준(엔진의 안전 · 고위험 · 부적합을 결과확인서에서는 낮음 · 보통 · 높음으로) */
  var LVL = {
    safe: ['안전', '#0f7b55', '문서 내 AI 유사 패턴이 거의 감지되지 않았습니다.'],
    risk: ['보통', '#ea580c', '문서 내 AI 유사 패턴이 일부 감지되었습니다.'],
    unfit: ['높음', '#c0262d', '문서 내 AI 유사 패턴이 다수 감지되었습니다.'],
    short: ['판단 보류', '#5b6475', '글이 짧아 패턴 감지 수준을 정하지 않았습니다.']
  };
  var SLV = { hi: '높음', mid: '보통', low: '낮음' };   // 문장마다 감지 세기
  function lvKey(D, thr) {   // 13:31 대표: 문서 수준은 AI 작성률로만(20% 미만은 안전)
    if ((D.band && D.band.key === 'short') || D.rate == null || D.rate === '') return 'short';
    var r = +D.rate || 0; return r >= thr.unfit ? 'unfit' : r >= thr.risk ? 'risk' : 'safe';
  }

  /* 카피휴먼 AI 패턴 분석 항목(대표 12:43 표). 엔진 특성 번호 · 이름 → 패턴 이름 · 설명 */
  var PAT = {
    1: ['번역형 문장 패턴', '외국어의 문법 및 어순과 유사한 구조가 나타납니다.'],
    2: ['문맥 연결 패턴', '유사한 연결 표현이 반복적으로 나타납니다.'],
    3: ['어휘 집중 패턴', '특정 어휘와 유사 표현이 집중적으로 사용됩니다.'],
    4: ['결론 수렴 패턴', '문단의 마무리가 일정한 결론 형태로 반복됩니다.'],
    5: ['정형화 패턴', '일정한 문장 구성과 서술 형식이 반복됩니다.'],
    6: ['문장 균질화 패턴', '문장 길이와 문법적 구조가 일정하게 유지됩니다.'],
    7: ['추상화 패턴', '구체적인 설명보다 포괄적이고 추상적인 표현이 나타납니다.'],
    8: ['구조 반복 패턴', '문장 및 문단의 전개 구조가 유사하게 반복됩니다.']
  };
  var PAT_NAME = { '번역투': 1, '상투적 연결어': 2, '빈말 · 과장 수식': 3, '틀에 박힌 도입 · 마무리': 4, '대화창 복사 흔적': 5, '단조로운 리듬': 6, '구체적 근거 부족': 7, '문장 짜임 · 말투': 8 };
  var PAT_MORE = { '의미 중복 패턴': '동일한 의미가 다른 표현으로 반복됩니다.', '병렬 나열 패턴': '여러 개념이 정형화된 나열 구조로 나타납니다.' };
  function pat(f) {
    f = f || {};
    var id = PAT_NAME[String(f.name || '').trim()] || (PAT[f.cat] ? f.cat : 0);
    return id ? { name: PAT[id][0], why: PAT[id][1] } : { name: f.name || '', why: PAT_MORE[f.name] || f.why || '' };
  }
  function patText(s) {   // 의견 문장 속 엔진 특성 이름 · 'AI 문체 특성'을 패턴 이름으로
    s = String(s || '');
    Object.keys(PAT_NAME).forEach(function (k) { s = s.split("'" + k + "'").join("'" + PAT[PAT_NAME[k]][0] + "'"); });
    return s.replace(/AI 문체 특성/g, 'AI 생성 패턴').replace(/'([^']*[가-힣])'(과|와) /g, function (m, w) { return "'" + w + "'" + josa(w, '과', '와') + ' '; });
  }
  var ADVICE = /(고치|고쳐|수정|제출|낮추|낮아|낮출|휴머나이|다듬|권고|권장|권합|다른 검사기|높게 나올|글자 수만큼|반영해 더한|7~92)/;
  function neutral(list) {   // 그대로 제출할 수 있게: 고치라 · 낮추라 · 다른 검사기 · 계산식 같은 말은 빼고 사실만
    var out = [];
    (list || []).forEach(function (o) {
      var ss = String(patText(o)).match(/[^.!?]+[.!?]?/g) || [], keep = ss.map(function (x) { return x.trim(); }).filter(function (x) { return x && !ADVICE.test(x); });
      if (keep.length) out.push(keep.join(' '));
    });
    return out;
  }

  /* 1.4 공식 문서 짜임: 가는 줄 표 · 검은 글자 위주, 색은 수준(빨강 · 주황 · 초록)과 문장 바탕에만 */
  var HEAT = { hi: '#f7cfcb', mid: '#fbdfc2', low: '#fbeebb', no: '#eceef1' }, HEATD = { hi: '#de6b61', mid: '#ee9d55', low: '#f0cf62' };
  function css(B) {
    var c = '#4f46e5', hl = mix(c, 0.16);   // AI 패턴 표시 색은 브랜드와 상관없이 보라(카피휴먼 색, 대표 18:10 '보라색 괜찮았는데'). 수준 색(빨강 · 주황 · 초록)과 겹치지 않음
    return [
      '#amCert{display:none}',
      '@media print{body.amc-printing>*:not(#amCert){display:none!important}body.amc-printing #amCert{display:block!important}html,body.amc-printing{background:#fff!important}}',
      '.amc{position:relative;color:#111827;font-size:9.2pt;line-height:1.55;letter-spacing:-.005em;word-break:keep-all;overflow-wrap:anywhere;-webkit-print-color-adjust:exact;print-color-adjust:exact;text-align:left}',
      '.amc *{box-sizing:border-box}',
      '.amc p{margin:0}',
      '.amc table{width:100%;border-collapse:collapse;table-layout:fixed}',
      '.amc-wmk{position:fixed;left:0;right:0;top:46%;text-align:center;font:700 54pt/1 Arial,Helvetica,sans-serif;letter-spacing:.02em;color:#111827;opacity:.022;transform:rotate(-24deg);pointer-events:none;white-space:nowrap}',
      /* 머리 */
      '.amc-hd{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;padding-bottom:7px;border-bottom:1.4px solid #111827}',
      '.amc-hd2{height:0;margin-top:2px;border-top:.5px solid #111827}',
      '.amc-logo{display:flex;align-items:center;gap:8px;min-height:24px}',
      '.amc-logo svg,.amc-logo img{height:22px;width:auto;display:block}',
      '.amc-logo b{font-size:12.6pt;font-weight:800;letter-spacing:-.02em;color:#111827}',
      '.amc-logo small{font-size:7.2pt;font-weight:700;letter-spacing:.16em;color:#6b7280}',
      '.amc-id{text-align:right;font-size:7.6pt;line-height:1.65;color:#6b7280;white-space:nowrap}',
      '.amc-id b{margin-left:7px;font-weight:600;color:#111827;letter-spacing:.02em;font-variant-numeric:tabular-nums}',
      /* 제목 */
      '.amc-tt{margin:15px 0 2px;text-align:center}',
      '.amc-tt h1{margin:0;font-size:18pt;line-height:1.25;font-weight:700;letter-spacing:.09em;color:#111827}',
      '.amc-tt p{margin-top:5px;font-size:7.2pt;font-weight:600;letter-spacing:.32em;color:#6b7280}',
      /* 절 제목 */
      '.amc-sh{display:flex;align-items:baseline;gap:8px;margin:11px 0 4px;font-size:10.2pt;font-weight:700;letter-spacing:-.01em;color:#111827;break-after:avoid;page-break-after:avoid}',
      '.amc-sh small{margin-left:auto;font-size:7.8pt;font-weight:400;color:#6b7280}',
      /* 가는 줄 표 */
      '.amc-tb{border-top:1.1px solid #111827;border-bottom:.8px solid #9ca3af;break-inside:avoid;page-break-inside:avoid}',
      '.amc-tb th,.amc-tb td{padding:3.5px 9px;border-bottom:.5px solid #d6d9de;font-size:8.7pt;line-height:1.45;vertical-align:middle;text-align:left}',
      '.amc-tb tr:last-child th,.amc-tb tr:last-child td{border-bottom:0}',
      '.amc-tb th{background:#f5f6f8;color:#374151;font-weight:600}',
      '.amc-tb td{color:#111827;font-variant-numeric:tabular-nums}',
      '.amc-tb td+th{border-left:.5px solid #d6d9de}',
      '.amc-tb .c{text-align:center}',
      '.amc-hint{color:#9ca3af;font-weight:400}',
      /* 검사 결과 */
      '.amc-rs{border-top:1.1px solid #111827;border-bottom:.8px solid #9ca3af;break-inside:avoid;page-break-inside:avoid}',
      '.amc-rs>table td{padding:9px 14px 8px;vertical-align:middle}',
      '.amc-rs td.l{width:54mm;border-right:.5px solid #d6d9de;text-align:center}',
      '.amc-rl{font-size:8.2pt;font-weight:600;color:#4b5563}',
      '.amc-rate{display:block;margin:3px 0 2px;font-size:29pt;line-height:1;font-weight:700;letter-spacing:-.03em;font-variant-numeric:tabular-nums}',
      '.amc-lvw{font-size:8.9pt;font-weight:700}',
      '.amc-sc{position:relative;margin:12px 2px 0}',
      '.amc-scb{display:flex;height:8px}',
      '.amc-scb i{display:block;height:100%}',
      '.amc-scm{position:absolute;top:-12px;width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:7px solid #111827;transform:translateX(-5px)}',
      '.amc-scl{position:relative;height:13px;margin-top:3px;font-size:7.2pt;color:#6b7280;font-variant-numeric:tabular-nums}',
      '.amc-scl b{position:absolute;top:0;transform:translateX(-50%);font-weight:700;white-space:nowrap}',
      '.amc-scl span{position:absolute;top:0;transform:translateX(-50%);white-space:nowrap}',
      '.amc-scl span.a{transform:none}.amc-scl span.z{transform:translateX(-100%)}',
      '.amc-lvd{font-size:9.4pt;font-weight:600;color:#111827}',
      '.amc-st{border-top:0}',
      '.amc-st th,.amc-st td{text-align:center}',
      '.amc-st th{font-size:8pt;padding:3px 4px}',
      '.amc-st td{font-size:10pt;font-weight:600;padding:3.5px 4px 4.5px}',
      /* 2. 분석 정보: 1.3 처럼 한 줄 숫자 칸 */
      '.amc-an{border-collapse:separate!important;border-spacing:0;border-top:1.1px solid #111827;border-bottom:.8px solid #9ca3af;break-inside:avoid;page-break-inside:avoid}',
      '.amc-an th{padding:4px 6px;background:#f5f6f8;border-bottom:1px solid #e1e4e8;border-left:1px solid #e1e4e8;font-size:8pt;font-weight:600;color:#374151;text-align:center}',
      '.amc-an td{padding:7px 6px 8px;border-left:1px solid #e1e4e8;text-align:center;vertical-align:middle}',
      '.amc-an tr>:first-child{border-left:0}',
      '.amc-an td>b{display:block;font-size:14pt;line-height:1.15;font-weight:700;color:#111827;font-variant-numeric:tabular-nums}',
      '.amc-an td.r>b{font-size:21pt;letter-spacing:-.02em}',
      '.amc-an td.r>span{display:block;margin-top:3px;font-size:8pt;font-weight:700}',
      '.amc-an td.s{padding:8px 14px 7px;border-top:1px solid #e1e4e8;text-align:left}',
      '.amc-lvr{width:100%}',
      '.amc-lvr td{border:0!important;padding:0!important;text-align:left;vertical-align:middle}',
      '.amc-lvr td.t{width:40%;padding-right:14px!important;font-size:9pt;font-weight:600;color:#111827}',
      /* 분포 */
      '.amc-ds{padding:6px 10px 5px;border-bottom:.8px solid #9ca3af;break-inside:avoid;page-break-inside:avoid}',
      '.amc-dsh{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:0 0 5px;font-size:8pt;color:#374151}',
      '.amc-dsh>span:first-child{font-weight:600}',
      '.amc-dsl{display:flex;gap:10px;font-size:7.3pt;color:#6b7280;white-space:nowrap}',
      '.amc-dsl i{display:inline-block;width:10px;height:7px;margin-right:4px;vertical-align:0}',
      '.amc-dsb{display:flex;height:9px;background:' + HEAT.no + '}',
      '.amc-dsb i{display:block;flex-basis:0;min-width:.6px;background:' + HEAT.no + '}',
      '.amc-dsb i.amc-on,.amc-dsl i.amc-on{background:' + c + '}.amc-dsl i.amc-no{background:' + HEAT.no + ';outline:.5px solid #cfd3d9}',
      '.amc-dsa{display:flex;justify-content:space-between;margin-top:3px;font-size:7pt;color:#9ca3af}',
      /* 분석 의견 */
      '.amc-op{padding:7px 11px 6px;border-top:1.1px solid #111827;border-bottom:.8px solid #9ca3af;break-inside:avoid;page-break-inside:avoid}',
      '.amc-op p{margin:0 0 1px;padding-left:1.7em;text-indent:-1.7em;font-size:8.9pt;line-height:1.5}',
      '.amc-op p.v{padding-left:0;text-indent:0;margin-bottom:5px;font-weight:600}',
      /* 판정 기준 */
      '.amc-cr th{width:22mm}',
      '.amc-cr b{font-weight:700}',
      /* 맺음 */
      '.amc-cl{margin:20px 0 0;text-align:center;break-inside:avoid;page-break-inside:avoid}',
      '.amc-cl p{font-size:9.8pt;color:#111827}',
      '.amc-cl .d{margin-top:9px;font-size:9.6pt;letter-spacing:.06em}',
      '.amc-cl .i{margin-top:8px;font-size:12.5pt;font-weight:700;letter-spacing:.14em}',
      '.amc-cf{margin:18px 0 0;border-top:.8px solid #9ca3af;border-bottom:.8px solid #9ca3af;break-inside:avoid}',
      '.amc-cf th,.amc-cf td{padding:5px 10px;border-left:.5px solid #d6d9de;font-size:8pt;color:#6b7280;text-align:left;white-space:nowrap}',
      '.amc-cf th{border-left:0;background:#f5f6f8;color:#111827;font-weight:700;letter-spacing:.3em}',
      '.amc-cf td{height:24px}',
      '.amc-nt{margin-top:16px;font-size:7.2pt;line-height:1.62;color:#6b7280}',
      /* 2쪽부터 */
      '.amc-tight .amc-tt{margin:11px 0 0}.amc-tight .amc-tt p{display:none}.amc-tight .amc-sh{margin-top:8px}.amc-tight .amc-cl{margin-top:12px}.amc-tight .amc-cl .d{margin-top:5px}.amc-tight .amc-cl .i{margin-top:4px}.amc-tight .amc-cf{margin-top:10px}.amc-tight .amc-nt{margin-top:7px}',
      '.amc-pg{break-before:page;page-break-before:always}',
      '.amc-lg{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;margin:0 0 7px;font-size:7.9pt;color:#374151}',
      '.amc-lg i{display:inline-block;width:13px;height:9px;margin-right:5px;vertical-align:-1px}',
      '.amc-lg i.amc-s1{background:' + hl + '}',
      '.amc-tx{padding:12px 14px 6px;border-top:1.1px solid #111827;border-bottom:.8px solid #9ca3af;background:rgba(255,255,255,.92)}',
      '.amc-tx p{margin:0 0 7px;font-size:9.4pt;line-height:1.95;text-align:justify}',
      '.amc-tx p.amc-tb{margin:1px 0 9px;font-size:8.2pt;line-height:1.85;color:#4b5563;text-align:left}',   /* 1.5 표 칸 묶음 */
      '.amc-tb .amc-c{display:inline-block;margin:0 12px 0 0;padding:0 0 0 8px;border-left:.8px solid #d1d5db;white-space:nowrap}',
      '.amc-s{padding:1px 0;-webkit-box-decoration-break:clone;box-decoration-break:clone}',
      '.amc-s{background:' + hl + '}',
      '.amc-nb{white-space:nowrap}',
      '.amc-tag{display:inline-block;margin:0 2px 0 3px;padding:0 4px;border-radius:2px;font-size:6.6pt;font-weight:700;line-height:1.6;color:#fff;vertical-align:1px;letter-spacing:-.01em;white-space:nowrap;background:' + c + '}',
      '.amc-fw{break-inside:avoid;page-break-inside:avoid}',
      '.amc-sub{margin:-1px 0 6px;font-size:8.2pt;color:#6b7280}',
      '.amc-ft th,.amc-ft td{padding:6px 9px}',
      '.amc-ft tr{break-inside:avoid;page-break-inside:avoid}',
      '.amc-ft td small{display:block;margin-top:1px;font-size:7.6pt;color:#6b7280;font-weight:400}',
      '.amc-br{display:flex;align-items:center;gap:6px}',
      '.amc-br span{flex:1;height:5px;background:#eceef1;overflow:hidden}.amc-br span i{display:block;height:100%;background:' + c + '}',
      '.amc-br b{min-width:2.6em;text-align:right;font-weight:600;font-size:8.3pt;font-variant-numeric:tabular-nums}',
      '.amc-pl{font-weight:700}.amc-pl.amc-hi{color:#c0262d}.amc-pl.amc-mid{color:#ea580c}.amc-pl.amc-low{color:#6b7280;font-weight:600}',
      '.amc-end{margin-top:12px;font-size:7.8pt;color:#6b7280;text-align:right}'
    ].join('\n');
  }
  function ensureCss(B) {
    var st = document.getElementById('amc-css');
    if (!st) { st = document.createElement('style'); st.id = 'amc-css'; document.head.appendChild(st); }
    var key = (B && B.color) || '#4f46e5';
    if (st.getAttribute('data-c') !== key) { st.textContent = css(B); st.setAttribute('data-c', key); }
  }
  function pageCss(D, B) {
    var brand = (B.ko || '') + (B.domain ? ' · ' + B.domain : ''), ff = 'font-family:"Pretendard","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;';
    return '@page{size:A4;margin:14mm 15mm 15mm;' +
      '@bottom-left{content:' + cssStr(brand) + ';' + ff + 'font-size:7.2pt;color:#6b7280}' +
      '@bottom-center{content:' + cssStr('검사번호 ' + (D.no || '')) + ';' + ff + 'font-size:7pt;color:#9ca3af}' +
      '@bottom-right{content:counter(page) " / " counter(pages);' + ff + 'font-size:7.2pt;color:#6b7280}' +
      '@top-left{content:' + cssStr((B.ko || '') + ' ' + (D.title || 'AI 작성률 검사 결과확인서')) + ';' + ff + 'font-size:7pt;color:#9ca3af}}' +
      '@page:first{@top-left{content:none}}';
  }
  function logoHtml(B, small) {
    if (B.logoHtml) return '<div class="amc-logo">' + B.logoHtml + (B.logoText ? '<b>' + esc(B.ko) + '</b>' : '') + '</div>';
    if (B.logo) return '<div class="amc-logo"><img src="' + esc(B.logo) + '" alt=""><b>' + esc(B.ko) + '</b>' + (B.en && !small ? '<small>' + esc(B.en) + '</small>' : '') + '</div>';
    return '<div class="amc-logo"><b>' + esc(B.ko) + '</b>' + (B.en ? '<small>' + esc(B.en) + '</small>' : '') + '</div>';
  }
  function lvOf(s) { var g = +s.g || 0; return g >= 3 ? 'hi' : g === 2 ? 'mid' : g === 1 ? 'low' : (+s.p || 0) >= 85 ? 'hi' : (+s.p || 0) >= 65 ? 'mid' : 'low'; }
  function sHtml(s) {   // 문장 한 개(AI 패턴 문장은 바탕 + 꼬리표)
    if (!s.ai) return esc(s.t);
    var raw = String(s.t || ''), k = raw.lastIndexOf(' '), tail = k >= 0 ? raw.slice(k + 1) : raw;   // 꼬리표가 혼자 다음 줄로 넘어가지 않게 마지막 낱말과 묶음
    if (tail.length > 14) { k = raw.length - 6; tail = raw.slice(k); } else k = raw.length - tail.length;
    var head = raw.slice(0, k);
    return (head ? '<span class="amc-s">' + esc(head) + '</span>' : '') + '<span class="amc-nb"><span class="amc-s">' + esc(tail) + '</span><span class="amc-tag">AI 패턴 감지</span></span>';
  }
  /* 1.5(2026.12.03 대표 '세로로 쭉 이상하게 나오는 것들 … 다른 파일들도 안 나오게'): 한글 · 워드 표는 칸마다 한 문단으로 들어와
     '0.032***' · '(3.57)' · 'MARKET' 같은 짧은 문단이 한 줄씩 세로로 길게 늘어섰음 → 짧은 문단(30자 이하, 문장 끝맺음 없음)이
     4개 이상 이어지면 한 덩어리(표 칸 묶음)로 가로로 이어 보임. 글은 그대로이고 보이는 모양만 바뀜 */
  function fragP(p) {
    if (p.items.length > 2) return false;
    var t = p.items.map(function (s) { return String(s.t || ''); }).join(' ').replace(/\s+/g, ' ').trim();
    return t.length > 0 && t.length <= 30 && !/[가-힣][다요죠까][.!?]?["'”’)\]]*$/.test(t);
  }
  function docHtml(list) {   // 1.4: 한 가지 바탕색 + 문장 뒤 'AI 패턴 감지' 꼬리표(대표 17:59 '하나로' · 18:10 'AI 패턴 감지라고 적혀 있는 게 전문성이 느껴짐')
    var paras = [], cur = null;
    (list || []).forEach(function (s) {
      if (s.lock) return;
      if (!cur || s.para !== cur.para) { cur = { para: s.para, items: [] }; paras.push(cur); }
      cur.items.push(s);
    });
    var out = [], i = 0;
    while (i < paras.length) {
      var j = i;
      while (j < paras.length && fragP(paras[j])) j++;
      if (j - i >= 4) {
        out.push('<p class="amc-tb">' + paras.slice(i, j).map(function (p) { return '<span class="amc-c">' + p.items.map(sHtml).join(' ') + '</span>'; }).join(' ') + '</p>');
        i = j; continue;
      }
      if (j === i) j = i + 1;
      for (var k = i; k < j; k++) out.push('<p>' + paras[k].items.map(sHtml).join(' ') + '</p>');
      i = j;
    }
    return out.join('');
  }
  function patRows(feat, soft) {   // 06 AI 생성 패턴 분석 줄(같은 패턴은 합침). soft: 문서가 안전이면 패턴 수준도 보통까지만
    var by = {}, list = [];
    (feat || []).forEach(function (f) {
      if (!f || f.lock) return;
      var p = pat(f), o = by[p.name];
      if (!o) { o = by[p.name] = { name: p.name, why: p.why, n: 0, segs: 0 }; list.push(o); }
      o.n += +f.n || 0; o.segs += +f.segs || 0;
    });
    var maxN = list.reduce(function (m, o) { return Math.max(m, o.n); }, 0) || 1, sumN = list.reduce(function (m, o) { return m + o.n; }, 0) || 1;
    list.forEach(function (o) { var r = o.n / maxN; o.lv = o.n < 3 ? 'low' : r >= 0.75 ? 'hi' : r >= 0.35 ? 'mid' : 'low'; if (soft && o.lv === 'hi') o.lv = 'mid'; o.pct = Math.round(o.n * 100 / sumN); });   // 가장 많은 패턴에 견준 비율(대표 예시 20 · 16 높음, 12 · 8 보통, 4 낮음)
    return list.sort(function (a, b) { return (b.segs - a.segs) || (b.n - a.n); });
  }
  /* 문서 위치별 AI 패턴 분포: 문장 길이만큼 칸을 잡고(문장이 많으면 200칸으로 묶음) 감지 세기로 칠함. 같은 세기가 이어지면 한 칸으로 */
  function dist(list) {
    var ss = (list || []).filter(function (s) { return s && s.t && !s.skip; });
    if (ss.length < 2) return null;
    var R = { '': 0, low: 1, mid: 2, hi: 3 }, lvl = function (s) { return s.ai && !s.lock ? lvOf(s) : ''; }, tot = 0;
    ss.forEach(function (s) { tot += String(s.t).length; });
    var cells = [], MAX = 200;
    if (ss.length <= MAX) cells = ss.map(function (s) { return { w: String(s.t).length, lv: lvl(s) }; });
    else {
      var per = tot / MAX, pos = 0;
      for (var k = 0; k < MAX; k++) cells.push({ w: 1, lv: '' });
      ss.forEach(function (s) { var L = String(s.t).length, a = Math.min(MAX - 1, Math.floor(pos / per)), b = Math.min(MAX - 1, Math.floor((pos + L - 1) / per)), v = lvl(s); for (var j = a; j <= b; j++) if (R[v] > R[cells[j].lv]) cells[j].lv = v; pos += L; });
    }
    var segs = [];
    cells.forEach(function (c) { var l = segs[segs.length - 1]; if (l && l.lv === c.lv) l.w += c.w; else segs.push({ w: c.w, lv: c.lv }); });
    var th = [0, 0, 0], pos2 = 0;   // 앞 · 가운데 · 뒤 셋으로 나눠 AI 패턴 문장 수
    ss.forEach(function (s) { var L = String(s.t).length; if (lvl(s)) th[Math.min(2, Math.floor((pos2 + L / 2) * 3 / tot))]++; pos2 += L; });
    var sum = th[0] + th[1] + th[2], mx = Math.max(th[0], th[1], th[2]), where = '';
    if (sum >= 3) where = mx / sum >= 0.5 ? 'AI 패턴 문장은 문서의 ' + ['앞부분', '가운데 부분', '뒷부분'][th.indexOf(mx)] + '에 상대적으로 많이 분포합니다.' : 'AI 패턴 문장은 문서 전반에 걸쳐 분포합니다.';
    return { segs: segs, where: where };
  }
  function distHtml(ds) {   // 감지 세기는 나누지 않고 감지 있음(브랜드 색) · 없음 두 가지
    if (!ds) return '';
    var segs = [];
    ds.segs.forEach(function (s) { var on = s.lv ? 1 : 0, l = segs[segs.length - 1]; if (l && l.on === on) l.w += s.w; else segs.push({ w: s.w, on: on }); });
    return '<div class="amc-ds"><div class="amc-dsh"><span>문서 위치별 AI 패턴 분포</span><span class="amc-dsl"><span><i class="amc-on"></i>AI 패턴 감지</span><span><i class="amc-no"></i>감지 없음</span></span></div>' +
      '<div class="amc-dsb">' + segs.map(function (s) { return '<i' + (s.on ? ' class="amc-on"' : '') + ' style="flex-grow:' + s.w + '"></i>'; }).join('') + '</div>' +
      '<div class="amc-dsa"><span>문서 처음</span><span>가운데</span><span>끝</span></div></div>';
  }
  /* 03 분석 의견: 엔진 문장은 쓰지 않고 숫자로 사실만(계산 방법 · 고치는 방법은 넣지 않음) */
  function opinions(D, rows, ds) {
    var st = D.stats || {}, o = [], aiN = +st.aiN || 0;
    o.push('검사한 문서 ' + num(D.chars) + '자(' + num(D.n) + '문장)에서 AI 패턴이 감지된 문장은 ' + (aiN ? num(aiN) + '개입니다.' : '없습니다.'));
    if (st.segN) o.push('문서를 ' + num(st.segN) + '개 구간으로 나누어 분석한 결과, ' + (st.segAi ? num(st.segAi) + '개 구간에서 AI 패턴이 감지되었습니다.' : 'AI 패턴이 뚜렷한 구간은 없습니다.'));
    var top = rows.filter(function (r) { return r.n > 0; }).slice(0, 2).map(function (r) { return r.name; });
    var kinds = rows.filter(function (r) { return r.n > 0; }).length, pre = kinds ? '감지된 AI 생성 패턴은 ' + kinds + '가지이며, ' : '';   // 숫자 칸 '패턴 종류'와 같은 수(대표 18:10 '무슨 뜻이야')
    if (top.length === 2) o.push(pre + "가장 많이 감지된 패턴은 '" + top[0] + "'" + josa(top[0], '과', '와') + " '" + top[1] + "'입니다.");
    else if (top.length === 1) o.push(pre + "가장 많이 감지된 패턴은 '" + top[0] + "'입니다.");
    if (ds && ds.where && aiN) o.push(ds.where);
    return o;
  }
  /* 안전 · 판단 보류일 때 의견: 작성률이 안전 기준 아래라는 사실과 감지 문장 수만(구간 · 많이 나온 패턴 · 몰린 위치는 넣지 않음) */
  function opinionsSafe(D, bk) {
    var st = D.stats || {}, o = [], aiN = +st.aiN || 0, n = +D.n || 0, thr = D.thr || { risk: 20 };
    if (bk === 'short') { o.push('검사한 문서 ' + num(D.chars) + '자는 분량이 적어 패턴 감지 수준을 정하지 않았습니다.'); return o; }
    o.push('검사한 문서 ' + num(D.chars) + '자(' + num(n) + '문장)의 AI 작성률은 ' + D.rate + '%로, 안전 기준(' + thr.risk + '% 미만)에 해당합니다.');
    o.push(aiN ? 'AI 패턴이 감지된 문장은 전체 ' + num(n) + '문장 가운데 ' + num(aiN) + '개(' + (n ? Math.round(aiN * 1000 / n) / 10 : 0) + '%)입니다.' : 'AI 패턴이 감지된 문장은 없습니다.');
    return o;
  }
  /* 발급 확인 인장(브랜드 색, 둥근 도장) */
  function seal(B, issued) {
    var c = B.color || '#4f46e5', ring = (String(B.en || B.wm || B.ko || '').toUpperCase() + ' · AI PATTERN ANALYSIS · ');
    return '<svg class="amc-seal" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="amcSealP" d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0"/></defs>' +
      '<circle cx="60" cy="60" r="57" fill="none" stroke="' + c + '" stroke-width="2.4"/><circle cx="60" cy="60" r="52.4" fill="none" stroke="' + c + '" stroke-width=".7"/><circle cx="60" cy="60" r="37" fill="none" stroke="' + c + '" stroke-width=".7"/>' +
      '<text font-size="8.4" font-weight="700" fill="' + c + '" font-family="Arial,Helvetica,sans-serif"><textPath href="#amcSealP" textLength="279" lengthAdjust="spacing">' + esc(ring) + '</textPath></text>' +
      '<text x="60" y="51" text-anchor="middle" font-size="9" font-weight="700" fill="' + c + '">' + esc(B.ko || '') + '</text>' +
      '<text x="60" y="67" text-anchor="middle" font-size="13.5" font-weight="800" fill="' + c + '" letter-spacing="1">발급 확인</text>' +
      '<text x="60" y="80" text-anchor="middle" font-size="7.6" font-weight="700" fill="' + c + '" font-family="Arial,Helvetica,sans-serif">' + esc(String(issued || '').slice(0, 10)) + '</text></svg>';
  }

  /* D: 결과, B: 브랜드. 돌려주는 값: 문서 HTML(1.4 공식 문서 짜임) */
  function html(D, B) {
    var st = D.stats || {}, thr = D.thr || { risk: 20, unfit: 40 };
    var bk = lvKey(D, thr), L = LVL[bk] || LVL.short, col = L[1], full = bk === 'risk' || bk === 'unfit';   // full: 20% 이상(분포 · 비중 막대 · 몰린 위치)
    var u = D.user || {}, code = mask(u.code), tAi = 'AI 패턴 문장', tSeg = 'AI 패턴 구간';
    var title = D.title || 'AI 작성률 검사 결과확인서';
    var issued = D.issuedAt || stamp(), checked = D.checkedAt || issued;
    var rows = patRows(D.feat, !full), ds = full ? dist(D.sentences) : null;
    var dash = '<span class="amc-hint">-</span>';
    var kdate = (function (s) { var m = /^(\d{4})\.(\d{2})\.(\d{2})/.exec(String(s || '')); return m ? m[1] + '년 ' + (+m[2]) + '월 ' + (+m[3]) + '일' : String(s || ''); })(issued);

    var top = '<div class="amc-hd">' + logoHtml(B) + '<div class="amc-id">검사번호<b>' + esc(D.no || '-') + '</b><br>발급일시<b>' + esc(issued) + '</b></div></div><div class="amc-hd2"></div>';
    var tt = '<div class="amc-tt"><h1>' + esc(title) + '</h1><p>AI WRITING ANALYSIS REPORT</p></div>';

    /* 1. 검사 개요 */
    var idRow = u.label ? [esc(u.label), u.id ? esc(u.id) : dash] : ['이용 코드', code ? esc(code) : dash];
    var range = '전체 ' + num(D.chars) + '자' + (D.noSp ? '(공백 제외)' : D.charsNs ? '(공백 제외 ' + num(D.charsNs) + '자)' : '') + ' · ' + num(D.n) + '문장';
    var r1 = [
      ['검사 문서', esc(D.doc || '붙여 넣은 글')],
      [idRow[0], idRow[1], '이메일', u.email ? esc(u.email) : dash],
      ['검사 일시', esc(checked), '발급 일시', esc(issued)],
      ['검사 범위', range, '분석 엔진', esc(D.engine || '-')],
      ['검사 항목', 'AI 작성률 검사 · AI 패턴 분석', '발급 형태', '상세(전체 문장)']
    ];
    if (D.memo) r1.push(['비고', esc(D.memo)]);
    var t1 = '<table class="amc-tb"><colgroup><col style="width:21mm"><col><col style="width:21mm"><col></colgroup>' + r1.map(function (r) {
      return '<tr><th>' + r[0] + '</th>' + (r.length === 2 ? '<td colspan="3">' + r[1] + '</td>' : '<td>' + r[1] + '</td><th>' + r[2] + '</th><td>' + r[3] + '</td>') + '</tr>';
    }).join('') + '</table>';

    /* 2. 분석 정보(대표 17:59 '분석 정보 기존이 더 낫다'): 1.3 처럼 한 줄 숫자 칸(AI 작성률 · 검사 문장 · AI 패턴 문장 · AI 패턴 구간 · 패턴 종류), 아래 한 줄 설명 + 수준 척도, 20% 이상이면 분포 */
    var a = thr.risk, b = thr.unfit, rr = Math.max(0, Math.min(100, +D.rate || 0)), noRate = D.rate === null || D.rate === undefined || D.rate === '';
    var scale = bk === 'short' ? '' : '<div class="amc-sc"><span class="amc-scm" style="left:' + rr + '%;border-top-color:' + col + '"></span>' +
      '<div class="amc-scb"><i style="width:' + a + '%;background:#d4ebdf"></i><i style="width:' + (b - a) + '%;background:#fbe1cc"></i><i style="width:' + (100 - b) + '%;background:#f6d2d2"></i></div>' +
      '<div class="amc-scl"><span class="a" style="left:0">0</span><b style="left:' + (a / 2) + '%;color:' + LVL.safe[1] + '">안전</b><span style="left:' + a + '%">' + a + '</span><b style="left:' + ((a + b) / 2) + '%;color:' + LVL.risk[1] + '">보통</b><span style="left:' + b + '%">' + b + '</span><b style="left:' + ((b + 100) / 2) + '%;color:' + LVL.unfit[1] + '">높음</b><span class="z" style="left:100%">100%</span></div></div>';
    var cols = (D.statCols || [
      { k: '검사 문장', v: num(D.n) }, { k: tAi, v: num(st.aiN) }, { k: tSeg, v: st.segN ? num(st.segAi) + ' / ' + num(st.segN) : '-' }, { k: '패턴 종류', v: rows.length ? rows.length + '가지' : '-' }
    ]).filter(function (c) { return c.k !== 'AI 작성률'; });
    var an = '<table class="amc-an"><colgroup><col style="width:28%">' + cols.map(function () { return '<col>'; }).join('') + '</colgroup>' +
      '<tr><th>AI 작성률</th>' + cols.map(function (c) { return '<th>' + esc(c.k) + '</th>'; }).join('') + '</tr>' +
      '<tr><td class="r"><b style="color:' + col + '">' + (noRate ? '-' : esc(D.rate) + '%') + '</b><span style="color:' + col + '">패턴 감지 수준 ' + esc(L[0]) + '</span></td>' +
      cols.map(function (c) { return '<td><b>' + esc(c.v) + '</b></td>'; }).join('') + '</tr>' +
      '<tr><td class="s" colspan="' + (cols.length + 1) + '">' + (scale ? '<table class="amc-lvr"><tr><td class="t">' + esc(L[2]) + '</td><td>' + scale + '</td></tr></table>' : '<p class="amc-lvd">' + esc(L[2]) + '</p>') + '</td></tr></table>';

    /* 3. 분석 의견 */
    var ops = full ? opinions(D, rows, ds) : opinionsSafe(D, bk);
    var op = '<div class="amc-op">' + ops.map(function (o, i) { return '<p>(' + (i + 1) + ') ' + esc(o) + '</p>'; }).join('') + '</div>';

    /* 4. 판정 기준 */
    var cn = D.critName ? esc(String(D.critName).replace(/판정 기준/g, '분석 기준')) : '';
    var crit = [
      ['<b style="color:' + LVL.unfit[1] + '">높음</b>', 'AI 작성률 ' + b + '% 이상'],
      ['<b style="color:' + LVL.risk[1] + '">보통</b>', 'AI 작성률 ' + a + '% 이상 ' + b + '% 미만'],
      ['<b style="color:' + LVL.safe[1] + '">안전</b>', 'AI 작성률 ' + a + '% 미만'],
      ['AI 작성률', '문장마다 매긴 AI 점수(0~99)를 문서 전체로 종합한 추정값']].concat(D.critRows || []);
    var t4 = '<table class="amc-tb amc-cr"><colgroup><col style="width:21mm"><col></colgroup>' + crit.map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</table>';

    /* 맺음 · 확인란 · 안내 */
    var close = '<div class="amc-cl"><p>위와 같이 AI 작성률 검사 결과를 확인합니다.</p><p class="d">' + esc(kdate) + '</p><p class="i">' + esc(B.ko || '') + '</p></div>';   // 대표 17:59 '성균관컨설팅 얘기는 빼도'
    var conf = '<table class="amc-cf"><colgroup><col style="width:21mm"><col><col><col></colgroup><tr><th>확인</th><td>성명</td><td>서명</td><td>확인일</td></tr></table>';
    var who = u.label ? (u.id ? '(' + esc(u.label) + ' ' + esc(u.id) + ')' : '') : (code ? '(이용 코드 ' + esc(code) + ')' : '');
    var note = '이 ' + esc(title) + '는 ' + esc(B.ko) + ' 이용자' + who + '가 검사한 문서를 ' + esc(B.engine || (B.ko + ' 판별 엔진')) + '이 분석해 만든 자료입니다. ' +
      'AI 작성률은 추정값이며 AI 사용 여부를 증명하지 않고, 법률 자문이 아닙니다. 학교 · 기관마다 평가 기준이 달라 이 결과와 최종 평가는 다를 수 있습니다. ' +
      '검사한 글은 서버에 저장하지 않으며, ' + (D.madeBy === 'mail' ? '이 문서는 결과 파일과 함께 이메일로 보내 드리려고 만든 것입니다.' : '이 문서는 이용자의 브라우저에서 만들어졌습니다.');

    var tight = (D.memo ? 1 : 0) + (String(D.doc || '').length > 48 ? 1 : 0) + (ops.length > 4 ? 1 : 0) + (String(u.email || '').length > 30 ? 1 : 0);
    var p1 = '<section' + (tight ? ' class="amc-tight"' : '') + '>' + top + tt +
      '<h2 class="amc-sh">1. 검사 정보</h2>' + t1 +
      '<h2 class="amc-sh">2. 분석 정보</h2>' + an + distHtml(ds) +
      '<h2 class="amc-sh">3. 분석 의견</h2>' + op +
      '<h2 class="amc-sh">4. 패턴 감지 수준 기준' + (cn ? '<small>' + cn + '</small>' : '') + '</h2>' + t4 +
      '<div class="amc-fin">' + close + conf + '<p class="amc-nt">' + note + '</p>' + (B.seal || D.seal ? seal(B, issued) : '') + '</div></section>';

    var p2 = '<section class="amc-pg"><h2 class="amc-sh" style="margin-top:0">5. AI 패턴 문장 표시<small>' + tAi + ' ' + num(st.aiN) + '개 / 전체 ' + num(D.n) + '문장</small></h2>' +
      '<div class="amc-lg"><span><b class="amc-tag" style="margin-left:0">AI 패턴 감지</b> AI 패턴이 감지된 문장(바탕색으로 함께 표시)</span></div>' +
      '<div class="amc-tx">' + docHtml(D.sentences) + '</div>';
    if (rows.length) {
      p2 += '<div class="amc-fw"><h2 class="amc-sh">6. AI 생성 패턴 분석<small>' + rows.length + '가지</small></h2><p class="amc-sub">문서에 반복해서 나타나는 언어적 · 구조적 패턴입니다.</p>' +
        '<table class="amc-tb amc-ft">' + (full ? '<colgroup><col style="width:44%"><col style="width:11%"><col style="width:11%"><col style="width:20%"><col style="width:14%"></colgroup>' : '<colgroup><col style="width:56%"><col style="width:15%"><col style="width:15%"><col style="width:14%"></colgroup>') +
        '<tr><th>감지 패턴</th><th class="c">감지 건수</th><th class="c">감지 구간</th>' + (full ? '<th>감지 비중</th>' : '') + '<th class="c">패턴 수준</th></tr>' +
        rows.map(function (o) { return '<tr><td><b>' + esc(o.name) + '</b><small>' + esc(o.why) + '</small></td><td class="c">' + num(o.n) + '</td><td class="c">' + (o.segs ? num(o.segs) : '-') + '</td>' + (full ? '<td><div class="amc-br"><span><i style="width:' + Math.max(2, o.pct) + '%"></i></span><b>' + o.pct + '%</b></div></td>' : '') + '<td class="c"><span class="amc-pl amc-' + o.lv + '">' + SLV[o.lv] + '</span></td></tr>'; }).join('') + '</table></div>';
    }
    if (D.endLine) p2 += '<p class="amc-end">' + esc(B.ko) + (B.domain ? ' · ' + esc(B.domain) : '') + ' · 검사번호 ' + esc(D.no || '-') + ' · 발급 ' + esc(issued) + '</p>';
    p2 += '</section>';

    return '<div class="amc"><div class="amc-wmk" aria-hidden="true">' + esc(B.wm || B.en || B.ko) + '</div>' + p1 + p2 + '</div>';
  }

  /* 메일 첨부 PDF 로 바꿀 한 장짜리 HTML(글꼴 · 쪽 설정 · 색을 모두 안에 담음). 그림은 data: 주소로 넣어 보내야 함 */
  function doc(D, B) {
    return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>' + esc((B.ko || '') + ' ' + (D.title || 'AI 작성률 검사 결과확인서')) + '</title><style>' +
      pageCss(D, B) + '\nhtml,body{margin:0;padding:0;background:#fff}body{font-family:"Pretendard","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif}\n' + css(B) + '</style></head><body>' + html(D, B) + '</body></html>';
  }

  /* 인쇄 창 열기(대상 'PDF로 저장'). 끝나면 원래대로 */
  function print(D, B, opt) {
    opt = opt || {};
    ensureCss(B);
    var box = document.getElementById('amCert');
    if (!box) { box = document.createElement('div'); box.id = 'amCert'; document.body.appendChild(box); }
    box.innerHTML = html(D, B);
    try {   // 1쪽 요약이 한 쪽을 넘으면 본문 앞 쪽 나눔을 빼서 거의 빈 쪽이 생기지 않게(A4 글 칸 180 × 268mm)
      box.style.cssText = 'display:block;position:absolute;left:-10000px;top:0;width:180mm;visibility:hidden';
      var s1 = box.querySelector('.amc > section'), h1 = s1 ? s1.getBoundingClientRect().height : 0;
      if (h1 > 266 * 96 / 25.4) { var pgS = box.querySelector('.amc-pg'); if (pgS) { pgS.classList.remove('amc-pg'); pgS.style.marginTop = '20px'; } }
    } catch (e) { /* 그대로 */ }
    box.style.cssText = '';
    var pg = document.getElementById('amc-page');
    if (!pg) { pg = document.createElement('style'); pg.id = 'amc-page'; document.head.appendChild(pg); }
    pg.textContent = pageCss(D, B);
    var root = document.documentElement, th = root.getAttribute('data-theme'), title = document.title;
    root.setAttribute('data-theme', 'light');
    document.title = opt.title || ((B.ko || 'AI') + '_결과확인서_' + (D.no || ''));
    document.body.classList.add('amc-printing');
    var done = function () {
      window.removeEventListener('afterprint', done);
      document.body.classList.remove('amc-printing'); box.innerHTML = ''; pg.textContent = '';
      if (th) root.setAttribute('data-theme', th); else root.removeAttribute('data-theme');
      document.title = title;
      if (opt.after) try { opt.after(); } catch (e) { /* 없음 */ }
    };
    window.addEventListener('afterprint', done);
    var imgs = box.querySelectorAll('img'), wait = Array.prototype.map.call(imgs, function (im) { return im.complete ? null : new Promise(function (okk) { im.onload = im.onerror = okk; setTimeout(okk, 1500); }); }).filter(Boolean);
    Promise.all(wait).then(function () { setTimeout(function () { try { window.print(); } catch (e) { done(); } }, 60); });
    return done;
  }

  window.AMCert = { v: '1.5', html: html, doc: doc, print: print, fp: fp, stamp: stamp, mask: mask, makeNo: makeNo, pat: pat, patText: patText, neutral: neutral, css: function (B) { ensureCss(B); }, cssText: css };
})();
