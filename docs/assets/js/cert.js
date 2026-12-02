/* AMCert 1.3 (2026.12.02) : AI 작성률 검사 결과확인서(인쇄 · PDF 저장 · 메일 첨부 문서). 카피휴먼과 형제 사이트가 같이 씀.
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
   1쪽: 브랜드 머리 · 제목 · 요약 · 01 검사 정보 · 02 분석 정보(+ 분포) · 03 분석 의견 · 04 패턴 감지 수준 기준 · 확인란 · 안내 · 인장
   2쪽부터: 05 AI 패턴 문장 표시 · 06 AI 생성 패턴 분석. 쪽마다 아래 브랜드 · 검사번호 · 쪽 번호, 가운데 옅은 브랜드 글자.
   사용: AMCert.print(데이터, 브랜드) · AMCert.doc(데이터, 브랜드)(메일 첨부 PDF 로 바꿀 한 장짜리 HTML) · AMCert.fp(글) → SHA-256 */
(function () {
  'use strict';
  if (window.AMCert && window.AMCert.v >= '1.3') return;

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

  function css(B) {
    var c = (B && B.color) || '#4f46e5';
    return [
      '#amCert{display:none}',
      '@media print{body.amc-printing>*:not(#amCert){display:none!important}body.amc-printing #amCert{display:block!important}html,body.amc-printing{background:#fff!important}}',
      '.amc{position:relative;color:#0f172a;font-size:9.1pt;line-height:1.5;letter-spacing:-.01em;word-break:keep-all;overflow-wrap:anywhere;-webkit-print-color-adjust:exact;print-color-adjust:exact;text-align:left}',
      '.amc *{box-sizing:border-box}',
      '.amc table{width:100%;border-collapse:collapse;table-layout:fixed}',
      '.amc-wmk{position:fixed;left:0;right:0;top:44%;text-align:center;font:700 60pt/1 Arial,Helvetica,sans-serif;letter-spacing:.01em;color:#0f172a;opacity:.028;transform:rotate(-24deg);pointer-events:none;white-space:nowrap}',
      '.amc-band{height:0;border-top:2.5px solid ' + c + '}',
      '.amc-top{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:8px 0 8px;border-bottom:1px solid #e2e8f0}',
      '.amc-logo{display:flex;align-items:center;gap:8px;min-height:28px}',
      '.amc-logo svg,.amc-logo img{height:25px;width:auto;display:block}',
      '.amc-logo b{font-size:13.5pt;font-weight:800;letter-spacing:-.02em;color:#0f172a}',
      '.amc-logo small{font-size:7.6pt;font-weight:700;letter-spacing:.16em;color:#64748b}',
      '.amc-id{text-align:right;font-size:7.8pt;color:#64748b;line-height:1.45}',
      '.amc-id b{display:block;font-size:9.6pt;color:#0f172a;font-weight:700;letter-spacing:.03em;font-variant-numeric:tabular-nums}',
      '.amc-tt{margin:8px 0 7px}',
      '.amc-kick{margin:0;font-size:9.4pt;font-weight:700;color:' + c + '}',
      '.amc-tt h1{margin:1px 0 0;font-size:19pt;line-height:1.2;font-weight:800;letter-spacing:-.04em;color:#0f172a}',
      '.amc-dn{margin:3px 0 0;font-size:9.6pt;color:#334155;font-weight:600}',
      '.amc-dn span{color:#64748b;font-weight:500;margin-right:6px}',
      '.amc-hero{display:grid;grid-template-columns:62mm minmax(0,1fr);gap:7mm;align-items:center;padding:8px 18px 8px;border-radius:4px;background:#fff;border:1px solid #cbd5e1;break-inside:avoid}',
      '.amc-hl{font-size:8.6pt;font-weight:700;color:#64748b}',
      '.amc-big{display:block;margin:1px 0 4px;font-size:33pt;line-height:1;font-weight:800;letter-spacing:-.05em;font-variant-numeric:tabular-nums}',
      '.amc-pill{display:inline-flex;align-items:center;padding:0 8px;border:1px solid currentColor;border-radius:3px;font-size:8.4pt;font-weight:700;line-height:1.6;white-space:nowrap}',
      '.amc-vl{margin:5px 0 0;font-size:9pt;font-weight:600;color:#334155}',
      '.amc-g{position:relative;height:7px;margin:8px 0 21px;border-radius:2px;background:#e9ecf0}',
      '.amc-g i{position:absolute;left:0;top:0;bottom:0;border-radius:2px}.amc-g s{position:absolute;top:-3px;bottom:-3px;width:1px;background:#9aa3af}',
      '.amc-g u{position:absolute;top:13px;transform:translateX(-50%);text-decoration:none;font-size:7.6pt;font-weight:600;color:#64748b;white-space:nowrap}',
      '.amc-g u.a{transform:none}.amc-g u.z{transform:translateX(-100%)}',
      '.amc-sum{margin:0;font-size:8.8pt;color:#334155}',
      '.amc-sh{display:flex;align-items:baseline;gap:8px;margin:8px 0 4px;font-size:10.8pt;font-weight:800;letter-spacing:-.02em;color:#0f172a;break-after:avoid}',
      '.amc-sh i{font-style:normal;font-size:8.4pt;font-weight:800;color:' + c + ';letter-spacing:.06em}',
      '.amc-sh small{margin-left:auto;font-size:8pt;font-weight:500;color:#64748b}',
      '.amc-sub{margin:-2px 0 7px;font-size:8.6pt;color:#64748b}',
      '.amc-kv{display:grid;grid-template-columns:1fr 1fr;margin:0;border:1px solid #cbd5e1;border-radius:3px;overflow:hidden;break-inside:avoid}',
      '.amc-kv>div{display:grid;grid-template-columns:22mm minmax(0,1fr);border-bottom:1px solid #e2e8f0}',
      '.amc-kv>div:nth-child(odd){border-right:1px solid #e2e8f0}',
      '.amc-kv>div.w{grid-column:1/-1;border-right:0}',
      '.amc-kv>div.e{border-bottom:0}',
      '.amc-kv dt{padding:3px 10px;background:#f4f5f7;color:#475569;font-weight:600;font-size:8.6pt}',
      '.amc-kv dd{margin:0;padding:3px 10px;font-weight:600;color:#0f172a;font-size:9pt;font-variant-numeric:tabular-nums}',
      '.amc-ok{display:inline-flex;align-items:center;gap:3px;margin-right:9px;white-space:nowrap}',
      '.amc-ok svg{width:10px;height:10px;fill:none;stroke:' + c + ';stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}',
      '.amc-hint{color:#a3acb9;font-weight:400}',
      '.amc-tl{display:grid;grid-template-columns:repeat(var(--n,7),minmax(0,1fr));border:1px solid #cbd5e1;border-radius:3px 3px 0 0;overflow:hidden;break-inside:avoid}',
      '.amc-tl>div{text-align:center;background:#fff;border-left:1px solid #e2e8f0}.amc-tl>div:first-child{border-left:0}',
      '.amc-tl span{display:flex;align-items:center;justify-content:center;padding:3px 4px;background:#f4f5f7;border-bottom:1px solid #e2e8f0;font-size:7.8pt;font-weight:600;color:#475569;line-height:1.3;min-height:2.2em}',
      '.amc-tl b{display:block;padding:3px 4px 4px;font-size:13pt;font-weight:800;letter-spacing:-.03em;font-variant-numeric:tabular-nums}',
      '.amc-ds{padding:5px 12px 4px;border:1px solid #cbd5e1;border-top:0;border-radius:0 0 3px 3px;break-inside:avoid}',
      '.amc-dsh{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:0 0 4px;font-size:8.2pt;color:#475569}',
      '.amc-dsh b{font-weight:700;color:#0f172a}',
      '.amc-dsl{display:flex;gap:9px;font-size:7.4pt;color:#64748b;white-space:nowrap}',
      '.amc-dsl i{display:inline-block;width:9px;height:7px;border-radius:1px;margin-right:3px;vertical-align:0}',
      '.amc-dsb{display:flex;height:10px;border-radius:2px;overflow:hidden;background:#eef0f3}',
      '.amc-dsb i{display:block;flex-basis:0;min-width:.6px;background:#eef0f3}',
      '.amc-dsb i.amc-hi,.amc-dsl i.amc-hi{background:' + c + '}.amc-dsb i.amc-mid,.amc-dsl i.amc-mid{background:' + mix(c, 0.58) + '}.amc-dsb i.amc-low,.amc-dsl i.amc-low{background:' + mix(c, 0.3) + '}.amc-dsl i.amc-no{background:#eef0f3;border:1px solid #d5dae1}',
      '.amc-dsa{display:flex;justify-content:space-between;margin-top:2px;font-size:7.2pt;color:#94a3b8}',
      '.amc-op{padding:6px 14px 7px;border:1px solid #cbd5e1;border-radius:3px;break-inside:avoid}',
      '.amc-vd{display:flex;align-items:center;gap:8px;margin:0 0 4px;font-weight:700;font-size:9.6pt}',
      '.amc-op ol{margin:0;padding-left:17px}.amc-op li{margin:0}',
      '.amc-cr{border:1px solid #cbd5e1;border-radius:3px;overflow:hidden;break-inside:avoid}',
      '.amc-cr>div{display:grid;grid-template-columns:22mm minmax(0,1fr);border-bottom:1px solid #e2e8f0}.amc-cr>div:last-child{border-bottom:0}',
      '.amc-cr b{padding:3px 10px;background:#f4f5f7;color:#475569;font-weight:600;font-size:8.6pt}',
      '.amc-cr>div>span{padding:3px 10px;font-size:8.8pt}',
      '.amc-cr em{font-style:normal;font-weight:700}',
      '.amc-cf{display:grid;grid-template-columns:auto 1fr 1fr 1fr;margin-top:8px;border:1px solid #cbd5e1;border-radius:3px;overflow:hidden;break-inside:avoid}',
      '.amc-cf>*{padding:5px 10px;font-size:8.4pt;color:#64748b;border-left:1px solid #e2e8f0}',
      '.amc-cf>b{border-left:0;background:#f4f5f7;color:#0f172a;font-weight:700;letter-spacing:.3em;display:flex;align-items:center}',
      '.amc-cf>span{min-height:24px}',
      '.amc-bt{display:flex;align-items:center;gap:12px;margin-top:7px;break-inside:avoid}',
      '.amc-nt{flex:1;min-width:0;padding:6px 11px;border-radius:3px;background:#f4f5f7;font-size:7.8pt;line-height:1.55;color:#475569}',
      '.amc-sl{flex:0 0 23mm;text-align:center}',
      '.amc-seal{display:block;width:23mm;height:23mm;margin:0 auto;transform:rotate(-9deg);opacity:.93}',
      '.amc-pg{break-before:page;page-break-before:always}',
      '.amc-lg{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;margin:0 0 9px;font-size:8.2pt;color:#334155}',
      '.amc-lg i{display:inline-block;width:12px;height:9px;border-radius:2px;margin-right:4px;vertical-align:-1px}',
      '.amc-tx{padding:13px 15px;border:1px solid #cbd5e1;border-radius:3px;background:rgba(255,255,255,.92)}',
      '.amc-tx p{margin:0 0 7px;font-size:9.6pt;line-height:1.92;text-align:justify}',
      '.amc-s{padding:1px 0}.amc-s.amc-hi{background:' + mix(c, 0.22) + '}.amc-s.amc-mid{background:' + mix(c, 0.14) + '}.amc-s.amc-low{background:' + mix(c, 0.08) + '}',
      '.amc-sc{display:inline-block;margin:0 1px 0 3px;padding:0 4px;border-radius:2px;font-size:6.6pt;font-weight:700;line-height:1.55;color:#fff;vertical-align:1px;letter-spacing:-.01em;white-space:nowrap;background:' + c + '}.amc-sc.amc-mid{background:' + mix(c, 0.72) + '}.amc-sc.amc-low{background:' + mix(c, 0.52) + '}',
      '.amc-ft{border:1px solid #cbd5e1;border-radius:3px;overflow:hidden}',
      '.amc-ft th,.amc-ft td{padding:6px 10px;border-bottom:1px solid #e2e8f0;font-size:8.8pt;vertical-align:middle;text-align:left}',
      '.amc-ft th{background:#f4f5f7;color:#475569;font-weight:600}',
      '.amc-ft tr{break-inside:avoid;page-break-inside:avoid}.amc-ft tr:last-child td{border-bottom:0}',
      '.amc-ft .amc-c{text-align:center}',
      '.amc-ft td small{display:block;margin-top:1px;font-size:7.8pt;color:#64748b;font-weight:400}',
      '.amc-br{display:flex;align-items:center;gap:6px}',
      '.amc-br span{flex:1;height:6px;border-radius:2px;background:#eef0f3;overflow:hidden}.amc-br span i{display:block;height:100%;background:' + c + '}',
      '.amc-br b{min-width:2.6em;text-align:right;font-weight:700;font-size:8.4pt;font-variant-numeric:tabular-nums}',
      '.amc-pl{font-weight:700}.amc-pl.amc-hi{color:' + c + '}.amc-pl.amc-mid{color:#0f172a}.amc-pl.amc-low{color:#64748b;font-weight:600}',
      '.amc-end{margin-top:12px;font-size:8pt;color:#64748b;text-align:right}'
    ].join('\n');
  }
  function ensureCss(B) {
    var st = document.getElementById('amc-css');
    if (!st) { st = document.createElement('style'); st.id = 'amc-css'; document.head.appendChild(st); }
    var key = (B && B.color) || '#4f46e5';
    if (st.getAttribute('data-c') !== key) { st.textContent = css(B); st.setAttribute('data-c', key); }
  }
  function pageCss(D, B) {
    var brand = (B.ko || '') + (B.domain ? ' · ' + B.domain : '');
    return '@page{size:A4;margin:12mm 13mm 15mm;' +
      '@bottom-left{content:' + cssStr(brand) + ';font-size:7.6pt;color:#64748b}' +
      '@bottom-center{content:' + cssStr('검사번호 ' + (D.no || '')) + ';font-size:7.4pt;color:#94a3b8}' +
      '@bottom-right{content:counter(page) " / " counter(pages);font-size:7.6pt;color:#64748b}' +
      '@top-left{content:' + cssStr((B.ko || '') + ' ' + (D.title || 'AI 작성률 검사 결과확인서')) + ';font-size:7.4pt;color:#94a3b8}}' +
      '@page:first{@top-left{content:none}}';
  }
  function logoHtml(B, small) {
    if (B.logoHtml) return '<div class="amc-logo">' + B.logoHtml + (B.logoText ? '<b>' + esc(B.ko) + '</b>' : '') + '</div>';
    if (B.logo) return '<div class="amc-logo"><img src="' + esc(B.logo) + '" alt=""><b>' + esc(B.ko) + '</b>' + (B.en && !small ? '<small>' + esc(B.en) + '</small>' : '') + '</div>';
    return '<div class="amc-logo"><b>' + esc(B.ko) + '</b>' + (B.en ? '<small>' + esc(B.en) + '</small>' : '') + '</div>';
  }
  var CK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8.4 6.4 11.4 12.8 4.8"/></svg>';
  function ok(label) { return '<span class="amc-ok">' + CK + esc(label) + '</span>'; }
  function lvOf(s) { var g = +s.g || 0; return g >= 3 ? 'hi' : g === 2 ? 'mid' : g === 1 ? 'low' : (+s.p || 0) >= 85 ? 'hi' : (+s.p || 0) >= 65 ? 'mid' : 'low'; }
  function docHtml(list) {
    var out = [], cur = null, buf = [];
    function flush() { if (buf.length) out.push('<p>' + buf.join(' ') + '</p>'); buf = []; }
    (list || []).forEach(function (s) {
      if (s.lock) return;
      if (s.para !== cur) { flush(); cur = s.para; }
      var t = esc(s.t);
      if (s.ai) { var lv = lvOf(s); buf.push('<span class="amc-s amc-' + lv + '">' + t + '</span><span class="amc-sc amc-' + lv + '">AI 패턴 감지</span>'); }
      else buf.push(t);
    });
    flush();
    return out.join('');
  }
  function gauge(rate, col, thr) {
    var r = Math.max(1, Math.min(100, +rate || 0)), a = thr.risk, b = thr.unfit;
    return '<div class="amc-g"><i style="width:' + r + '%;background:' + col + '"></i><s style="left:' + a + '%"></s><s style="left:' + b + '%"></s>' +
      '<u class="a" style="left:0">0 안전</u><u style="left:' + a + '%">' + a + ' 보통</u><u style="left:' + b + '%">' + b + ' 높음</u><u class="z" style="left:100%">100</u></div>';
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
  function distHtml(ds) {
    if (!ds) return '';
    return '<div class="amc-ds"><div class="amc-dsh"><b>문서 위치별 AI 패턴 분포</b><span class="amc-dsl"><span><i class="amc-hi"></i>감지 높음</span><span><i class="amc-mid"></i>보통</span><span><i class="amc-low"></i>낮음</span><span><i class="amc-no"></i>감지 없음</span></span></div>' +
      '<div class="amc-dsb">' + ds.segs.map(function (s) { return '<i' + (s.lv ? ' class="amc-' + s.lv + '"' : '') + ' style="flex-grow:' + s.w + '"></i>'; }).join('') + '</div>' +
      '<div class="amc-dsa"><span>문서 처음</span><span>가운데</span><span>끝</span></div></div>';
  }
  /* 03 분석 의견: 엔진 문장은 쓰지 않고 숫자로 사실만(계산 방법 · 고치는 방법은 넣지 않음) */
  function opinions(D, rows, ds) {
    var st = D.stats || {}, o = [], aiN = +st.aiN || 0;
    o.push('검사한 문서 ' + num(D.chars) + '자(' + num(D.n) + '문장)에서 AI 패턴이 감지된 문장은 ' + (aiN ? num(aiN) + '개입니다.' : '없습니다.'));
    if (st.segN) o.push('문서를 ' + num(st.segN) + '개 구간으로 나누어 분석한 결과, ' + (st.segAi ? num(st.segAi) + '개 구간에서 AI 패턴이 감지되었습니다.' : 'AI 패턴이 뚜렷한 구간은 없습니다.'));
    var top = rows.filter(function (r) { return r.n > 0; }).slice(0, 2).map(function (r) { return r.name; });
    if (top.length === 2) o.push("가장 많이 감지된 패턴은 '" + top[0] + "'" + josa(top[0], '과', '와') + " '" + top[1] + "'입니다.");
    else if (top.length === 1) o.push("가장 많이 감지된 패턴은 '" + top[0] + "'입니다.");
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

  /* D: 결과, B: 브랜드. 돌려주는 값: 문서 HTML */
  function html(D, B) {
    var st = D.stats || {}, thr = D.thr || { risk: 20, unfit: 40 };
    var bk = lvKey(D, thr), L = LVL[bk] || LVL.short, col = L[1], full = bk === 'risk' || bk === 'unfit';   // full: 20% 이상(휴머나이징 전 상세 결과)
    var u = D.user || {}, code = mask(u.code), tAi = 'AI 패턴 문장', tSeg = 'AI 패턴 구간';
    var title = D.title || 'AI 작성률 검사 결과확인서', kick = (B.ko || '') + ' AI 패턴 분석';
    var issued = D.issuedAt || stamp(), lvTxt = '패턴 감지 수준 ' + L[0];
    var rows = patRows(D.feat, !full), ds = full ? dist(D.sentences) : null;

    var top = '<div class="amc-band"></div><div class="amc-top">' + logoHtml(B) + '<div class="amc-id">검사번호<b>' + esc(D.no || '-') + '</b>발급 ' + esc(issued) + '</div></div>';
    var tt = '<div class="amc-tt"><p class="amc-kick">' + esc(kick) + '</p><h1>' + esc(title) + '</h1><p class="amc-dn"><span>문서</span>' + esc(D.doc || '붙여 넣은 글') + '</p></div>';

    var sumLine = '<p class="amc-sum">' + tAi + ' <b>' + num(st.aiN) + '개</b> / 전체 ' + num(D.n) + '문장' + (st.segN ? ' · ' + tSeg + ' <b>' + num(st.segAi) + ' / ' + num(st.segN) + '</b>' : '') + '</p>';
    var hero = '<div class="amc-hero"><div><span class="amc-hl">AI 패턴 분석 결과</span><b class="amc-big" style="color:' + col + '">' + esc(D.rate) + '%</b>' +
      '<span class="amc-pill" style="color:' + col + '">' + esc(lvTxt) + '</span><p class="amc-vl">' + esc(L[2]) + '</p></div>' +
      '<div>' + gauge(D.rate, col, thr) + sumLine + '</div></div>';

    var idRow = u.label ? [esc(u.label), u.id ? esc(u.id) : '<span class="amc-hint">-</span>'] : ['이용 코드', code ? esc(code) : '<span class="amc-hint">-</span>'];
    var kv = [
      idRow, ['검사 유형', ok('AI 작성률 검사') + ok('AI 패턴 분석')],
      ['이메일', u.email ? esc(u.email) : '<span class="amc-hint">-</span>'], ['발급형태', ok('상세(전체 문장)')],
      ['검사일시', esc(D.checkedAt || issued)], ['발급일시', esc(issued)],
      ['검사 범위', '전체 ' + num(D.chars) + '자' + (D.noSp ? '(공백 제외)' : D.charsNs ? '(공백 제외 ' + num(D.charsNs) + '자)' : '') + ' · ' + num(D.n) + '문장'], ['검사 엔진', esc(D.engine || '-')]
    ];
    var wide = [];   // 13:31 대표 '문서 고유값은 안 넣어도 됨'
    if (D.memo) wide.push(['비고', esc(D.memo)]);
    var kvh = '<dl class="amc-kv">' + kv.map(function (r, i) { return '<div' + (!wide.length && i >= kv.length - 2 ? ' class="e"' : '') + '><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') +
      wide.map(function (r, i) { return '<div class="w' + (i === wide.length - 1 ? ' e' : '') + '"><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>';

    var cols = D.statCols || [
      { k: 'AI 작성률', v: D.rate + '%', c: 'lv' }, { k: '검사 문장', v: num(D.n) }, { k: tAi, v: num(st.aiN) },
      { k: '감지 높음', v: num(st.hi) }, { k: '감지 보통', v: num(st.mid) }, { k: '감지 낮음', v: num(st.low) }, { k: tSeg, v: st.segN ? num(st.segAi) + ' / ' + num(st.segN) : '-' }
    ];
    var tiles = '<div class="amc-tl" style="--n:' + cols.length + (ds ? '' : ';border-radius:3px') + '">' + cols.map(function (c) { return '<div><span>' + esc(c.k) + '</span><b' + (c.c ? ' style="color:' + (c.c === 'lv' || c.c === 'band' ? col : c.c) + '"' : '') + '>' + esc(c.v) + '</b></div>'; }).join('') + '</div>' + distHtml(ds);

    var ops = full ? opinions(D, rows, ds) : opinionsSafe(D, bk);
    var op = '<div class="amc-op"><p class="amc-vd"><span class="amc-pill" style="color:' + col + '">' + esc(lvTxt) + '</span><span>' + esc(L[2]) + '</span></p>' +
      (ops.length ? '<ol>' + ops.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ol>' : '') + '</div>';

    var cn = D.critName ? ' <span class="amc-hint">(' + esc(String(D.critName).replace(/판정 기준/g, '분석 기준')) + ')</span>' : '';
    var crit = [
      ['<em style="color:' + LVL.unfit[1] + '">높음</em>', 'AI 작성률 ' + thr.unfit + '% 이상'],
      ['<em style="color:' + LVL.risk[1] + '">보통</em>', 'AI 작성률 ' + thr.risk + '% 이상 ' + thr.unfit + '% 미만'],
      ['<em style="color:' + LVL.safe[1] + '">안전</em>', 'AI 작성률 ' + thr.risk + '% 미만' + cn],
      ['AI 작성률', '문장마다 매긴 AI 점수(0~99)를 문서 전체로 종합한 추정값']].concat(D.critRows || []);
    var crh = '<div class="amc-cr">' + crit.map(function (r) { return '<div><b>' + r[0] + '</b><span>' + r[1] + '</span></div>'; }).join('') + '</div>';

    var conf = '<div class="amc-cf"><b>확인</b><span>성명</span><span>서명</span><span>확인일</span></div>';
    var who = u.label ? (u.id ? '(' + esc(u.label) + ' ' + esc(u.id) + ')' : '') : (code ? '(이용 코드 ' + esc(code) + ')' : '');
    var note = '이 ' + esc(title) + '는 ' + esc(B.ko) + ' 이용자' + who + '가 검사한 문서를 ' + esc(B.engine || (B.ko + ' 판별 엔진')) + '이 분석해 만든 자료입니다. ' +
      'AI 작성률은 추정값이며 AI 사용 여부를 증명하지 않고, 법률 자문이 아닙니다. 학교 · 기관마다 평가 기준이 달라 이 결과와 최종 평가는 다를 수 있습니다. ' +
      '검사한 글은 서버에 저장하지 않으며, ' + (D.madeBy === 'mail' ? '이 문서는 결과 파일과 함께 이메일로 보내 드리려고 만든 것입니다.' : '이 문서는 이용자의 브라우저에서 만들어졌습니다.') + (B.op ? ' ' + esc(B.ko) + (B.domain ? '(' + esc(B.domain) + ')' : '') + ' · 운영 ' + esc(B.op) + '.' : '');

    var p1 = '<section>' + top + tt + hero +
      '<h2 class="amc-sh"><i>01</i>검사 정보</h2>' + kvh +
      '<h2 class="amc-sh"><i>02</i>분석 정보</h2>' + tiles +
      '<h2 class="amc-sh"><i>03</i>분석 의견</h2>' + op +
      '<h2 class="amc-sh"><i>04</i>패턴 감지 수준 기준</h2>' + crh +
      conf + '<div class="amc-bt"><div class="amc-nt">' + note + '</div>' + (B.seal || D.seal ? '<div class="amc-sl">' + seal(B, issued) + '</div>' : '') + '</div></section>';   // 인장은 켤 때만(대표 13:25 '1,2,3 샘플로' → 4번 인장은 기본으로 끔)

    var p2 = '<section class="amc-pg"><h2 class="amc-sh" style="margin-top:0"><i>05</i>' + tAi + ' 표시<small>' + tAi + ' ' + num(st.aiN) + '개 / 전체 ' + num(D.n) + '문장</small></h2>' +
      '<div class="amc-lg">' + ['hi', 'mid', 'low'].map(function (k) { return '<span><i class="amc-s amc-' + k + '"></i>감지 ' + SLV[k] + '</span>'; }).join('') + '<span><b class="amc-sc">AI 패턴 감지</b> AI 패턴이 감지된 문장</span></div>' +
      '<div class="amc-tx">' + docHtml(D.sentences) + '</div>';
    if (rows.length) {
      p2 += '<h2 class="amc-sh"><i>06</i>AI 생성 패턴 분석<small>' + rows.length + '가지</small></h2><p class="amc-sub">문서 내 반복적으로 나타나는 언어적 · 구조적 패턴을 분석합니다.</p>' +
        '<table class="amc-ft">' + (full ? '<colgroup><col style="width:43%"><col style="width:11%"><col style="width:11%"><col style="width:21%"><col style="width:14%"></colgroup>' : '<colgroup><col style="width:55%"><col style="width:15%"><col style="width:15%"><col style="width:15%"></colgroup>') +
        '<thead><tr><th>감지 패턴</th><th class="amc-c">감지 건수</th><th class="amc-c">감지 구간</th>' + (full ? '<th>감지 비중</th>' : '') + '<th class="amc-c">패턴 수준</th></tr></thead><tbody>' +
        rows.map(function (o) { return '<tr><td><b>' + esc(o.name) + '</b><small>' + esc(o.why) + '</small></td><td class="amc-c">' + num(o.n) + '</td><td class="amc-c">' + (o.segs ? num(o.segs) : '-') + '</td>' + (full ? '<td><div class="amc-br"><span><i style="width:' + Math.max(2, o.pct) + '%"></i></span><b>' + o.pct + '%</b></div></td>' : '') + '<td class="amc-c"><span class="amc-pl amc-' + o.lv + '">' + SLV[o.lv] + '</span></td></tr>'; }).join('') + '</tbody></table>';
    }
    if (D.endLine) p2 += '<p class="amc-end">' + esc(B.ko) + (B.domain ? ' · ' + esc(B.domain) : '') + ' · 검사번호 ' + esc(D.no || '-') + ' · 발급 ' + esc(issued) + '</p>';   // 쪽 아래 줄(브랜드 · 검사번호 · 쪽)이 있어 보통은 뺌(끝 줄 하나만 다음 쪽으로 넘어가지 않게)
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
    try {   // 1쪽 요약이 한 쪽을 넘으면 본문 앞 쪽 나눔을 빼서 거의 빈 쪽이 생기지 않게(A4 글 칸 184 × 270mm)
      box.style.cssText = 'display:block;position:absolute;left:-10000px;top:0;width:184mm;visibility:hidden';
      var s1 = box.querySelector('.amc > section'), h1 = s1 ? s1.getBoundingClientRect().height : 0;
      if (h1 > 268 * 96 / 25.4) { var pgS = box.querySelector('.amc-pg'); if (pgS) { pgS.classList.remove('amc-pg'); pgS.style.marginTop = '20px'; } }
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

  window.AMCert = { v: '1.3', html: html, doc: doc, print: print, fp: fp, stamp: stamp, mask: mask, makeNo: makeNo, pat: pat, patText: patText, neutral: neutral, css: function (B) { ensureCss(B); }, cssText: css };
})();
