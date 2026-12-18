/* 카피휴먼 검사 도구: ① 글 넣기 → ② AI 작성률 확인(결과확인서) → ③ 휴머나이징
   - 엔진: 카피휴먼 서버(DET · HUM)를 먼저 쓰고, 닿지 않으면 브라우저 안 CH-Lite로 검사합니다.
   - 카피킬러 AI생성검사 결과확인서(PDF)를 올리면 표시된 영역을 그대로 불러와 그 문장만 다듬을 수 있습니다.
   - 결과의 모든 수치는 엔진이 낸 실제 값입니다. 고정값이나 부풀린 값은 쓰지 않습니다.
   - 2026.12.03 오늘 무료 검사 횟수를 다 쓰면(서버 FREE_DAY, 브라우저마다 하루) 토큰 코드가 있는 손님은 토큰으로 바로 상세 결과서,
     코드가 없으면 충전하고 상세 결과서로 이어 가는 단추를 보여 줌(freeDayHtml). 예전에는 서버 오류 글만 나와 토큰이 있어도 막혔음 */
(function () {
  'use strict';
  var CH = window.CH, CFG = window.CH_CFG || {}, LITE = window.CHLite, CKP = window.CHCK;
  if (!CH || !LITE) return;
  var $ = CH.$, $$ = CH.$$, esc = CH.esc, ico = CH.ico;
  var FREE_MAX = CFG.freeMax || 6000, PAID_MAX = CFG.paidMax || 200000, CHUNK = CFG.chunk || 6000;
  var KINDKO = { thesis: '논문 · 학술지', report: '대학 과제', resume: '자기소개서', etc: '기타 문서' };   // 2026.11.26 대표: 글 종류 칩 이름(예전 논문 / 레포트 · 과제 / 자기소개서 / 기타)

  function TI() { return window.AMTextIn; }
  function canon(t) { return TI() ? TI().canon(t) : LITE.canon(t); }
  /* 붙여 넣은 글만 한 번 더 정리(파일에서 읽은 글은 그대로): 같은 문서를 어디서 복사해 넣어도 같은 결과가 나오게
     - 자모가 풀린 한글(NFD, 맥 등에서 복사)을 합침
     - PDF 보기 화면 등에서 복사해 줄마다 끊긴 문단을 한 줄로 이음(줄 대부분이 거의 같은 길이로 꽉 차 있고 문장 끝이 아닌 데서 끊긴 경우만.
       목록 · 제목 · 짧은 줄 · 문장이 끝난 줄 뒤는 그대로) */
  var WRAP_END = /[.?!。…:;]["'”’)\]」』]*$/;
  var WRAP_MARK = /^(?:[-–—•·*●○■□▶▷◆◇※→]|[①-⑳❶-❿]|\d{1,3}[.)]|[가-힣][.)]|\(\d{1,3}\)|[A-Za-z][.)]\s)/;
  function unwrap(s) {
    if (s.indexOf('\n') < 0) return s;
    return s.split('\n\n').map(function (p) {
      var L = p.split('\n'); if (L.length < 3) return p;
      var max = 0; L.forEach(function (x) { if (x.length > max) max = x.length; });
      if (max < 20) return p;
      var full = function (x) { return x.length >= max * 0.8 && !WRAP_END.test(x); };
      var body = L.slice(0, -1);
      if (body.filter(full).length < body.length * 0.6) return p;
      var out = L[0];
      for (var i = 1; i < L.length; i++) out += (full(L[i - 1]) && !WRAP_MARK.test(L[i]) ? ' ' : '\n') + L[i];
      return out;
    }).join('\n\n');
  }
  function pasted(t) { var s = String(t == null ? '' : t); if (s.normalize) s = s.normalize('NFC'); return unwrap(canon(s)); }
  function noSp(t) { return String(t || '').replace(/\s+/g, '').length; }
  var NOW_AT = 0;   // 2026.12.02 지난 결과를 다시 보일 때는 처음 만든 시각으로
  function nowStr() { var d = NOW_AT ? new Date(NOW_AT) : new Date(), p = function (x) { return ('0' + x).slice(-2); }; return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }
  function seq(list, fn) { var out = []; return list.reduce(function (p, x, i) { return p.then(function () { return fn(x, i); }).then(function (r) { out.push(r); }); }, Promise.resolve()).then(function () { return out; }); }
  /* 2026.11.22 처리 속도만(대표: '엔진 성능이나 결과가 바뀌면 절대 안 됨', AIMarker 13.30 과 같게): 6,000자 조각(묶음)을 PAR 개씩 동시에 보내고
     결과는 원래 순서대로 모음. 조각마다 보내는 값(글 · 말투 · 버전 · 코드)은 하나씩 보낼 때와 똑같음. ready() 가 거짓인 동안(말투 '자동'이 아직 안 정해짐)은
     하나씩 보내 첫 조각이 정한 말투를 나머지에 그대로 씀. 한 조각이라도 실패하면 새 조각은 더 보내지 않고(하나씩 보낼 때처럼 남은 토큰을 쓰지 않게),
     이미 보낸 조각이 끝나기를 기다렸다가 실패를 알림(늦게 끝난 조각의 진행 표시가 실패 안내를 덮지 않게).
     '처음 나온 안내 문구'처럼 순서가 있는 값은 다 받은 뒤 원래 순서로 고름 */
  var PAR = 4;
  function par(list, fn, ready) {
    var res = new Array(list.length), next = 0, err = null;
    function one() { var i = next++; return fn(list[i], i).then(function (r) { res[i] = r; }, function (e) { if (!err) err = e || { message: '' }; }); }
    function solo() { return !err && next < list.length && ready && !ready() ? one().then(solo) : Promise.resolve(); }
    function lane() { return !err && next < list.length ? one().then(lane) : Promise.resolve(); }
    return solo().then(function () { var ls = [], k = Math.min(PAR, list.length - next); while (k-- > 0) ls.push(lane()); return Promise.all(ls); }).then(function () { if (err) throw err; return res; });
  }

  /* 글 나누기: 문단 단위로 CHUNK자 이하, 긴 문단은 문장 끝에서 */
  function chunk(text, size) {
    size = size || CHUNK;
    var t = String(text), parts = [], seps = [];
    if (t.length <= size) return { parts: [t], seps: [] };
    var ps = t.split(/(\n{2,})/), cur = '', curSep = '';
    function push(s) { if (s) { parts.push(s); } }
    for (var i = 0; i < ps.length; i += 2) {
      var p = ps[i], sep = ps[i + 1] || '';
      if (p.length > size) {
        if (cur) { push(cur); seps.push(curSep || '\n\n'); cur = ''; }
        var ss = p.match(/[^.?!。]+[.?!。]+["'”’)]*\s*|[^.?!。]+$/g) || [p], b = '';
        ss.forEach(function (s) { if ((b + s).length > size && b) { push(b.replace(/\s+$/, '')); seps.push(' '); b = ''; } b += s; });
        cur = b.replace(/\s+$/, ''); curSep = sep;
        continue;
      }
      if (cur && (cur + curSep + p).length > size) { push(cur); seps.push(curSep || '\n\n'); cur = p; }
      else cur = cur ? cur + curSep + p : p;
      curSep = sep;
    }
    if (cur) push(cur);
    while (seps.length > parts.length - 1) seps.pop();
    return { parts: parts, seps: seps };
  }

  /* 서버 · 간이 엔진 결과를 같은 꼴로 */
  /* 엔진이 보낸 문구를 사이트의 확정적인 말로: 의심 → 검출 */
  function josaFix(t) { return t.replace(/'([^']*[가-힣])'과 /g, function (m, w) { return "'" + w + "'" + ((w.charCodeAt(w.length - 1) - 0xAC00) % 28 === 0 ? '와 ' : '과 '); }); }   // 2026.12.02 받침 없는 말 뒤 '와'
  function firm(t) {
    if (typeof t !== 'string') return t;
    if (window.AMCert && AMCert.patText) t = AMCert.patText(t);   // 2026.12.02 12:43 대표: 엔진 특성 이름 → 카피휴먼 AI 생성 패턴 이름
    return josaFix(t).replace(/AI 의심 문장|AI 패턴 문장|AI 검출 문장|의심 문장|검출 문장/g, 'AI 검출 문장')   // 2026.12.03 대표 표: AI 패턴 문장 → AI 검출 문장
      .replace(/AI 의심 구간|AI 패턴 구간|AI 검출 구간|의심 구간|검출 구간/g, 'AI 검출 구간')
      .replace(/\(높음 (\d+) · 중간 (\d+) · 낮음 (\d+)\)/g, function (m, a) { return '(고위험 문장 ' + a + '개)'; }).replace(/\(AI 점수 85 이상 (\d+)개\)/g, '(고위험 문장 $1개)').replace(/높음 · 중간 문장부터/g, 'AI 점수가 높은 문장부터')
      .replace(/AI 작성 패턴과 비슷한 문장으로 검출되었습니다/g, 'AI 검출 문장으로 분류되었습니다').replace(/현재 상태로 제출 · 게시하는 것은 권장하지 않습니다\./g, '이 상태로는 제출하지 마세요.');
  }
  function bandOf(b, aiN) {
    var k = (b && b.key) || 'short';
    var T = { unfit: ['부적합', 'AI 작성률이 기준치를 초과했습니다.'], risk: ['고위험', 'AI 작성률이 고위험 구간에 있습니다.'], safe: ['안전', 'AI 작성률이 안전 기준 이내입니다.'], caution: ['안전', 'AI 작성률이 안전 기준 이내입니다.'], short: ['판단 보류', '판단 보류 · 글이 짧아 판정하지 않았습니다'] }[k] || ['판단 보류', '판단 보류'];   // 2026.12.03 대표 표
    var label = T[1];
    return { key: k === 'caution' ? 'safe' : k, ko: T[0], label: label, why: ((b && b.why) || []).map(CH.bandWord).map(firm) };
  }
  /* 2026.12.03 대표('20% 미만은 안전 · 20~39% 고위험 · 40% 이상 부적합', AIMarker 와 같은 기준): 판정은 AI 작성률로만.
     이유 줄은 '작성률 · 기준' 한 줄과 'AI 검출 구간' 한 줄. 글이 짧아 판단 보류인 것은 그대로 */
  function bandOfRate(rate, aiN, seg) {
    var r = rate == null ? null : Math.round(+rate || 0), k = r == null ? 'short' : r >= 40 ? 'unfit' : r >= 20 ? 'risk' : 'safe';
    var why = r == null ? [] : ['AI 작성률 ' + r + '% · ' + (k === 'unfit' ? '기준치 초과' : k === 'risk' ? '고위험 구간(20~39%)' : '안전 기준(20% 미만) 이내')];
    if (seg && seg.segN) why.push('AI 검출 구간 ' + (seg.segAi || 0) + '/' + seg.segN);
    return bandOf({ key: k, why: why }, aiN);
  }
  function rateBand(N, b) { return !b || b.key === 'short' ? b : bandOfRate(N.rate, N.aiN, N); }
  function normalize(r, extra) {
    var a = r.ai || r.aiAfter || {};
    var N = {
      engine: r.engine === 'lite' ? 'lite' : 'server', full: !!r.full, rate: a.rate || 0, n: a.n || 0, chars: a.chars || 0, aiChars: a.aiChars || 0,
      aiN: a.aiN != null ? a.aiN : ((a.lv || {}).hi || 0) + ((a.lv || {}).mid || 0) + ((a.lv || {}).low || 0), lv: a.lv || { hi: 0, mid: 0, low: 0 },
      band: bandOf(a.band, a.aiN != null ? a.aiN : ((a.lv || {}).hi || 0) + ((a.lv || {}).mid || 0) + ((a.lv || {}).low || 0)),
      segN: a.segN || 0, segAi: a.segAi || 0, chat: a.chat || 0, feat: a.feat || [], opinion: (a.opinion || []).map(CH.bandWord).map(firm), cn: a.cn || '',
      sentences: a.sentences || [], segs: a.segs || null, model: a.model || '', ver: a.v || '', critName: a.critName || '', samples: r.samples || [], shown: a.shown, locked: !!a.locked || !r.full,
      autoTone: r.autoTone || '', flagChars: a.flagChars != null ? a.flagChars : (a.aiChars || 0), flagRate: a.flagRate != null ? a.flagRate : (a.rate || 0)
    };
    if (N.engine === 'lite') N.locked = true;
    N.band = rateBand(N, N.band);   // 2026.12.03 작성률로만 판정
    Object.keys(extra || {}).forEach(function (k) { N[k] = extra[k]; });
    return N;
  }
  function opinionOf(M) {
    var o = [], f2 = M.feat.slice(0, 2), top = f2.map(function (f) { return "'" + f.name + "'"; }).join(f2.length > 1 && /[가-힣]$/.test(f2[0].name) && (f2[0].name.charCodeAt(f2[0].name.length - 1) - 0xAC00) % 28 === 0 ? '와 ' : '과 ');   // 2026.12.02 받침 없으면 '와'
    o.push('검사한 글 ' + CH.n(M.chars) + '자 가운데 AI 검출 문장은 ' + CH.n(M.flagChars != null ? M.flagChars : M.aiChars) + '자(' + (M.flagRate != null ? M.flagRate : M.rate) + '%)이고, AI 작성률은 ' + M.rate + '%입니다.');   // 12:59 대표 '시크릿은 일일이 말할 필요 없음': 계산식 뺌
    o.push(M.segN + '개 구간 가운데 ' + M.segAi + '개 구간에서 AI 패턴이 뚜렷합니다.');
    if (top) o.push('가장 많이 나온 AI 문체 특성은 ' + top + '입니다.');
    o.push('AI 검출 문장은 ' + M.aiN + '개(고위험 문장 ' + M.lv.hi + '개)입니다. AI 점수가 높은 문장부터 고치면 AI 작성률이 가장 크게 내려갑니다.');
    o.push('다른 검사기에서는 이보다 높게 나올 수 있습니다. AI 검출 문장이 남아 있으면 제출 전에 고치세요.');
    return o;
  }
  function merge(rs, full, src) {
    if (rs.length === 1) return normalize(rs[0], { full: full, total: src.length });
    var M = { engine: 'server', full: full, rate: 0, n: 0, chars: 0, aiChars: 0, aiN: 0, lv: { hi: 0, mid: 0, low: 0 }, segN: 0, segAi: 0, chat: 0, feat: [], sentences: [], segs: [], samples: [], cn: '', total: src.length, locked: !full, autoTone: (rs[0] && rs[0].autoTone) || '', flagChars: 0 };
    var poff = 0, soff = 0, F = {};
    rs.forEach(function (r) {
      var a = r.ai || {}, ss = a.sentences || [], maxp = -1;
      ss.forEach(function (s) { var c = Object.assign({}, s); c.para = (s.para || 0) + poff; M.sentences.push(c); if ((s.para || 0) > maxp) maxp = s.para || 0; });
      (a.segs || []).forEach(function (g) { var c = Object.assign({}, g); c.s = g.s + soff; c.e = g.e + soff; M.segs.push(c); });
      poff += maxp + 1; soff += ss.length;
      M.n += a.n || 0; M.chars += a.chars || 0; M.aiChars += a.aiChars || 0; M.flagChars += a.flagChars != null ? a.flagChars : (a.aiChars || 0); M.segN += a.segN || 0; M.segAi += a.segAi || 0; M.chat += a.chat || 0;
      if (a.lv) { M.lv.hi += a.lv.hi || 0; M.lv.mid += a.lv.mid || 0; M.lv.low += a.lv.low || 0; }
      (a.feat || []).forEach(function (f) { var o = F[f.cat] = F[f.cat] || { cat: f.cat, name: f.name, n: 0, segs: 0, tags: [], why: f.why, lock: 0 }; o.n += f.n || 0; o.segs += f.segs || 0; if (f.lock) o.lock = 1; (f.tags || []).forEach(function (t) { if (o.tags.indexOf(t) < 0 && o.tags.length < 4) o.tags.push(t); }); });
      if (r.samples) M.samples = M.samples.concat(r.samples);
      if (!M.cn && a.cn) M.cn = a.cn; M.model = a.model || M.model; M.ver = a.v || M.ver; M.critName = a.critName || M.critName;
    });
    M.aiN = M.lv.hi + M.lv.mid + M.lv.low;
    M.rate = M.chars ? Math.round(M.aiChars * 100 / M.chars) : 0; M.flagRate = M.chars ? Math.round(M.flagChars * 100 / M.chars) : 0;
    M.feat = Object.keys(F).map(function (k) { var f = F[k]; f.share = M.segAi ? Math.round(f.segs * 100 / M.segAi) : 0; return f; }).sort(function (a, b) { return (b.segs - a.segs) || (b.n - a.n); });
    M.band = rateBand(M, bandOf(LITE.judge({ chars: M.chars, rate: M.rate, segN: M.segN, segAi: M.segAi, chat: M.chat, hi: M.lv.hi, mid: M.lv.mid }), M.aiN));   // 2026.12.03 작성률로만 판정
    M.opinion = opinionOf(M).map(firm);
    if (!full) M.segs = null;
    return M;
  }

  /* ---------- 그리기 ---------- */
  var BICO = { unfit: 'alert', risk: 'tri', safe: 'check', short: 'alert' };
  function gauge(rate) {
    var w = Math.max(1.5, Math.min(100, rate));
    return '<div class="gauge g3" aria-hidden="true"><div class="gauge-bar"><i style="width:' + w + '%"></i></div>' +   // 2026.12.03 아래 글을 세 구간 · 기준으로
      '<div class="gauge-bands"><span class="b-ok">안전<small>20% 미만</small></span><span class="b-mid">고위험<small>20~39%</small></span><span class="b-hi">부적합<small>40% 이상</small></span></div></div>';
  }
  function stat(label, value, cls) { return '<div><dt>' + label + '</dt><dd' + (cls ? ' class="' + cls + '"' : '') + '>' + value + '</dd></div>'; }
  function docHtml(sent, mode) {   // mode: free | full
    var out = [], cur = -1, buf = [];
    function flush() { if (buf.length) out.push('<p>' + buf.join(' ') + '</p>'); buf = []; }
    sent.forEach(function (s) {
      if (s.para !== cur) { flush(); cur = s.para; }
      var t = esc(s.t);
      if (s.ai && !s.lock && s.g) {
        var c = s.g === 3 ? 'hi' : s.g === 2 ? 'mid' : 'low';
        buf.push('<span class="s s-' + c + '" title="AI 패턴 · AI 점수 ' + (s.p != null ? s.p : '') + '">' + t + '<span class="sc">AI 패턴 감지</span></span>');
      } else buf.push('<span class="s">' + t + '</span>');
    });
    flush();
    return out.join('');
  }
  function featHtml(feat) {
    if (!feat.length) return '<p class="muted small">뚜렷한 AI 생성 패턴이 나오지 않았습니다.</p>';
    return '<div class="feats">' + feat.slice(0, 8).map(function (f) {
      var lock = !!f.lock;
      var tags = lock ? '<span>잠긴 예시</span><span>바꿀 표현</span>' : (f.tags || []).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
      var pt = window.AMCert && AMCert.pat ? AMCert.pat(f) : { name: f.name, why: f.why };   // 12:43 대표 'AI 문체 특성도 우리만의 패턴으로'
      return '<div class="feat' + (lock ? ' lock' : '') + '"><div class="feat-h"><b>' + esc(pt.name) + '</b><span>' + CH.n(f.n) + '곳' + (f.segs ? ' · ' + f.segs + '구간' : '') + '</span></div><p>' + esc(pt.why || f.why || '') + '</p>' + (tags ? '<div class="tags"' + (lock ? ' aria-hidden="true"' : '') + '>' + tags + '</div>' : '') + (lock ? '<p class="small muted">' + ico('lock') + ' 표현별 위치와 바꿀 말은 전체 결과에서 보입니다.</p>' : '') + '</div>';
    }).join('') + '</div>';
  }
  function engV(v, d) { var m = /^(\d+)\.(\d+)/.exec(String(v || '')); return m ? m[1] + '.' + m[2] : d; }   // 서버 판 '1.3.0' → '1.3'
  function engineLine(N) {
    return N.engine === 'lite' ? '카피휴먼 간이 엔진 CH-Lite 1.0' : '카피휴먼 판별 엔진 DET ' + engV(N.ver, '1.2') + (N.critName ? ' · ' + esc(N.critName.replace(/^(AIMarker|카피휴먼) 판정 기준/, '판정 기준')) : '');
  }
  /* 2026.12.02 대표('세 가지를 더한 화면 … 조잡하진 않은지' → '낮춘 파일 다운로드와 PDF 저장이 헷갈림'): 상세 결과확인서 머리에만 '결과확인서 PDF 저장' 하나.
     다듬은 글 화면은 다운로드 단추 아래 '파일을 메일로도 받기' 한 줄만(humAct). 인쇄 · PDF 에는 나오지 않음 */
  /* 2026.12.02 11:58 대표('결과확인서 디자인 개선 · 카피킬러 참고 · 고객 정보 · 검사 시간 전문성 있게 · 브랜드'):
     화면 머리에 브랜드 + 정보표(검사번호 · 검사일시 · 문서명 · 검사 범위 · 발급형태 · 이용 코드 · 검사 엔진 · 비고).
     PDF 저장은 cert.js(AMCert)가 따로 그린 문서(확인란 · 정보표 · 분석 정보 · 검사 기준 · 판정 및 종합 의견 · 본문 표시 · 쪽 번호) */
  var REPS = {}, repSeq = 0;
  var BRAND = { ko: '카피휴먼', en: 'CopyHuman', domain: 'copyhuman.kr', op: '성균관컨설팅', color: '#4f46e5', soft: '#eef0fd', wm: 'CopyHuman', engine: '카피휴먼 판별 엔진' };
  function wmSvg() { var w = document.querySelector('.logo svg.wm'); return w ? w.outerHTML.replace(/\sclass="wm"/, ' class="wm rc-wmsvg"').replace(/class="wm-c"/g, 'class="wm-c" fill="#373c3e"').replace(/class="wm-h"/g, 'class="wm-h" fill="#4f46e5"') : ''; }   // 결과확인서(메일 PDF)에서도 Copy 먹색 · Human 브랜드색
  function codeMask() { var c = String((CH.pass && CH.pass.code) || '').replace(/[^0-9A-Za-z]/g, ''); return c ? '••••-' + c.slice(-4).toUpperCase() : ''; }
  function stampOf(at) { var d = new Date(at), p = function (x) { return ('0' + x).slice(-2); }; return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }
  function repNo(N, src, at) {
    if (N.cn && !/^L-/.test(N.cn)) return N.cn;
    var d = new Date(at), p = function (x) { return ('0' + x).slice(-2); };
    var h = String(LITE.hash(String(src || (N.sentences || []).map(function (x) { return x.t || ''; }).join(' ')))).replace(/[^0-9a-z]/gi, '').toUpperCase();
    return (N.engine === 'lite' ? 'CL-' : 'CH-') + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + '-' + (h + '000000').slice(0, 6);
  }
  function engName(N) { return N.engine === 'lite' ? 'CH-Lite 1.0(간이)' : 'DET ' + engV(N.ver, '1.2'); }
  function cell(k, v, w) { return '<div' + (w ? ' class="w"' : '') + '><dt>' + k + '</dt><dd>' + v + '</dd></div>'; }
  function humMemo(h) { return h && h.after != null ? '휴머나이징 전 AI 작성률 ' + h.before + '% → 휴머나이징 후 ' + h.after + '%' : ''; }
  function certData(R) {
    var N = R.N, ctx = R.ctx || {};
    return {
      no: R.no, doc: ctx.docName || KINDKO[ctx.kind] || '붙여 넣은 글', user: { code: CH.pass && CH.pass.code, email: CH.sget('ch_mail') || '' },
      chars: N.total || N.chars, charsNs: N.total && N.chars && N.chars !== N.total ? N.chars : 0, n: N.n, rate: N.rate, band: N.band, stats: { aiN: N.aiN, hi: N.lv.hi, mid: N.lv.mid, low: N.lv.low, segN: N.segN, segAi: N.segAi },
      checkedAt: stampOf(R.at), issuedAt: stampOf(Date.now()), engine: engName(N), critName: String(N.critName || '').replace(/^(AIMarker|카피휴먼) 판정 기준/, '카피휴먼 판정 기준'),
      thr: { risk: 20, unfit: 40, mid: 65 }, opinion: N.opinion, sentences: N.sentences, feat: N.feat
    };
  }
  function repTools() {
    return '<div class="rep-tools" data-noprint><button class="rt-btn" type="button" data-act="pdf">' + ico('down') + '<span>상세 결과서 다운로드</span></button></div>';
  }
  function reportHtml(N, ctx) {
    ctx = ctx || {};
    var at = NOW_AT || Date.now(), rid = 'r' + (++repSeq), no = repNo(N, '', at), hm = humMemo(ctx.hum), code = codeMask(), wm = wmSvg();
    REPS[rid] = { N: N, ctx: ctx, at: at, no: no };
    var b = N.band, k = b.key;
    var cutNote = N.cut ? '<div class="lockline">' + ico('lock') + '<span>앞 ' + CH.n(N.checked || FREE_MAX) + '자만 검사했습니다(전체 ' + CH.n(N.total) + '자). 나머지 부분까지 검사하려면 상세 결과서를 받으세요.</span></div>' : '';
    var lockNote = N.locked && N.aiN > (N.shown || 0) ? '<div class="lockline">' + ico('lock') + '<span>AI 검출 문장 <b>' + N.aiN + '개</b> 가운데 가장 뚜렷한 <b>' + (N.shown || 0) + '개</b>만 표시했습니다. 나머지 ' + (N.aiN - (N.shown || 0)) + '개는 상세 결과서에서 확인할 수 있습니다.</span></div>' : '';
    var liteNote = N.engine === 'lite' ? '<p class="fine">엔진 서버와 연결되지 않아 이 브라우저 안의 간이 엔진으로 검사했습니다. 수치는 간이 엔진 기준이며 서버 엔진 결과와 다를 수 있습니다.</p>' : '';
    var info = '<dl class="rc-info">' + cell('문서명', esc(ctx.docName || KINDKO[ctx.kind] || '붙여 넣은 글'), 1) +   // 2026.12.03 네 칸씩 두 줄(문서명은 두 칸)
      cell('검사 분량', CH.n(N.total || N.chars) + '자 · ' + CH.n(N.n) + '문장') + cell('발급 유형', N.locked ? '요약 결과서(무료)' : '상세 결과서') +
      cell('검사번호', '<span class="mono">' + esc(no) + '</span>') + cell('검사일시', stampOf(at)) + cell('검사 엔진', esc(engName(N))) +
      cell('이용 코드', code ? '<span class="mono">' + code + '</span>' : '없음(무료 검사)') +
      '</dl>';   // 12:43 대표 '휴머나이징 전/후는 제출할 수 없으니 빼기'
    return '<article class="rep" data-rep="rep" data-rid="' + rid + '" aria-label="AI 작성률 검사 결과">' +
      '<header class="rep-h rc-h"><div class="rc-top"><div class="rc-id">' + (wm ? '<span class="rc-wm">' + wm + '</span>' : '<b class="rc-wt">카피휴먼</b>') + '<span class="rc-k">AI 패턴 분석</span></div></div>' +
      '<h3>AI 작성률 검사 결과서</h3>' + info + (N.locked ? '' : repTools()) + '</header>' +
      '<div class="rep-v is-' + k + '"><div class="verdict"><span class="pill is-' + k + '">' + ico(BICO[k]) + esc(b.ko) + '</span><h4>' + esc(b.label) + '</h4><ul class="why">' + (b.why || []).map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul></div>' +
      '<div><div class="gauge-n"><b data-n="' + N.rate + '" data-suf="%">' + N.rate + '%</b><span>AI 작성률</span></div>' + gauge(N.rate) + '</div></div>' +
      '<div class="rep-sec stats-sec"><h4>상세 분석</h4><dl class="rep-stats is-' + k + '">' + stat('AI 작성률', N.rate + '%', 'rate') + stat('전체 문장', CH.n(N.n)) + stat('AI 검출 문장', CH.n(N.aiN), N.aiN ? 'warn' : '') + stat('고위험 문장', CH.n(N.lv.hi)) + stat('AI 검출 구간', N.segN ? N.segAi + ' / ' + N.segN : '-') + '</dl></div>' + acts(humGo(N, ctx) + detGo(N, ctx)) +   // 2026.12.02 18:32 대표: 분석 정보 → AI 작성률 낮추기 → 상세 검사 결과서
      '<div class="rep-sec"><h4>종합 의견</h4><ol class="opinion">' + N.opinion.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ol></div>' +
      '<div class="rep-sec"><h4>AI 검출 문장 <span class="cnt">' + (N.locked ? '일부 표시' : '전체 표시') + '</span></h4>' + cutNote + lockNote +
      '<div class="legend"><span class="l-hi"><i></i>AI 검출 문장 표시 · 진할수록 AI 점수(0~99)가 높음</span></div>' +
      '<div class="doc" tabindex="0">' + docHtml(N.sentences, N.locked ? 'free' : 'full') + '</div></div>' +
      '<div class="rep-sec"><h4>AI 생성 패턴 분석 <span class="cnt">' + N.feat.length + '가지</span></h4>' + featHtml(N.feat) + '</div>' +
      '<div class="rep-sec"><p class="fine">검사 엔진: ' + engineLine(N) + '. AI 작성률은 문장마다 매긴 AI 점수를 문서 전체로 종합한 추정값이며 증명이 아닙니다. 다른 검사기의 결과와 다를 수 있고, 같은 글은 언제나 같은 결과가 나옵니다.</p>' + liteNote + '</div>' +
      '</article>';
  }
  /* 13.34(2026.11.23 21:36 대표 '검사했을때 나오는 화면에서 바로 휴머나이징 시작하기(AI 작성률 낮추기) 버튼 … 소모 토큰도 같이 … 누르면 바로 실행'):
     결과확인서 판정 바로 아래에 단추 하나. 누르면 아래 '글 전체 휴머나이징'과 같은 일(토큰이 있으면 묻지 않고 바로, 없으면 충전 창) */
  function humGo(N, ctx) {
    var t = ctx && ctx.text; if (!t) return '';
    var need = CH.costParts('pro', chunk(t).parts), n = (N && N.aiN) || 0, risky = N && N.band && (N.band.key === 'unfit' || N.band.key === 'risk');
    return '<div class="rep-cta"><span class="rc-ic">' + icoDown() + '</span><div class="rc-t"><b>' + (risky ? 'AI 작성률 ' + N.rate + '%, 지금 바로 낮추세요.' : 'AI 작성률 ' + N.rate + '%, 더 낮출 수 있습니다.') + '</b>' +   // 2026.12.03 대표 표
      '<span>원문의 의미를 유지하며 AI 작성률을 낮춥니다.</span>' +
      (CH.pass.code ? '' : '<small class="rc-safe">' + ico('lock') + '<span><b>성균관컨설팅 안전결제</b> · 회원가입 없이 · 카드 · 토스페이 · 계좌이체</span></small>') + '</div>' +   // 13.44(2026.11.26 대표 '운영사 · 안전결제는 적절한 위치에, 조잡하지 않게'): 토큰 코드가 없을 때 한 줄
      '<button class="btn btn-p rc-go" type="button" data-act="hum"><span>AI 작성률 낮추기 · ' + CH.tk(need) + '토큰</span>' + ico('arrow') + '</button></div>';
  }
  /* 2026.12.02 18:32 대표('상세내역서 만들었으니 토큰도 쓰게끔 CTA … 분석 정보를 위로 올리고 그 아래 AI 작성률 낮추기 그리고 그 밑에'):
     무료(요약) 결과에만 한 줄. 누르면 '전체 결과'(fullCheck, 아래 결제 칸의 전체 결과와 같은 값)와 같은 일 → 상세 결과확인서가 열리고 PDF 가 저절로 내려받아짐 */
  function detGo(N, ctx) {
    var t = ctx && ctx.text; if (!t || !N || !N.locked) return '';
    var need = CH.costParts('unit', chunk(t).parts), n = N.aiN || 0;
    return '<div class="rep-cta rc-det"><span class="rc-ic">' + ico('file') + '</span><div class="rc-t"><b>AI 작성률 상세 결과서</b>' +   // 2026.12.03 대표 표
      '<span>' + (n ? 'AI 검출 문장 ' + CH.n(n) + '개 상세 분석' : '문장별 AI 점수 · 검출 위치 상세 분석') + '</span></div>' +
      '<button class="btn btn-g rc-go" type="button" data-act="full"><span>상세 결과서 받기' + (need > 0 ? ' · ' + CH.tk(need) + '토큰' : '') + '</span>' + ico('arrow') + '</button></div>';
  }
  function acts(h) { return h ? '<div class="rc-acts" data-noprint>' + h + '</div>' : ''; }   // 2026.12.03 낮추기 · 상세 결과서 두 줄을 한 칸에
  function icoDown() { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/></svg>'; }   // 작성률이 내려가는 선
  /* 목표별 다듬기 계획(붙여 넣은 글): 검출 글자 가운데 얼마나 고쳐야 목표 아래로 내려가는지
     need = 전체 글자 × (지금 AI 작성률 − 목표) × 여유(1.25, 보수적으로), 검출 글자를 넘지 않음. 예상 수치는 고친 문장이 다시 잡히지 않을 때의 산술값 */
  function hourStr(h) { var m = Math.round(h * 2) / 2; if (m < 1) return '약 30분'; return '약 ' + Math.floor(m) + '시간' + (m % 1 ? ' 30분' : ''); }
  /* 2026.11.09 HUM 2.1: AI 작성률이 '문장 AI 점수 × 글자 수(7~92%)'가 되어 목표 다듬기도 같은 셈으로. 다듬을 문장은 AI 패턴 문장부터(그다음 AI 점수 35 이상),
     다듬은 문장에도 AI 몫이 PLAN_Q(18%) 남는다고 보고 목표(여유 25%)까지 고름. 예상 수치는 이 셈의 산술값 */
  var SH = { L: 0.07, U: 0.92 }, PLAN_Q = +CFG.planResid || 0.18;
  function shareOf(x) { return SH.L + (SH.U - SH.L) * Math.max(0, Math.min(100, +x.p || 0)) / 100; }
  function planPick(N, t, target, done) {
    var total = N.chars || noSp(t), M = +CFG.planMargin || 1.25, acc = total * (N.rate || 0) / 100;
    var fl = (N.sentences || []).map(function (x, i) { x._i = i; return x; }).filter(function (x) { return !x.skip && !(done && done[x._i]) && (x.ai || (+x.p || 0) >= 35); })
      .sort(function (a, b) { return ((b.ai ? 1 : 0) - (a.ai ? 1 : 0)) || ((b.g || 0) - (a.g || 0)) || ((b.p || 0) - (a.p || 0)) || (noSp(b.t) - noSp(a.t)); });
    var goal = target ? total * target / 100 / M : -1, sel = [], need = 0;
    for (var i = 0; i < fl.length && acc > goal; i++) { var L = noSp(fl[i].t), gain = Math.max(0, shareOf(fl[i]) - PLAN_Q) * L; if (!target && !fl[i].ai && gain <= 0) continue; sel.push(fl[i]); need += L; acc -= gain; }
    return { sel: sel, need: need, est: total ? Math.max(0, Math.round(acc * 100 / total)) : 0 };
  }
  function planAgg(N, t, target) {   // 무료 결과(문장 일부가 잠김)는 글자 합으로: 다듬은 AI 패턴 글자마다 AI 몫이 (U - PLAN_Q) 줄어든다고 봄
    var total = N.chars || noSp(t), M = +CFG.planMargin || 1.25, cur = total * (N.rate || 0) / 100, k = SH.U - PLAN_Q;
    var fc = N.flagChars != null ? N.flagChars : (N.aiChars || 0), aiN = N.aiN || 0;
    var need = target ? Math.min(fc, Math.max(0, Math.ceil((cur - total * target / 100 / M) / k))) : fc;
    return { sel: { length: fc && aiN ? Math.max(1, Math.min(aiN, Math.round(aiN * need / fc))) : 0 }, need: need, est: total ? Math.max(0, Math.round((cur - need * k) * 100 / total)) : 0 };
  }
  function planRows(N, t, done) {
    var part = !N.full || (N.sentences || []).some(function (x) { return x.lock; });   // 2.1 무료 결과는 잠긴 문장이 있어 글자 합으로 셈
    var pick = function (target) { return part && !done ? planAgg(N, t, target) : planPick(N, t, target, done); };
    var total = N.chars || noSp(t), rate = N.rate || 0, A = pick(0);
    if (!total || !A.sel.length || !A.need) return [];
    var ratio = noSp(t) ? t.length / noSp(t) : 1.3, H = +CFG.manualHour || 1.5;
    var C = chunk(t), full = !!N.full, unit = full ? 0 : CH.costParts('unit', C.parts);
    var rows = [], used = {};
    [30, 20, 10].forEach(function (target) {
      if (rate < target) return;
      var P = pick(target);
      if (!P.sel.length || P.est >= target || used[P.sel.length]) return;
      used[P.sel.length] = 1;
      rows.push({ target: target, need: P.need, est: P.est, n: P.sel.length });
    });
    if (!used[A.sel.length]) rows.push({ target: 0, need: A.need, est: A.est, n: A.sel.length });
    rows.forEach(function (r) {
      var withSp = Math.round(r.need * ratio);
      r.pro = CH.cost('pro', withSp); r.tok = Math.round((r.pro + unit) * 10) / 10; r.unit = unit;
      r.min = Math.max(1, Math.ceil(withSp / 1200)); r.hour = hourStr(withSp / 1000 * H);
    });
    return rows;
  }
  function planTable(rows, opt) {
    opt = opt || {};
    if (!rows.length) return '';
    return '<div class="tbl-wrap plan-wrap"><table class="plan-t"><thead><tr><th scope="col">' + (opt.head || '목표') + '</th><th scope="col">다듬을 분량</th><th scope="col">예상 AI 작성률</th><th scope="col">토큰</th><th scope="col">카피휴먼</th><th scope="col">직접 고치면</th><th scope="col"></th></tr></thead><tbody>' +
      rows.map(function (r, i) {
        var act = opt.act || 'plan', val = opt.val ? opt.val(r) : String(r.target), last = i === rows.length - 1;
        return '<tr' + (last ? ' class="all"' : '') + '><td class="tg" data-th="목표"><b>' + (r.target ? r.target + '% 미만' : (opt.allLabel || 'AI 패턴 문장 모두')) + '</b></td><td data-th="다듬을 분량">' + (opt.amount ? opt.amount(r) : '문장 ' + r.n + '개 · ' + CH.n(r.need) + '자') + '</td><td class="est" data-th="예상 AI 작성률"><b class="' + (r.est >= 40 ? 'c-hi' : r.est >= 20 ? 'c-mid' : 'c-ok') + '">' + r.est + '%</b><small>' + (r.est >= 40 ? '부적합' : r.est >= 20 ? '고위험' : '안전') + '</small></td><td class="n" data-th="토큰"><b>' + CH.tk(r.tok) + '토큰</b>' + (r.unit ? '<small class="muted"> · 전체 결과 포함</small>' : '') + '</td><td data-th="카피휴먼">약 ' + r.min + '분</td><td data-th="직접 고치면">' + r.hour + '</td>' +
          '<td class="act"><button class="btn btn-s ' + (last ? 'btn-p' : 'btn-g') + '" type="button" data-act="' + act + '" data-v="' + esc(val) + '">' + (r.target ? r.target + '% 미만으로 낮추기' : (opt.allBtn || 'AI 작성률 낮추기')) + (last ? ico('arrow') : '') + '</button></td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function planNote() {
    return '<p class="fine">예상 수치는 고른 문장을 다듬은 뒤에도 AI 몫이 ' + Math.round(PLAN_Q * 100) + '% 남는다고 본 산술값(여유 ' + Math.round(((+CFG.planMargin || 1.25) - 1) * 100) + '%)이며 다른 검사기를 보장하지 않습니다. 직접 고치는 시간은 1,000자당 ' + hourStr(+CFG.manualHour || 1.5) + '으로 잡은 추정입니다.</p>';
  }

  /* 2026.11.09 HUM 2.0 말투는 글마다 한 번 정함: 서버 검사(am.style check)가 글 전체의 자동 말투(autoTone)를 돌려줌. 'plain'이면 보고서 · 논설문처럼 보이는
     습니다체 글이라 엔진이 '~다'로 낮춤('~습니다'로 끝나는 문장은 판정 기준이 AI 쪽으로 크게 봐서 그대로 두면 잘 내려가지 않음).
     목표 다듬기는 문장 묶음마다 따로 보내서, 말투를 묶음마다 서버가 정하면 고른 묶음만 '~다'로 바뀌어 말투가 섞였음 → 정한 말투를 모든 조각(am.humanize · am.punc)에 똑같이 보냄.
     이용자가 끄면 원래 말투 그대로(keep). 정한 값은 글 앞부분 해시와 함께 sessionStorage(결제하고 돌아와도 같게) */
  function toneKey(t) { return LITE.hash(String(t || '').slice(0, 800)); }
  function toneSaved(t) { var sv = CH.ssget('ch_tone'); return sv && sv.k === toneKey(t) ? sv : null; }
  function toneSet(t, auto, on) { CH.ssset('ch_tone', { k: toneKey(t), auto: auto || '', on: !!on }); }
  function toneInit(t, auto) { var sv = toneSaved(t); if (auto && (!sv || sv.auto !== auto)) toneSet(t, auto, auto === 'plain'); }
  function toneReq(t, part) { var sv = toneSaved(t); if (!sv || !sv.auto) return part ? 'keep' : 'auto'; return sv.auto === 'plain' && sv.on ? 'plain' : 'keep'; }   // part: 문장 묶음만 보내는 다듬기(정한 말투가 없으면 바꾸지 않음)
  function toneHtml(t) {
    var sv = toneSaved(t); if (!sv || sv.auto !== 'plain') return '';
    return '<label class="tone-opt" style="display:flex;gap:10px;align-items:flex-start;margin:0 0 16px;padding:12px 14px;border:1px solid var(--line2);border-radius:12px;background:var(--card);cursor:pointer;line-height:1.55">' +
      '<input type="checkbox" data-tone' + (sv.on ? ' checked' : '') + ' style="margin-top:4px;flex:none;width:18px;height:18px">' +
      '<span><b>말투를 \'~다\'로 바꿔서 다듬기</b> <small class="muted">보고서 · 과제 · 논설문</small><br><small>이 글은 \'~습니다\' 말투입니다. 판정 기준이 \'~습니다\'로 끝나는 문장을 AI 쪽으로 크게 봐서, 말투를 그대로 두면 문장을 바꿔도 AI 작성률이 잘 내려가지 않습니다. 발표문 · 안내문처럼 \'~습니다\'가 꼭 필요하면 끄세요.</small></span></label>';
  }
  /* 2026.11.12 대표 요청(휴머나이징 방식 통일): 글 전체를 6,000자씩 같은 엔진(am.humanize)으로 다듬고, 서버가 같은 판정 기준으로 잰
     전후 AI 작성률을 보여 줌(humanize()). 이것을 첫 선택으로 두고, 문장 일부만 고르는 목표별 다듬기는 '필요한 만큼만'으로 아래에 접어 둠 */
  function humCard(t, N) {
    var C = chunk(t), need = CH.costParts('pro', C.parts), hasPass = !!CH.pass.code, n = (N && N.aiN) || 0;
    return '<div class="pay-opt rec" style="grid-column:1/-1"><h4>글 전체 AI 휴머나이징 <small class="muted" style="font-size:13px;font-weight:600">추천</small></h4>' +
      '<p class="cost"><b>' + CH.tk(need) + '토큰</b> · 이 글 ' + CH.n(t.length) + '자 전체</p>' +
      '<ul><li>' + (n ? 'AI 패턴 문장 ' + n + '개를 포함해 ' : '') + '글 전체의 AI 말버릇과 번역투를 사람 말투로 다듬기</li><li>짧게 끊긴 문장은 잇고, 뜻 · 숫자 · 이름 · 인용은 그대로</li><li>다듬은 글을 같은 판정 기준으로 다시 재서 전후 AI 작성률을 보여 드림</li></ul>' +
      '<button class="btn btn-p btn-block" type="button" data-act="hum">' + (hasPass ? '글 전체 휴머나이징 시작' : '토큰 충전하고 글 전체 휴머나이징') + '</button></div>';
  }
  function planFold(rows) {   // 목표별 다듬기(문장 일부만): 접어 둔 두 번째 선택
    if (!rows.length) return '';
    return '<details class="plan-fold" style="margin:14px 0 0"><summary style="cursor:pointer;font-weight:700;padding:6px 0">필요한 만큼만 다듬기(목표 AI 작성률별, 문장 일부만)</summary>' +
      '<p class="fine" style="margin:6px 0 10px">AI 점수가 높은 문장부터 목표에 필요한 만큼만 바꿉니다. 고르지 않은 문장은 그대로 남아, 가장 낮은 결과는 글 전체 휴머나이징에서 나옵니다.</p>' + planTable(rows) + planNote() + '</details>';
  }
  function payHtml(N, t) {
    var C = chunk(t), det = CH.costParts('unit', C.parts), hasPass = !!CH.pass.code;
    var risky = N.band.key === 'unfit' || N.band.key === 'risk';
    var rows = planRows(N, t);
    var head = risky ? 'AI 패턴 문장 ' + N.aiN + '개 · 이대로 내면 AI 글로 걸러질 수 있습니다' : N.aiN > 0 ? 'AI 패턴 문장 ' + N.aiN + '개 · 지금 고치면 깨끗해집니다' : '제출 전에 한 번 더 확인하세요';
    var sub = risky ? '글 전체를 사람 말투로 다듬고, 다듬은 글을 같은 판정 기준으로 다시 재서 전후 AI 작성률을 보여 드립니다. 뜻 · 숫자 · 인용은 그대로.' : '다른 검사기에서는 더 높게 나올 수 있습니다. 지금 다듬어 두면 어디서든 여유가 생깁니다.';
    return '<section class="pay" aria-label="다음 단계">' +
      '<div class="pay-h"><span class="eyebrow">AI 휴머나이징</span><h3>' + head + '</h3>' +
      '<p>' + (risky ? '<b>AI 작성률에 필터링되는 문장을 인간화(휴머나이징)해 드립니다.</b> ' : '') + sub + ' 이 글 ' + CH.n(t.length) + '자 기준.</p></div>' + toneHtml(t) +
      '<div class="pay-opts">' + humCard(t, N) +
      '<div class="pay-opt"><h4>상세 검사 결과</h4><p class="cost"><b>' + CH.tk(det) + '토큰</b>' + (det > 0 ? '' : ' · 600자 이하는 토큰 없이') + '</p>' +
      '<ul><li>AI 패턴 문장 ' + N.aiN + '개 전부의 위치와 AI 점수</li><li>표현별 AI 패턴과 바꿀 말</li></ul>' +
      '<button class="btn btn-g btn-block" type="button" data-act="full">' + (hasPass ? '상세 검사 결과 열기' : '토큰 충전하고 상세 검사 결과 보기') + '</button></div>' +
      '<div class="pay-opt"><h4>어떻게 바뀌는지 먼저 보기</h4><p class="cost"><b>무료</b> · 첫 문단만</p>' +
      '<ul><li>첫 문단을 사람 말투로 바꾼 모습</li><li>무엇을 왜 바꿨는지는 유료 결과에서</li></ul>' +
      '<button class="btn btn-g btn-block" type="button" data-act="taste">첫 문단 무료로 보기</button></div></div>' +   // 13.34 대표 '20% 미만 10% 미만 이렇게 나누지말고': 목표별 표(planFold)는 보이지 않음
      '<div class="pay-foot"><span>토큰 코드가 있으신가요? <button class="btn btn-t btn-s" type="button" data-act="code">코드 넣기</button></span><span>논문 전체를 맡기려면 <a href="' + CH.url('expert') + '">전문가 휴머나이징</a></span></div></section>';
  }
  /* 결과확인서의 표시 영역: 영역(rg)별 글자 수, 큰 곳부터 */
  function ckRegions(ck) {
    var R = {}, order = [];
    ck.spans.forEach(function (sp) { if (!R[sp.rg]) { R[sp.rg] = { rg: sp.rg, lv: sp.lv, chars: 0, spans: [] }; order.push(R[sp.rg]); } R[sp.rg].chars += sp.t.length; R[sp.rg].spans.push(sp); });
    return order.sort(function (a, b) { return b.chars - a.chars; });
  }
  function ckSpansOf(ck, sel) {   // sel: 영역 번호 목록(없으면 전부)
    if (!sel || !sel.length) return ck.spans;
    var ok = {}; sel.forEach(function (r) { ok[r] = 1; });
    return ck.spans.filter(function (sp) { return ok[sp.rg]; });
  }
  function ckCost(ck, sel) { return CH.costParts('pro', spanParts(ckSpansOf(ck, sel)).map(function (p) { return p.text; })); }
  /* 목표별 계획: 결과확인서 AI작성률 × (남는 표시 글자 ÷ 표시 글자 전체). 큰 영역부터 다듬는 순서로 */
  function ckPlan(ck) {
    var S = ck.summary || {}, rate = S.rate, regs = ckRegions(ck), total = regs.reduce(function (a, r) { return a + r.chars; }, 0);
    if (rate == null || !regs.length || !total) return [];
    var rows = [], used = {};
    [].forEach(function (target) {   // 13.34(2026.11.23 21:36 대표 '20% 미만 10% 미만 이렇게 나누지말고 걸린 부분 AI 작성률 낮추기 이거 하나만'): 예전 [30, 20, 10]
      if (rate < target) return;
      var fixed = 0, pick = [];
      for (var i = 0; i < regs.length; i++) {
        pick.push(regs[i].rg); fixed += regs[i].chars;
        if (rate * (1 - fixed / total) < target) break;
      }
      var est = Math.round(rate * (1 - fixed / total));
      if (est >= target || used[pick.length]) return;
      used[pick.length] = 1;
      rows.push({ target: target, sel: pick, chars: fixed, est: est, n: pick.length });
    });
    if (!used[regs.length]) rows.push({ target: 0, sel: regs.map(function (r) { return r.rg; }), chars: total, est: 0, n: regs.length });
    var H = +CFG.manualHour || 1.5;   // 직접 고쳐 다시 검사하는 데 1,000자당 걸리는 시간(시간)
    rows.forEach(function (r) {
      r.tok = ckCost(ck, r.sel); r.min = Math.max(1, Math.ceil(r.chars / 1200)); r.hour = hourStr(r.chars / 1000 * H);
    });
    return rows;
  }
  function ckHtml(ck, sel) {
    var S = ck.summary || {}, regions = {}, rows = [];
    var segs = [], pos = 0, text = ck.text, labeled = {};
    ck.spans.forEach(function (sp) { if (sp.s > pos) segs.push({ t: text.slice(pos, sp.s) }); segs.push({ t: text.slice(sp.s, sp.e), sp: sp }); pos = sp.e; });
    if (pos < text.length) segs.push({ t: text.slice(pos) });
    var html = segs.map(function (g) {
      var h = esc(g.t).replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>');
      if (!g.sp) return h;
      var lab = !labeled[g.sp.rg] ? '<span class="lab ' + g.sp.lv + '">AI 패턴</span>' : '';
      labeled[g.sp.rg] = 1;
      return lab + '<span class="s s-' + g.sp.lv + '">' + h + '</span>';
    }).join('');
    var chars = ck.spans.reduce(function (a, s) { return a + s.t.length; }, 0), nreg = regCount(ck.spans);
    var cost = ckCost(ck), band = bandOfRate(S.rate, nreg), k = band.key, hasPass = !!CH.pass.code;
    var plan = ckPlan(ck);
    var planHtml = plan.length ? '<div class="rep-sec plan-sec"><h4>걸린 부분만 바로 다듬습니다 <span class="cnt">표시 영역 모두</span></h4>' +
      planTable(plan, { head: '범위', act: 'ckplan', val: function (r) { return r.sel.join(','); }, amount: function (r) { return r.n + '곳 · ' + CH.n(r.chars) + '자'; }, allLabel: '표시 영역 모두', allBtn: '걸린 부분 AI 작성률 낮추기' }) +
      '<p class="fine">예상 수치는 다듬은 영역이 다시 잡히지 않을 때의 산술값이며 카피킬러 재검사를 보장하지 않습니다. 직접 고치는 시간은 1,000자당 ' + hourStr(+CFG.manualHour || 1.5) + '으로 잡은 추정입니다.</p></div>' : '';
    var allCard = plan.length ? '' : '<div class="pay-opt rec"><h4>표시 영역 모두 휴머나이징</h4><p class="cost"><b>' + CH.tk(cost) + '토큰</b></p>' +
      '<ul><li>표시된 ' + nreg + '곳 ' + CH.n(chars) + '자를 사람 말투로</li><li>숫자 · 이름 · 인용은 그대로</li></ul>' +
      '<button class="btn btn-p btn-block" type="button" data-act="ckhum">' + (hasPass ? '걸린 부분 AI 작성률 낮추기' : '토큰 충전하고 AI 작성률 낮추기') + ico('arrow') + '</button></div>';
    return '<article class="rep" aria-label="AI생성검사 결과확인서 불러오기">' +
      '<header class="rep-h"><div><small>불러온 카피킬러 결과확인서 · AI생성검사</small><h3>카피킬러 AI작성률 ' + (S.rate != null ? S.rate + '%' : '-') + '</h3></div><dl class="rep-meta"><dt>문서</dt><dd>' + esc(S.docName || '-') + '</dd><dt>검사일자</dt><dd>' + esc(S.date || '-') + '</dd><dt>표시 영역</dt><dd>' + nreg + '곳 · ' + CH.n(chars) + '자</dd></dl></header>' +
      '<div class="rep-v is-' + k + '"><div class="verdict"><span class="pill is-' + k + '">' + ico(BICO[k]) + esc(band.ko) + '</span><h4>' + esc(band.label) + '</h4><ul class="why">' + band.why.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') +
      '<li>표시된 ' + nreg + '곳 · ' + CH.n(chars) + '자가 이 수치를 만듭니다. 이대로 제출하면 AI 글로 걸러질 수 있습니다.</li></ul></div>' +
      '<div><div class="gauge-n"><b data-n="' + (S.rate != null ? S.rate : 0) + '" data-suf="%">' + (S.rate != null ? S.rate : 0) + '%</b><span>결과확인서 AI작성률</span></div>' + gauge(S.rate || 0) + '</div></div>' +
      '<div class="rep-sec stats-sec"><h4>결과확인서에 적힌 분석 정보 <span class="cnt">카피킬러 표기 그대로</span></h4><dl class="rep-stats is-' + k + '">' + stat('AI작성률', S.rate != null ? S.rate + '%' : '-', 'rate') + stat('전체 영역', S.total != null ? S.total : '-') + stat('AI 의심 영역', S.suspect != null ? S.suspect : '-', S.suspect ? 'warn' : '') + stat('높음', S.hi != null ? S.hi : '-') + stat('중간', S.mid != null ? S.mid : '-') + stat('낮음', S.low != null ? S.low : '-') + '</dl></div>' +
      planHtml +
      '<div class="rep-sec"><h4>결과확인서에 표시된 영역 <span class="cnt">' + nreg + '곳 · ' + CH.n(chars) + '자</span></h4>' +
      '<div class="legend"><span class="l-hi"><i></i>결과확인서에 AI 패턴으로 표시된 영역 · 진할수록 결과확인서의 등급이 높음</span></div>' +
      '<div class="doc" tabindex="0"><p>' + html + '</p></div>' +
      '<p class="fine">학번 · 이름 · 이메일은 읽지 않고, 본문과 표시 위치만 이 브라우저 안에서 꺼냈습니다.</p></div></article>' +
      '<section class="pay" aria-label="표시된 문장 다듬기"><div class="pay-h"><span class="eyebrow">먼저 보고 싶다면</span><h3>표시된 ' + CH.n(chars) + '자만 다듬어 토큰을 아낍니다</h3>' +
      '<p>원문과 나란히 보여 드려 한글 파일에 바로 옮길 수 있습니다.</p></div>' +
      '<div class="pay-opts">' + allCard + '<div class="pay-opt"><h4>어떻게 바뀌는지 먼저 보기</h4><p class="cost"><b>무료</b> · 첫 곳만</p><ul><li>표시된 첫 영역을 사람 말투로 바꾼 모습</li></ul><button class="btn btn-g btn-block" type="button" data-act="cktaste">첫 곳 무료로 보기</button></div>' +
      '<div class="pay-opt"><h4>카피휴먼 엔진으로 다시 검사</h4><p class="cost">문장마다 AI 점수</p><ul><li>결과확인서 본문으로 바로 검사</li></ul><button class="btn btn-g btn-block" type="button" data-act="ckcheck">이 본문으로 검사하기</button></div></div>' +
      '<div class="pay-foot"><span>토큰 코드가 있으신가요? <button class="btn btn-t btn-s" type="button" data-act="code">코드 넣기</button></span><span>논문 전체를 맡기려면 <a href="' + CH.url('expert') + '">전문가 휴머나이징</a></span></div></section>';
  }
  function regCount(spans) { var o = {}; spans.forEach(function (s) { o[s.rg] = 1; }); return Object.keys(o).length; }
  function spanParts(spans) {   // 표시 구간을 CHUNK자 이하 묶음으로(묶음 안은 빈 줄로 구분)
    var parts = [], cur = null;
    spans.forEach(function (sp, i) {
      var t = sp.t.replace(/\s*\n+\s*/g, ' ').trim();
      if (!cur || (cur.text.length + t.length + 2) > CHUNK) { cur = { text: '', idx: [] }; parts.push(cur); }
      cur.text += (cur.text ? '\n\n' : '') + t; cur.idx.push(i);
    });
    return parts;
  }
  /* 검사 중 화면: 넣은 글 위로 훑는 선이 지나가고, 엔진이 하는 일을 차례로 표시(단계는 시간에 맞춰 넘어가며 마지막 단계에서 결과를 기다림) */
  var STEPS = {
    check: ['문장 나누기', 'AI 패턴 DB 89억 개와 문장마다 대조하기', '공개한 판정 기준으로 안전 · 고위험 · 부적합 판정'],
    hum: ['AI 문체로 읽히는 표현 찾기', '같은 뜻의 사람 말투로 바꾸기', '숫자 · 이름 · 인용 · 말투가 그대로인지 확인'],
    load: ['문장별 분석 결과 확인 완료', 'AI 패턴 검출 데이터 확인 완료', '문장별 AI 작성률 및 판정 결과 불러오는 중']   // 2026.12.02 18:32 대표 표: 상세 결과는 이미 준비된 검사 결과를 불러오는 모습으로
  };
  var LOAD_T = '상세 결과서 불러오는 중', LOAD_NOTE = '기존 검사 결과를 기반으로 문장별 상세 분석 정보를 제공합니다.';
  var HUM_T = 'AI 작성률을 낮추는 중입니다', TECH_NOTE = '원문의 의미를 최대한 보존하면서 AI 작성 패턴을 선별적으로 제거하는 독자적인 휴머나이징 기술을 적용합니다.';   // 2026.11.24 20:11 대표 문구
  function progHtml(label, i, n, note, kind, src) {
    var pct = n ? Math.round(i / n * 100) : 0, steps = STEPS[kind || 'check'], el = Date.now() - (progHtml.t0 || Date.now());
    var at = kind === 'load' ? 2 : el > 3600 ? 2 : el > 1300 ? 1 : 0;   // 불러오기는 앞 두 줄이 처음부터 완료
    var snippet = String(src || '').slice(0, 420);
    return '<div class="scan" role="status" data-prog="' + (kind || 'check') + '">' +
      '<div class="scan-h"><span class="spin" aria-hidden="true"></span><b>' + esc(label) + '</b>' + (n > 1 ? '<span class="scan-n">' + i + ' / ' + n + '</span>' : '') + '</div>' +
      (snippet ? '<div class="scan-doc" aria-hidden="true"><p>' + esc(snippet) + '</p><i class="scan-line"></i></div>' : '') +
      '<ol class="scan-steps">' + steps.map(function (t, k) { return '<li class="' + (k < at ? 'done' : k === at ? 'on' : '') + '">' + esc(t) + '</li>'; }).join('') + '</ol>' +
      '<div class="bar" aria-hidden="true"><i style="width:' + Math.max(8, n > 1 ? pct : Math.min(92, 18 + at * 30)) + '%"></i></div>' +
      (note === TECH_NOTE ? '<p class="scan-tech"><svg class="tech-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9z"/><path d="M19 15l.8 1.9 1.9.8-1.9.8L19 20.4l-.8-1.9-1.9-.8 1.9-.8z"/></svg><span class="tech-tx">' + esc(note) + '</span></p>' :
      '<p>' + esc(note || '같은 글은 언제나 같은 결과가 나옵니다. 글은 처리한 뒤 저장하지 않습니다.') + '</p>') + '</div>';   // 2026.11.24 대표 '약간 글씨 약간 효과 … 전문성있는걸로': 기술 문구는 빛이 지나가는 글씨
  }
  var progTimer = 0;
  function progTick(box) {   // 단계 표시만 시간에 맞춰 넘김
    clearInterval(progTimer);
    progTimer = setInterval(function () {
      var sc = box.querySelector('.scan');
      if (!sc) { clearInterval(progTimer); return; }
      var el = Date.now() - (progHtml.t0 || Date.now()), at = sc.getAttribute('data-prog') === 'load' ? 2 : el > 3600 ? 2 : el > 1300 ? 1 : 0;
      Array.prototype.forEach.call(sc.querySelectorAll('.scan-steps li'), function (li, k) { li.className = k < at ? 'done' : k === at ? 'on' : ''; });
      var bar = sc.querySelector('.bar i'), sn = sc.querySelector('.scan-n');
      if (bar && !sn) bar.style.width = Math.min(92, 18 + at * 30 + Math.min(10, el / 2000)) + '%';
    }, 400);
  }
  /* 결과가 나타날 때: 판이 떠오르고, 숫자가 올라가고, 표시 문장이 형광펜처럼 칠해짐 */
  function revealOut(scope) {
    $$('.rep, .pay', scope).forEach(function (el) { el.classList.add('pop'); });
    if (CH.reduced) return;
    $$('.gauge-bar i', scope).forEach(function (i) {
      var w = i.style.width; i.style.width = '0%';
      requestAnimationFrame(function () { requestAnimationFrame(function () { i.style.width = w; }); });
    });
    $$('[data-n]', scope).forEach(function (b) {
      var to = +b.getAttribute('data-n'), suf = b.getAttribute('data-suf') || '', t0 = null;
      function f(ts) { if (t0 === null) t0 = ts; var p = Math.min(1, (ts - t0) / 1150), e = 1 - Math.pow(1 - p, 3); b.textContent = Math.round(to * e) + suf; if (p < 1) requestAnimationFrame(f); }
      b.textContent = '0' + suf; requestAnimationFrame(f);
    });
    $$('.doc', scope).forEach(function (d) { if (CH.sweep) CH.sweep(d, 500); });
  }
  function diffHtml(src, out) {   // 바뀐 문장을 초록으로
    var have = {};
    LITE.sentences(src.replace(/\n{2,}/g, '\n')).forEach(function (s) { have[s.t] = 1; });
    return out.split(/\n{2,}/).map(function (p) {
      return '<p>' + LITE.sentences(p).map(function (s) { return have[s.t] ? '<span class="s">' + esc(s.t) + '</span>' : '<span class="s s-new">' + esc(s.t) + '</span>'; }).join(' ') + '</p>';
    }).join('');
  }

  /* ---------- 도구 하나 ---------- */
  function init(box) {
    var ta = $('textarea', box), fileIn = $('input[type=file]', box), runB = $('[data-run]', box), cnt = $('[data-count]', box), chip = $('[data-file]', box), msg = $('[data-msg]', box), drop = $('.drop', box), over = $('.drop-over', box);
    var steps = $$('.tool-steps li', box), outSec = document.getElementById(box.getAttribute('data-out') || 'out'), out = outSec ? $('[data-out-in]', outSec) : null;
    var S = { src: null, ck: null, res: null, busy: false, kind: box.getAttribute('data-kind') || 'thesis', docName: '', lastT: '' };
    if (!ta || !out) return;
    CH.docText = function () { return S.lastT || ta.value || ''; };   // 2026.12.04 영어 1.0: 지금 다루는 글 전체(CH.call 이 en:1 을 보낼지 봄)
    TI() && fileIn && fileIn.setAttribute('accept', TI().ACCEPT + ',.pdf');

    function setStep(n) { steps.forEach(function (li, i) { li.classList.toggle('on', i === n - 1); li.classList.toggle('done', i < n - 1); }); }
    function say(t, info) { if (!msg) return; msg.hidden = !t; msg.className = 'tool-msg' + (info ? ' info' : ''); msg.textContent = t || ''; }
    function count() { var n = ta.value.length; if (cnt) cnt.innerHTML = '<b>' + CH.n(n) + '</b> / ' + CH.n(PAID_MAX) + '자'; }
    function busy(on) { if (on && !S.busy) histStart(); S.busy = on; runB.disabled = on; $$('[data-act]', out).forEach(function (b) { b.disabled = on; }); rbarSoon(); }
    function show(html) {
      var prog = /class="scan"/.test(html.slice(0, 80));
      if (prog && !out.querySelector('.scan')) progHtml.t0 = Date.now();
      outSec.hidden = false; out.innerHTML = html;
      if (prog) progTick(out); else { clearInterval(progTimer); revealOut(out); histDone(); }
      rbarSoon();
    }
    /* 2026.12.04 대표 결정 A8: 휴대폰에서 결과를 보는 동안 결과 안 'AI 작성률 낮추기' 단추가 화면에 없으면 아래 고정 줄(형제 사이트와 같은 방식).
       고정 줄 단추를 누르면 결과 안 단추를 누른 것과 같음(토큰 · 충전 흐름 그대로). 넓은 화면에서는 보이지 않음(site.css) */
    var RB = null, rbRaf = 0;
    function rbarSoon() { if (!rbRaf) rbRaf = window.requestAnimationFrame ? window.requestAnimationFrame(rbarPaint) : setTimeout(rbarPaint, 16); }
    function rbarPaint() {
      rbRaf = 0;
      var go = out.querySelector('.rep-cta [data-act="hum"]'), rep = go && go.closest('.rep, [data-rep]') || out.querySelector('.rep'), dock = document.querySelector('.dock');
      if (!go || !rep || outSec.hidden) { if (RB) RB.classList.remove('on'); if (dock) dock.classList.remove('rb-off'); return; }
      if (!RB) {
        RB = document.createElement('div'); RB.className = 'ch-rbar'; RB.setAttribute('role', 'region'); RB.setAttribute('aria-label', 'AI 작성률 낮추기');
        document.body.appendChild(RB);
        RB.addEventListener('click', function (e) { if (!e.target.closest('button')) return; var g = out.querySelector('.rep-cta [data-act="hum"]'); if (g && !g.disabled) g.click(); });
      }
      var N = S.res, k = (N && N.band && N.band.key) || 'short', lb = (go.textContent || '').replace(/\s+/g, ' ').trim();
      var h = '<div class="v is-' + k + '"><b>' + (N && N.rate != null ? N.rate + '%' : '-') + '</b><small>AI 작성률' + (N && N.band ? ' · ' + esc(N.band.ko) : '') + '</small></div>' +
        '<button class="btn btn-p" type="button"' + (go.disabled || S.busy ? ' disabled' : '') + '>' + esc(lb) + '</button>';
      if (RB.__h !== h) { RB.innerHTML = h; RB.__h = h; }
      var vh = window.innerHeight, r = rep.getBoundingClientRect(), c = go.getBoundingClientRect();
      var on = !S.busy && r.top < vh * 0.5 && r.bottom > vh * 0.4 && !(c.top < vh && c.bottom > 0);
      RB.classList.toggle('on', on);
      if (dock) dock.classList.toggle('rb-off', on);   // 결과 줄이 보이는 동안 사이트 아래 줄(검사하기)은 숨김
    }
    window.addEventListener('scroll', rbarSoon, { passive: true });
    window.addEventListener('resize', rbarSoon);
    /* 13.32(2026.11.23 대표 '뒤로가기 누르면 메인화면이나 전화면으로'): 검사 · 다듬기를 시작할 때마다 방문 기록을 하나 남겨,
       뒤로가기를 누르면 사이트를 나가지 않고 이전 화면으로. 기록마다 그때 화면(결과 칸 · 단계)을 기억해 되살림. 처리하는 중에는 그 화면에 머묾 */
    var HV = { on: !!(window.history && history.pushState) && !window.__chHV, cur: 0, n: 0, snaps: {}, hash: location.hash };
    if (HV.on) window.__chHV = 1;
    function stepNo() { for (var i = 0; i < steps.length; i++) if (steps[i].classList.contains('on')) return i + 1; return 1; }
    function snap() { return { html: out.innerHTML, hidden: outSec.hidden, step: stepNo() }; }
    function histStart() {
      if (!HV.on) return;
      HV.snaps[HV.cur] = snap();
      var id = ++HV.n; try { history.pushState({ ch: id }, '', location.href); HV.cur = id; HV.hash = location.hash; } catch (e) { /* 그대로 */ }
    }
    function histDone() { if (HV.on && HV.cur) HV.snaps[HV.cur] = snap(); }
    if (HV.on) window.addEventListener('popstate', function (e) {
      if (!e.state && location.hash !== HV.hash) { HV.hash = location.hash; return; }   // 쪽 안 링크(#check 등)로 옮겨 간 것
      HV.hash = location.hash;
      var id = (e.state && e.state.ch) || 0;
      if (S.busy) { try { history.pushState(HV.cur ? { ch: HV.cur } : null, '', location.href); } catch (x) { /* 그대로 */ } say('처리하는 중이라 이 화면에 그대로 있습니다. 끝나면 결과가 보입니다.', true); return; }
      HV.snaps[HV.cur] = snap(); HV.cur = id;
      var sn = HV.snaps[id];
      clearInterval(progTimer);
      if (sn && sn.html) { outSec.hidden = sn.hidden; out.innerHTML = sn.html; setStep(sn.step); bindOut(); }
      else { out.innerHTML = ''; outSec.hidden = true; setStep(1); }
      try { var r = box.getBoundingClientRect(); if (r.top < 0 || r.top > window.innerHeight * .35) window.scrollTo({ top: Math.max(0, r.top + window.scrollY - 80), behavior: 'auto' }); } catch (x2) { /* 그대로 */ }
    });
    function toOut() { var y = outSec.getBoundingClientRect().top + window.scrollY - 80; window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); }
    function kind() { if (kindsF && kindsF.hidden) return ''; var r = $('input[name=kind]:checked', box); return r ? r.value : S.kind; }
    function setChip(html) { if (!chip) return; chip.hidden = !html; chip.innerHTML = html || ''; var x = $('button', chip); if (x) x.addEventListener('click', clearFile); }
    function clearFile() { S.src = null; S.file = null; S.ck = null; S.docName = ''; setChip(''); if (fileIn) fileIn.value = ''; }
    function saveDraft() { CH.ssset('ch_draft', { text: ta.value.slice(0, PAID_MAX), kind: kind(), at: Date.now(), doc: S.docName }); }
    /* 2026.12.05 대표 11:20('결제하면 자동으로 화면 전환 · 코드도 자동 · 개선도 자동'): 충전하러 갈 때 하던 일(글 · 올린 파일)을 이 브라우저에만 6시간 맡겨 둠
       (localStorage ch_job + IndexedDB 'job', 서버로 보내지 않음). 결제 완료 화면이 결제 창을 이 사이트 ?code= 로 열거나 메일 단추로 열면, 그 창이 맡겨 둔 글로
       하던 일(다듬기 · 상세 결과)을 바로 이어서 함. 맡겨 둔 일은 한 창에서 한 번만(잡으면 지움) */
    function jobSave(intent) {
      try {
        localStorage.setItem('ch_job', JSON.stringify({ id: 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Date.now(), intent: intent || '', text: ta.value.slice(0, PAID_MAX), kind: kind(), doc: S.docName || '' }));
        if (S.file) idb('readwrite', function (st) { return st.put({ name: S.file.name, type: S.file.type, blob: S.file }, 'job'); }); else idb('readwrite', function (st) { return st.delete('job'); });
      } catch (e) { /* 저장 칸이 모자라면 예전처럼(메일 단추 · 코드 넣기 뒤 단추) */ }
    }
    function jobTake(cur) {
      try {
        var j = JSON.parse(localStorage.getItem('ch_job') || 'null');
        if (!j || !j.text || Date.now() - (j.at || 0) > 6 * 3600 * 1000) return null;
        if (String(cur || '').replace(/\s+/g, '') && cur !== j.text) return null;   // 이 창에 다른 글이 있으면 그 글이 먼저(맡겨 둔 일은 그대로)
        localStorage.removeItem('ch_job');
        return j;
      } catch (e) { return null; }
    }
    function jobResume(j, pr) {
      ta.value = j.text; count(); S.docName = j.doc || ''; S.lastT = ''; S.res = null;
      say('결제한 토큰으로 하던 일을 이어서 합니다.', true);
      var fp = TI() ? idb('readonly', function (st) { return st.get('job'); }).then(function (v) {
        if (!v || !v.blob) return;
        var fl = new File([v.blob], v.name, { type: v.type || '' });
        return TI().read(fl).then(function (r) { S.src = r; S.ck = null; S.file = fl; S.docName = fl.name; });
      }).catch(function () { /* 원본 파일 없이(워드로 받기) */ }) : Promise.resolve();
      Promise.all([pr || Promise.resolve(), fp]).then(function () {
        idb('readwrite', function (st) { return st.delete('job'); });
        if (!CH.pass.code) return;
        S.skipAsk = true;
        if (j.intent === 'hum') humanize(); else if (j.intent === 'full') fullCheck(); else S.skipAsk = false;
      });
    }
    function tkInfo() {   // 결제 페이지 '이어서 낮출 문서' 칸에 보일 이름 · 글자 수 · 종류 · 검사한 AI 작성률(글은 보내지 않음. 공통 코드가 그 탭에만 두고 주소에서 바로 지움)
      try {
        var t = ta.value; if (!t.replace(/\s+/g, '')) return '';
        var nm = String(S.docName || ''), m = /\.([a-z0-9]{2,5})$/i.exec(nm);
        var o = { v: 1, b: '카피휴먼', n: nm.slice(0, 80), c: t.length, k: m ? m[1].toLowerCase() : '', f: nm ? 1 : 0, p: nm ? 0 : 1, r: S.res && typeof S.res.rate === 'number' ? S.res.rate : -1, u: location.origin + '/' };
        return '#tkdoc=' + btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      } catch (e) { return ''; }
    }

    ta.addEventListener('input', count);
    count();
    $$('input[name=kind]', box).forEach(function (r) { r.addEventListener('change', function () { S.kind = r.value; }); });
    /* 2026.12.02 대표('글 종류는 굳이 있어야 하나? 범용성 있게 쓰는 건데'): 글 종류 칩은 숨김(서버 판정에는 쓰이지 않음, 지우지 않음).
       붙여 넣은 글의 결과확인서 '문서' 칸은 '붙여 넣은 글' */
    var kindsF = $('fieldset.kinds', box);
    if (kindsF) kindsF.hidden = true;
    var smp = $('[data-sample]', box);
    if (smp) smp.addEventListener('click', function () { ta.value = (CFG.samples || {})[kind()] || (CFG.samples || {}).thesis || ''; clearFile(); count(); say(''); ta.focus(); });

    /* 이전에 넣어 둔 글(결제하고 돌아온 경우) */
    var dr = CH.ssget('ch_draft');
    if (dr && dr.text && !ta.value && Date.now() - dr.at < 6 * 3600 * 1000) { ta.value = dr.text; count(); S.docName = dr.doc || ''; say('넣어 두었던 글을 다시 불러왔습니다. 이어서 검사하거나 다듬을 수 있습니다.', true); }
    else setTimeout(function () { if (!ta.value && !S.busy && outSec && outSec.hidden) lastBanner(); }, 0);   // 2026.12.02 지난 결과 한 줄
    /* 주소로 받은 코드(?code=) */
    try {
      var q = new URLSearchParams(location.search), qc = q.get('code') || q.get('pass');
      if (qc) { CH.pass.set(qc); history.replaceState(null, '', location.pathname + location.hash); var pr0 = CH.pass.refresh(), jb = jobTake(ta.value); if (jb) jobResume(jb, pr0); }   // 2026.12.05 결제 창 · 메일 단추로 열린 창: 맡겨 둔 일 이어서
    } catch (e) { /* 그대로 */ }

    /* 파일 */
    function readFile(f) {
      if (!f) return;
      say(''); setChip('<div class="file-chip">' + ico('file') + '<b>' + esc(f.name) + '</b><span class="small muted">여는 중…</span></div>');
      var isPdf = /\.pdf$/i.test(f.name) || f.type === 'application/pdf';
      var p = isPdf && CKP ? CKP.fromFile(f, CH.root).catch(function () { return null; }) : Promise.resolve(null);
      p.then(function (ck) {
        if (ck && !ck.ok && ck.kind === 'plagiarism') {
          setChip('<div class="file-chip warn">' + ico('alert') + '<b>카피킬러 표절검사 결과확인서 · ' + esc(f.name) + '</b><span class="small">표절률' + (ck.rate != null ? ' ' + ck.rate + '%' : '') + ' · AI작성률 결과가 아님</span><button type="button" aria-label="파일 빼기">빼기</button></div>');
          say('표절검사 결과확인서입니다. 카피킬러 AI생성검사 결과확인서(AI작성률)를 상세보기로 발급해 올려 주세요.');
          if (fileIn) fileIn.value = '';
          return;
        }
        if (ck && !ck.ok && ck.kind === 'copykiller') {
          var s0 = ck.summary || {};
          setChip('<div class="file-chip warn">' + ico('alert') + '<b>카피킬러 결과확인서 · ' + esc(f.name) + '</b><span class="small">' + (s0.rate != null ? 'AI작성률 ' + s0.rate + '% · ' : '') + '표시 문장을 읽지 못함</span><button type="button" aria-label="파일 빼기">빼기</button></div>');
          say('표시된 문장을 읽지 못했습니다. 카피킬러에서 상세보기로 다시 내려받은 PDF를 올리거나, 글을 직접 붙여 넣어 주세요.');
          if (fileIn) fileIn.value = '';
          return;
        }
        if (ck && !ck.ok && ck.kind === 'other') {
          setChip(''); say('카피킬러 AI생성검사 결과확인서가 아닙니다. AI생성검사 상세 결과확인서 PDF를 올려 주세요.'); if (fileIn) fileIn.value = ''; return;
        }
        if (ck && ck.ok) {
          S.ck = ck; S.src = null; S.docName = (ck.summary && ck.summary.docName) || f.name;
          try { var keep = { kind: ck.kind, summary: ck.summary, text: ck.text, spans: ck.spans, regions: ck.regions, ok: true }; if (JSON.stringify(keep).length < 2000000) CH.ssset('ch_ck', keep); } catch (eK) { /* 저장 없이 */ }
          ta.value = ck.text; count();
          var s = ck.summary || {};
          setChip('<div class="file-chip">' + ico('file') + '<b>카피킬러 결과확인서 · ' + esc(S.docName) + '</b><span class="small muted">AI작성률 ' + (s.rate != null ? s.rate + '%' : '-') + ' · 표시 영역 ' + regCount(ck.spans) + '곳</span><button type="button" aria-label="파일 빼기">빼기</button></div>');
          histStart(); setStep(2); show(ckHtml(ck)); bindOut(); toOut();
          return;
        }
        if (!TI()) throw new Error('파일을 여는 도구를 불러오지 못했어요. 글을 붙여 넣어 주세요.');
        return TI().read(f).then(function (r) {
          S.src = r; S.ck = null; S.docName = f.name; S.file = f;
          ta.value = r.text.length > PAID_MAX ? r.text.slice(0, PAID_MAX) : r.text; count();
          setChip('<div class="file-chip">' + ico('file') + '<b>' + esc(f.name) + '</b><span class="small muted">' + esc(r.kindKo || '') + ' · ' + CH.n(r.chars) + '자</span><button type="button" aria-label="파일 빼기">빼기</button></div>');
          if (r.text.length > PAID_MAX) say('한 번에 ' + CH.n(PAID_MAX) + '자까지 검사합니다. 앞 ' + CH.n(PAID_MAX) + '자를 넣었습니다.', true);
          run();
        });
      }).catch(function (e) { setChip(''); say((e && e.message) || '파일을 열지 못했어요. 글을 붙여 넣어 주세요.'); if (window.console && e && e.stack) console.error(e.stack); });
    }
    if (fileIn) fileIn.addEventListener('change', function () { readFile(fileIn.files && fileIn.files[0]); });
    box.__read = readFile;   // 13.39 첫 화면 왼쪽 카드(data-hero-drop)가 고른 파일을 이 도구로 넘김
    $$('.drop-up', box).forEach(function (l) { l.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); l.click(); } }); });
    if (drop) {
      ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0) { e.preventDefault(); drop.classList.add('over'); if (over) over.hidden = false; } }); });
      ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function () { drop.classList.remove('over'); if (over) over.hidden = true; }); });
      drop.addEventListener('drop', function (e) { var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) { e.preventDefault(); readFile(f); } });
    }

    /* ② 검사(결제 없이 보는 범위) */
    function run(opt) {
      opt = opt || {};
      if (S.busy) return;
      var t = S.src || S.ck ? canon(ta.value) : pasted(ta.value);
      if (!noSp(t)) {   // 2026.11.13 넣은 글이 없으면 파일 먼저(파일은 올리면 바로 검사). 터치 화면은 글 칸에 커서를 두지 않음(자판이 안내를 가림)
        say('검사할 파일을 먼저 넣어 주세요. 파일을 올리면 바로 검사하고, 글을 붙여 넣어도 됩니다.');
        if (!(window.matchMedia && matchMedia('(hover: none), (pointer: coarse)').matches)) ta.focus();
        return;
      }
      if (noSp(t) < 60) { say('60자 이상 넣어 주세요. 문장이 몇 개는 있어야 판정할 수 있습니다.'); ta.focus(); return; }
      if (t.length > PAID_MAX) t = t.slice(0, PAID_MAX);
      say(''); saveDraft(); hideLast(); S.lastT = t; S.prevAfter = null; S.humRound = 0; busy(true); setStep(2);
      show(progHtml('AI 작성률 검사 중', 0, 1, '', 'check', t)); if (!opt.stay) toOut();
      var ctx = { kind: kind(), docName: S.docName, text: t };
      freeCheck(t).then(function (N) {
        S.res = N; toneInit(t, N.autoTone);
        show((S.ck && opt.keepCk ? ckHtml(S.ck) : '') + reportHtml(N, ctx) + payHtml(N, t)); bindOut();
        keepLast('rep', { N: N, h: LITE.hash(t) });   // 2026.12.02 창을 닫아도 지난 결과
        if (S.planAfter != null) { var pa = S.planAfter; S.planAfter = null; S.skipAsk = true; setTimeout(function () { planRun(pa); }, 300); }
        if (window.gtag) try { window.gtag('event', 'ai_check', { rate: N.rate, band: N.band.key, engine: N.engine }); } catch (e) { /* 무시 */ }
      }).catch(function (e) {
        if (e && e.code === 'FREE_DAY') { show(freeDayHtml(t)); bindOut(); return; }   // 2026.12.03 무료 횟수를 다 써도 토큰으로 바로 상세 결과서
        show('<div class="tool-msg">' + esc((e && e.message) || '검사하지 못했어요. 잠시 뒤 다시 시도해 주세요.') + '</div>');
      })
        .then(function () { busy(false); });
    }
    /* 같은 글은 같은 결과: 서버 결과를 글 해시로 이 브라우저에 남겨 두고, 서버가 늦거나 끊겼을 때 간이 엔진보다 먼저 씀 */
    function keep(key, r) {
      try {
        if (!r || r.ok === false) return;
        var idx = JSON.parse(CH.sget('ch_r1_idx') || '[]').filter(function (k) { return k !== key; });
        idx.push(key);
        while (idx.length > 8) CH.sset(idx.shift(), '');
        CH.sset(key, JSON.stringify(r)); CH.sset('ch_r1_idx', JSON.stringify(idx));
      } catch (e) { /* 저장 없이 */ }
    }
    function kept(key) { try { var j = JSON.parse(CH.sget(key) || 'null'); return j && j.ok !== false ? j : null; } catch (e) { return null; } }
    function freeCheck(t) {
      var C = chunk(t), first = C.parts[0], key = 'ch_r1_' + LITE.hash(first);
      var ext = { total: t.length, cut: C.parts.length > 1, checked: first.length };
      var lite = function () { var R = LITE.detect(t, { kind: kind() }); return normalize(LITE.freeView(R), { total: t.length }); };
      var fallback = function () { var k = kept(key); return k ? normalize(k, ext) : lite(); };
      var call = function () { return CH.call('am.style', { text: first, mode: 'check', tone: 'auto', pass: '' }, 90000); };
      if (CH.server.state === 'off') return Promise.resolve(fallback());
      return call().catch(function (e) { if (e && e.code === 'SLOW') return call(); throw e; }).then(function (r) {
        keep(key, r);
        return normalize(r, ext);
      }).catch(function (e) { if (e && (e.code === 'OFF' || e.code === 'SLOW')) return fallback(); throw e; });
    }
    /* 2026.12.03 오늘 무료 검사를 다 썼을 때: 토큰 코드가 있으면 토큰으로 바로 상세 결과서, 없으면 충전하고 상세 결과서(같은 fullCheck · gate) */
    function freeDayHtml(t) {
      var C = chunk(t), need = CH.costParts('unit', C.parts), has = !!CH.pass.code;
      var m = has ? '무료 검사는 내일 다시 할 수 있어요. 지금은 가지고 계신 토큰으로 상세 결과서(모든 AI 검출 문장 위치와 결과확인서 PDF)를 바로 받을 수 있어요.'
        : '무료 검사는 내일 다시 할 수 있어요. 토큰을 충전하면 지금 바로 상세 결과서(모든 AI 검출 문장 위치와 결과확인서 PDF)와 휴머나이징으로 이어집니다.';
      return '<div class="tool-msg info"><b>오늘 무료 검사를 다 썼어요.</b> ' + esc(m) + '</div>' +
        '<div class="acts" style="margin-top:12px"><button class="btn btn-p btn-s" type="button" data-act="full">' + (has ? '상세 결과서 받기' + (need > 0 ? ' · ' + CH.tk(need) + '토큰' : '') : '토큰 충전하고 상세 결과서 받기') + '</button>' +
        (has ? '' : '<button class="btn btn-t btn-s" type="button" data-act="code">토큰 코드 넣기</button>') + '</div>';
    }
    /* 전체 결과(토큰) */
    function fullCheck() {
      var t = S.lastT || canon(ta.value); if (!t) return;
      var C = chunk(t), need = CH.costParts('unit', C.parts);
      gate(need, '상세 결과서', function () {   // 2026.12.02 18:32 충전 창 이름도 '상세 검사 결과'
        busy(true); show(progHtml(LOAD_T, 0, C.parts.length, LOAD_NOTE, 'load', t)); toOut();
        var doneF = 0;   // 2026.11.22 동시에 보내도 진행 표시는 끝난 조각 수
        par(C.parts, function (part, i) {
          return CH.call('am.style', { text: part, mode: 'check', tone: 'auto', pass: CH.pass.code, ci: i }, 120000).then(function (r) { show(progHtml(LOAD_T, ++doneF, C.parts.length, LOAD_NOTE, 'load', t)); return r; });
        }).then(function (rs) {
          var N = merge(rs, true, t); N.total = t.length; N.locked = false;
          S.res = N; toneInit(t, N.autoTone); CH.pass.refresh().then(CH.paintChip);
          show(reportHtml(N, { kind: kind(), docName: S.docName, text: t }) + afterFullHtml(N, t)); bindOut();
          keepLast('rep', { N: N, h: LITE.hash(t) });
          autoPdf();   // 2026.12.02 18:32 대표 '다운로드 받을 수 있도록 · 자동으로'
        }).catch(fail).then(function () { busy(false); });
      }, 'full');
    }
    function afterFullHtml(N, t) {
      var rows = planRows(N, t);
      return '<section class="pay"><div class="pay-h"><span class="eyebrow">AI 휴머나이징</span><h3>' + (N.aiN ? 'AI 패턴 문장 ' + N.aiN + '개 · 이대로 내면 AI 글로 걸러질 수 있습니다' : 'AI 패턴 문장이 없습니다') + '</h3><p>글 전체를 사람 말투로 다듬고 같은 기준으로 다시 검사합니다. 전체 결과는 열려 있어 다듬는 비용만 빠집니다.</p></div>' + toneHtml(t) +
        '<div class="pay-opts">' + humCard(t, N) + '</div>' +   // 13.34 목표별 표 빼기
        '<div class="acts"><button class="btn btn-g" type="button" data-act="taste">첫 문단 무료로 먼저 보기</button></div></section>';
    }
    /* 목표별 다듬기: (전체 결과가 없으면 먼저 열고) AI 점수 높은 문장부터 필요한 만큼 골라 사람 말투로 바꾼 뒤, 바꾼 문장을 같은 기준으로 다시 검사 */
    function planRun(target) {
      var t = S.lastT || canon(ta.value); if (!t || !S.res) return;
      var rows = planRows(S.res, t), row = null;
      rows.forEach(function (r) { if (r.target === target) row = r; });
      if (!row) { row = rows[rows.length - 1]; if (!row) return; target = row.target; }
      S.plan = { target: target }; CH.ssset('ch_plan', S.plan);
      var name = target ? 'AI 작성률 ' + target + '% 미만으로 다듬기' : 'AI 패턴 문장 모두 다듬기';
      var C = chunk(t);
      gate(row.tok, name, function () {
        busy(true); show(progHtml(name, 0, 1, '', 'check', t)); toOut();
        var doneS = 0, p = S.res.full ? Promise.resolve(S.res) : par(C.parts, function (part, i) {
          return CH.call('am.style', { text: part, mode: 'check', tone: 'auto', pass: CH.pass.code, ci: i }, 120000).then(function (r) { show(progHtml('문장마다 AI 점수를 매기는 중', ++doneS, C.parts.length, '', 'check', t)); return r; });
        }).then(function (rs) { var N = merge(rs, true, t); N.total = t.length; N.locked = false; S.res = N; toneInit(t, N.autoTone); return N; });
        p.then(function (N) {
          var total = N.chars || noSp(t), cur = total * (N.rate || 0) / 100, PK = planPick(N, t, target), sel = PK.sel;   // 2.1 목표표와 같은 셈으로 고름
          var flaggedN = N.sentences.filter(function (x) { return x.ai; }).length;
          if (!sel.length) throw { message: '다듬을 AI 패턴 문장이 없습니다.' };
          sel.sort(function (a, b) { return a._i - b._i; });
          /* 2026.11.09 HUM 1.9: 같은 문단에서 바로 이어진 고른 문장은 한 덩어리로 보냄. 엔진이 두 문장을 '~는데 · ~고 · ~지만'으로 이을 수 있어야
             습니다체(자소서 · 에세이)도 내려감(문장 하나씩 보내면 잇지 못해 엔진 기준 100% 그대로). 덩어리 첫 문장 자리에 결과 전체, 나머지 자리는 비움 */
          var groups = [], gc = null;
          sel.forEach(function (x) { var tt = x.t.replace(/\s*\n+\s*/g, ' ').trim(), pi = x.para || 0; if (gc && gc.para === pi && gc.last === x._i - 1 && (gc.text.length + tt.length + 1) <= 900) { gc.text += ' ' + tt; gc.idx.push(x._i); gc.last = x._i; } else { gc = { para: pi, text: tt, idx: [x._i], last: x._i }; groups.push(gc); } });
          var parts = [], cur = null;
          groups.forEach(function (gg) { if (!cur || (cur.text.length + gg.text.length + 2) > CHUNK) { cur = { text: '', gs: [] }; parts.push(cur); } cur.text += (cur.text ? '\n\n' : '') + gg.text; cur.gs.push(gg); });
          var newT = {}, GS = {}, ac = 0, aa = 0, changed = 0, tp = toneReq(t, true), tn = { conv: 0, miss: 0, note: '' };   // 2.0 정한 말투를 모든 묶음에 똑같이
          show(progHtml(HUM_T, 0, parts.length, TECH_NOTE, 'hum', sel.map(function (x) { return x.t; }).join(' ')));
          var doneP = 0, notes = [];
          return par(parts, function (pt, k) {
            return CH.call('am.humanize', { text: pt.text, tone: tp, variant: 0, pass: CH.pass.code, ci: k }, 150000).then(function (r) {
              var outs = String(r.text || '').split(/\n{2,}/);
              if (r.aiAfter) { ac += r.aiAfter.chars || 0; aa += r.aiAfter.aiChars || 0; }
              changed += (r.stats && r.stats.changed) || (r.applied || []).length || 0;
              if (tp === 'plain') { if (r.tone === 'plain') tn.conv++; else tn.miss++; if (r.toneNote) notes[k] = r.toneNote; }
              if (outs.length === pt.gs.length) { pt.gs.forEach(function (gg, j) { gg.out = outs[j].trim(); }); return; }
              return seq(pt.gs, function (gg) { return CH.call('am.humanize', { text: gg.text, tone: tp, variant: 0, pass: CH.pass.code, ci: 1 }, 120000).then(function (r2) { gg.out = (r2.text || gg.text).trim(); if (r2.aiAfter) { ac += r2.aiAfter.chars || 0; aa += r2.aiAfter.aiChars || 0; } }); });
            }).then(function () { show(progHtml(HUM_T, ++doneP, parts.length, TECH_NOTE, 'hum', sel.map(function (x) { return x.t; }).join(' '))); });
          }).then(function () {
            notes.forEach(function (nt) { if (nt && !tn.note) tn.note = nt; });   // 2026.11.22 순서대로 첫 안내(하나씩 보낼 때와 같게)
            groups.forEach(function (gg) { if (gg.out == null || !gg.out) return; newT[gg.idx[0]] = gg.out; gg.idx.slice(1).forEach(function (ix) { newT[ix] = ''; GS[ix] = 1; }); });
            /* 고르지 않은 문장: 대표 수정 규칙 · 쉼표 · 가운뎃점 정리만(am.punc, 토큰 없음). 실패하면 원문 그대로 */
            return puncRest(N, newT, tp);
          }).then(function (RT) {
            /* 글 다시 짜기: 엔진이 나눈 문장 순서대로, 문단은 빈 줄로(덩어리로 다듬은 문장은 첫 자리에 한 번만) */
            var paras = [], pairs = [];
            N.sentences.forEach(function (x, i) { if (RT.skip[i] || GS[i]) return; var pi = x.para || 0; paras[pi] = paras[pi] || []; paras[pi].push(newT[i] != null ? newT[i] : (RT.t[i] != null ? RT.t[i] : x.t)); });
            var text = paras.filter(Boolean).map(function (pp) { return pp.join(' '); }).join('\n\n');
            groups.forEach(function (gg) { if (newT[gg.idx[0]] == null) return; var top = gg.idx.map(function (ix) { return N.sentences[ix]; }).sort(function (a, b) { return ((b.g || 0) - (a.g || 0)) || ((b.p || 0) - (a.p || 0)); })[0]; pairs.push({ lv: top.g === 3 ? 'hi' : top.g === 2 ? 'mid' : 'low', p: top.p, a: gg.idx.map(function (ix) { return N.sentences[ix].t; }).join(' '), b: newT[gg.idx[0]] }); });
            var selChars = sel.reduce(function (a2, x) { return a2 + noSp(x.t); }, 0), selAi = sel.reduce(function (a2, x) { return a2 + shareOf(x) * noSp(x.t); }, 0);
            var redo = ac ? Math.round(aa * selChars / ac) : 0;   // 2.1 다듬은 문장을 다시 잰 AI 몫(글자, 바꾼 분량 기준)
            var afterAi = Math.max(0, cur - selAi) + redo;   // 2.1 안 바꾼 문장의 AI 몫 + 바꾼 문장을 다시 잰 AI 몫
            var rem = tp === 'plain' && RT.parts > 0 && RT.pn === RT.parts;   // 2.0 말투를 바꾸면 고르지 않은 문장도 다시 잰 값(am.punc)
            if (rem) afterAi = redo + RT.pa;
            var afterRate = total ? Math.round(afterAi * 100 / total) : 0;
            var done = {}; sel.forEach(function (x) { done[x._i] = 1; });
            var restN = Math.max(0, flaggedN - sel.filter(function (x) { return x.ai; }).length), restChars = Math.round(afterAi);
            if (rem) { restChars = RT.pa; if (!RT.pa) restN = 0; }
            var tnote = tp === 'plain' ? '보고서 · 논설문 글이라 \'~습니다\'를 \'~다\' 말투로 바꿔 다듬었습니다.' + (tn.miss || RT.miss ? ' 말투를 바꾸지 못한 곳은 원래 말투로 두었습니다' + (tn.note || RT.note ? '(' + (tn.note || RT.note).replace(/[.\s]+$/, '') + ')' : '') + '.' : '') : '';
            S.hum = { src: t, text: text, changed: pairs.filter(function (q) { return q.a !== q.b; }).length, pairs: pairs, before: N.rate, after: afterRate, target: target, restN: restN, restChars: restChars, aiN: N.aiN, redo: redo, rem: rem, toneNote: tnote, done: done };
            setStep(3); CH.pass.refresh().then(CH.paintChip);
            show(planResultHtml(S.hum)); bindOut();
            if (window.gtag) try { window.gtag('event', 'humanize_plan', { target: target, chars: selChars }); } catch (e) { /* 무시 */ }
          });
        }).catch(fail).then(function () { busy(false); });
      }, 'plan');
    }
    /* 2026.11.09 대표 '쉼표 · 가운뎃점도 없애 줘': 목표 다듬기에서 고르지 않은 문장도 문단마다 이어진 묶음으로 am.punc(대표 수정 규칙 + 쉼표 · 가운뎃점 정리, 토큰 없음)에 보냄.
       돌려받은 묶음 수가 같을 때만 반영(묶음의 첫 문장 자리에 묶음 전체, 나머지 자리는 비움) */
    function puncRest(N, newT, tp) {
      var segs = [], cur = null, R = { t: {}, skip: {}, parts: 0, pn: 0, pa: 0, pc: 0, miss: 0, note: '' };
      N.sentences.forEach(function (x, i) {
        var tt = String(x.t || '').replace(/\s*\n+\s*/g, ' ').trim(), pi = x.para || 0;
        if (newT[i] != null || !tt) { cur = null; return; }
        if (!cur || cur.para !== pi) { cur = { para: pi, idx: [], text: '' }; segs.push(cur); }
        cur.idx.push(i); cur.text += (cur.text ? ' ' : '') + tt;
      });
      if (!segs.length || CH.server.state === 'off') return Promise.resolve(R);
      var parts = [], pc = null;
      segs.forEach(function (sg) { if (!pc || (pc.text.length + sg.text.length + 2) > CHUNK) { pc = { text: '', segs: [] }; parts.push(pc); } pc.text += (pc.text ? '\n\n' : '') + sg.text; pc.segs.push(sg); });
      R.parts = parts.length;
      var notes = [];
      return par(parts, function (pt, k) {
        return CH.call('am.punc', { text: pt.text, tone: tp === 'plain' ? 'plain' : '' }, 60000).then(function (r) {
          var outs = String((r && r.text) || '').split(/\n{2,}/);
          if (tp === 'plain' && r) { if (r.tone !== 'plain') { R.miss++; if (r.toneNote) notes[k] = r.toneNote; } }
          if (outs.length !== pt.segs.length) return;
          if (r && r.aiAfter) { R.pn++; R.pa += r.aiAfter.aiChars || 0; R.pc += r.aiAfter.chars || 0; }
          pt.segs.forEach(function (sg, j) { var o = outs[j].trim(); if (!o) return; R.t[sg.idx[0]] = o; sg.idx.slice(1).forEach(function (k) { R.skip[k] = 1; }); });
        }).catch(function () { /* 그 묶음은 원문 그대로 */ });
      }).then(function () { notes.forEach(function (nt) { if (nt && !R.note) R.note = nt; }); return R; });
    }
    function planResultHtml(res) {
      var LVK = { hi: 'AI 패턴', mid: 'AI 패턴', low: 'AI 패턴' };
      var okTarget = res.target ? res.after < res.target : res.after < 20;   // 2.1 '모두 다듬기'는 안전(20% 미만)이면 맞춤
      var t = S.lastT || '';
      var restHtml = '';
      if (res.restN > 0) {
        var N2 = Object.assign({}, S.res, { full: true, rate: res.after, aiChars: res.restChars, aiN: res.restN });
        var rows = planRows(N2, t, res.done).filter(function (r) { return r.target === 0 || r.target < (res.target || 100); });
        restHtml = '<section class="pay"><div class="pay-h"><span class="eyebrow">남은 AI 패턴 문장</span><h3>아직 ' + res.restN + '개 문장이 AI 패턴으로 남아 있습니다</h3><p>' + (res.target ? '목표 ' + res.target + '% 미만' + (okTarget ? '은 맞췄지만' : '에 아직 못 미쳐') + ', ' : '') + '마저 다듬으면 더 내려갑니다. 다듬는 비용만 빠집니다.</p></div>' + (rows.length ? planTable(rows, { allLabel: '남은 문장 모두', allBtn: '남은 문장 모두 다듬기' }) : '') + '</section>';
      }
      return '<article class="rep"><header class="rep-h"><div><small>' + (res.target ? '목표 ' + res.target + '% 미만 다듬기' : 'AI 패턴 문장 모두 다듬기') + '</small><h3>' + (okTarget ? '목표를 맞췄습니다' : '다듬었지만 목표에 조금 못 미쳤습니다') + '</h3></div><dl class="rep-meta"><dt>처리일시</dt><dd>' + nowStr() + '</dd><dt>다듬기 방식</dt><dd>원문 최대한 유지</dd></dl></header>' +
        '<div class="rep-sec"><div class="hz-stats"><div class="hz-stat"><span>다듬기 전 AI 작성률</span><b>' + res.before + '%</b></div><div class="hz-stat"><span>다듬은 뒤 AI 작성률</span><b class="down">' + res.after + '%</b></div><div class="hz-stat"><span>다듬은 문장에 남은 AI 몫</span><b>' + CH.n(res.redo) + '자</b></div></div>' +
        (res.toneNote ? '<p class="fine">' + esc(res.toneNote) + '</p>' : '') +
        '<p class="fine">' + (res.rem ? '다듬은 뒤 수치는 바꾼 문장과 말투만 바꾼 나머지 문장을 같은 기준으로 다시 잰 값입니다.' : '다듬은 뒤 수치는 바꾼 문장을 다시 잰 AI 몫에 바꾸지 않은 문장의 AI 몫을 더한 값입니다.') + ' 다른 검사기를 보장하지 않습니다.</p>' +
        '<div class="seg-tabs" role="tablist"><button type="button" role="tab" aria-selected="true" data-tab="pairs">대조표</button><button type="button" role="tab" aria-selected="false" data-tab="full">반영한 전체 글</button></div>' +
        '<div data-pane="pairs" class="pairs">' + res.pairs.map(function (q, i) { return '<div class="pair"><div><small>' + (i + 1) + ' · ' + LVK[q.lv] + (q.p != null ? ' ' + q.p : '') + ' · 원문</small>' + esc(q.a) + '</div><div><small>다듬은 문장</small>' + diffHtml(q.a, q.b) + '</div></div>'; }).join('') + '</div>' +
        '<div data-pane="full" hidden><div class="doc" tabindex="0">' + diffHtml(res.src, res.text) + '</div></div>' +
        '<div class="acts"><button class="btn btn-p" type="button" data-act="copy">다듬은 글 복사</button><button class="btn btn-g" type="button" data-act="copypairs">대조표 복사</button><button class="btn btn-g" type="button" data-act="docx">' + ico('down') + dlLabel() + '</button><button class="btn btn-g" type="button" data-act="again">다듬은 글로 다시 검사</button></div>' +
        '<p class="fine">제출 전에 뜻 · 수치 · 인용이 원문과 같은지 꼭 읽어 보세요. 한글(HWP) 원본에는 대조표를 보며 같은 문장을 바꿔 넣으면 됩니다.</p></div></article>' + restHtml;
    }

    /* 토큰이 필요한 일: 코드가 없거나 모자라면 충전 창, 10토큰 넘으면 한 번 묻기 */
    function journey() {   // 이 글을 검사 · 다듬기 · 다시 검사까지 하는 데 드는 토큰(충전 추천용, 새로 사는 토큰의 값으로)
      var t = S.lastT || canon(ta.value), C = chunk(t);
      return CH.costParts('unit', C.parts, true) * 2 + CH.costParts('pro', C.parts, true);
    }
    function needLine(need, name) {
      return need > 0 ? '이 글 ' + esc(name) + ': <b>' + CH.tk(need) + '토큰</b>' : '600자 이하 글의 ' + esc(name) + '는 토큰이 빠지지 않습니다. 토큰 코드만 있으면 바로 열립니다.';
    }
    function more(intent) { return intent === 'full' ? '' : '<br><span class="need-more">넉넉하게 충전하고 반복 변환할수록 AI 작성률을 더욱 강력하게 낮출 수 있습니다.</span>'; }   // 11.22 대표 문구(다른 서비스 충전 창과 같게)
    function gate(need, name, go, intent) {
      /* need 는 지금 넣은 코드의 값으로 센 토큰. 충전 창에는 새로 사는 토큰의 값(list)으로 보여 주고, 코드를 새로 넣으면 그 코드의 값으로 다시 셈 */
      var rm0 = CH.rateMul(), list = Math.round(need / rm0 * 10) / 10, rn = Math.max(list, journey());
      function again() { gate(Math.round(list * CH.rateMul() * 10) / 10, name, go, intent); }
      if (CH.server.state === 'off') {
        saveDraft(); jobSave(intent); CH.tkdoc = tkInfo();
        CH.buy({ need: list, recNeed: rn, needText: needLine(list, name) + more(intent), title: intent === 'full' ? '토큰으로 ' + name + ' 이어서 하기' : '지금 충전하고 AI 작성률을 낮추세요', intent: intent });   // 11.22 대표 문구(다듬기로 연 충전 창 머리)
        return;
      }
      if (!CH.pass.code) {
        saveDraft(); jobSave(intent); CH.tkdoc = tkInfo();
        CH.buy({ need: list, recNeed: rn, needText: needLine(list, name) + more(intent), title: intent === 'full' ? name + '에 쓸 토큰 충전' : '지금 충전하고 AI 작성률을 낮추세요', intent: intent, done: again });
        return;
      }
      var l = CH.pass.left();
      if (l != null && l < need) {
        if (CH.payReady() && rm0 >= 1) {   // 지금 코드에 바로 더할 수 있을 때: 모자란 만큼만
          jobSave(intent); CH.tkdoc = tkInfo();
          CH.buy({ need: need - l, recNeed: Math.max(need - l, rn - l), needText: '남은 토큰 <b>' + CH.tk(l) + '</b> · 필요한 토큰 <b>' + CH.tk(need) + '</b> · 모자란 토큰 <b>' + CH.tk(need - l) + '</b>' + more(intent), title: '토큰이 조금 모자라요', intent: intent, done: again });
        } else {   // 새로 충전한 토큰은 새 코드로 오므로, 새 코드가 이 일을 다 할 수 있는 토큰으로 보여 줌
          jobSave(intent); CH.tkdoc = tkInfo();
          CH.buy({ need: list, recNeed: rn, needText: '지금 코드에 남은 토큰 <b>' + CH.tk(l) + '</b> · 이 글 ' + esc(name) + '에 필요한 토큰 <b>' + CH.tk(need) + '</b><br>새로 충전한 토큰은 새 코드로 옵니다. 새 코드로는 이 글에 <b>' + CH.tk(list) + '토큰</b>이 듭니다.' + more(intent), title: '토큰이 모자라요', intent: intent, done: again });
        }
        return;
      }
      askGo(need, name, go);
    }
    var ASK_ON = false;   // 13.32(2026.11.23 대표 '버튼 누르면 되야지'): 단추에 토큰 숫자가 적혀 있어 누르면 바로 실행. 다시 묻게 하려면 true
    function askGo(need, name, go) {
      if (!ASK_ON || need < 10 || S.skipAsk) { S.skipAsk = false; go(); return; }
      var el = document.createElement('div'); el.className = 'notice'; el.setAttribute('role', 'alertdialog');
      el.innerHTML = '<p><b>' + esc(name) + '에 ' + CH.tk(need) + '토큰이 빠집니다.</b>' + (CH.pass.left() != null ? ' 남은 토큰은 ' + CH.tk(CH.pass.left()) + '개입니다.' : '') + '</p><div class="acts" style="margin-top:10px"><button class="btn btn-p btn-s" type="button" data-yes>' + esc(name) + ' 시작</button><button class="btn btn-g btn-s" type="button" data-no>취소</button></div>';
      out.insertBefore(el, out.firstChild); el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      $('[data-yes]', el).addEventListener('click', function () { el.remove(); go(); });
      $('[data-no]', el).addEventListener('click', function () { el.remove(); });
      $('[data-yes]', el).focus();
    }
    function fail(e) {
      var m = (e && e.message) || '지금은 처리하지 못했어요. 잠시 뒤 다시 시도해 주세요.';
      if (e && e.code === 'PASS') { CH.pass.clear(); m = '토큰 코드를 확인하지 못했습니다. 코드를 다시 넣어 주세요.'; }
      if (e && /PASS_USED|LOW|NEED/.test(e.code || '')) m = '토큰이 모자랍니다. 같은 코드에 충전한 뒤 다시 시도해 주세요.';
      show('<div class="tool-msg">' + esc(m) + '</div><div class="acts" style="margin-top:12px"><button class="btn btn-g btn-s" type="button" data-act="recheck">다시 검사</button><button class="btn btn-t btn-s" type="button" data-act="code">토큰 코드</button></div>'); bindOut();
    }

    /* ③ 휴머나이징(토큰) */
    function humanize() {
      var t = S.lastT || canon(ta.value); if (!t) return;
      var C = chunk(t), need = CH.costParts('pro', C.parts), more = S.prevAfter != null;   // 2026.12.04 '더 줄이기'(moreHum)일 때만 서버에 strong:1(HUM 2.6 강하게 줄이기). 처음 1회는 그대로
      gate(need, 'AI 휴머나이징', function () {
        busy(true); show(progHtml(HUM_T, 0, C.parts.length, TECH_NOTE, 'hum', t)); toOut();
        var tp = toneReq(t, false), doneH = 0;   // 2.0 글마다 정한 말투(모르면 서버 자동)
        par(C.parts, function (part, i) {
          var dq = { text: part, tone: tp, variant: 0, pass: CH.pass.code, ci: i }; if (more) dq.strong = 1;
          return CH.call('am.humanize', dq, 150000).then(function (r) { if (tp === 'auto' && (r.tone === 'plain' || r.tone === 'keep')) tp = r.tone; show(progHtml(HUM_T, ++doneH, C.parts.length, TECH_NOTE, 'hum', t)); return r; });
        }, function () { return tp !== 'auto'; }).then(function (rs) {
          var text = rs.map(function (r, i) { return (i ? C.seps[i - 1] : '') + (r.text || ''); }).join('');
          var bc = 0, ba = 0, ac = 0, aa = 0, changed = 0;
          rs.forEach(function (r) { if (r.ai) { bc += r.ai.chars || 0; ba += r.ai.aiChars || 0; } if (r.aiAfter) { ac += r.aiAfter.chars || 0; aa += r.aiAfter.aiChars || 0; } changed += (r.stats && r.stats.changed) || (r.applied || []).length || 0; });
          var conv = rs.some(function (r) { return r.tone === 'plain'; });
          var res = { src: t, text: text, changed: changed, before: bc ? Math.round(ba * 100 / bc) : (S.prevAfter != null ? S.prevAfter : S.res ? S.res.rate : null), after: ac ? Math.round(aa * 100 / ac) : null, tone: (rs[0] && rs[0].toneNote) || (conv ? '보고서 · 논설문 글이라 \'~습니다\'를 \'~다\' 말투로 바꿔 다듬었습니다.' : '') };
          if (S.prevAfter != null) { res.first = S.humFirst; res.round = (S.humRound || 1) + 1; S.humRound = res.round; } else { S.humFirst = res.before; S.humRound = 1; }   // 13.34 더 줄이기: 처음 글의 AI 작성률과 몇 번째인지
          S.prevAfter = null;
          S.hum = res; setStep(3); CH.pass.refresh().then(CH.paintChip);
          show(humHtml(res)); bindOut(); autoDl();   // 2026.12.02 18:32 대표 '자동으로 다운로드'(단추는 다시 받기용)
          keepLast('hum', { res: res, hs: LITE.hash(res.src || ''), ht: LITE.hash(res.text || '') });
          if (window.gtag) try { window.gtag('event', 'humanize', { chars: t.length }); } catch (e) { /* 무시 */ }
        }).catch(fail).then(function () { busy(false); });
      }, 'hum');
    }
    /* 13.34(2026.11.23 21:36 대표 '휴머나이징 이후는 내가 올린 파일과 똑같은 확장자로 다운로드 … 아까 AIMARKER에서 했던것처럼 … 다시 한번 돌리게끔 그렇게 버튼 두개가 딱 있어야지 저 오른쪽 공간이 남잖아')
       다듬은 뒤 수치 옆 오른쪽: 'AI 작성률 낮춘 파일 다운로드'(아래 받기 단추와 같은 파일: .hwp · .hwpx · .docx 는 원본 형식 그대로, .pdf · .txt · .md 도 같은 형식, 붙여 넣은 글은 워드)
       · '더 줄이기 · N토큰'(다듬은 글로 바로 한 번 더 휴머나이징, 받는 파일 형식은 처음 올린 파일 그대로) */
    function humAct(res) {
      var more = CH.costParts('pro', chunk(res.text).parts), lb = dlLabel();
      return '<div class="hz-act-w"><div class="hz-act"><button class="btn btn-p hz-dl" type="button" data-act="docx" title="' + esc(lb) + '" aria-label="AI 작성률 낮춘 파일 다운로드(' + esc(lb) + ')">' + ico('down') + (/^원래 형식/.test(lb) ? '<span>AI 작성률 낮춘 파일 다운로드</span>' : '<span class="hz-dl-t"><span>AI 작성률 낮춘 파일 다운로드</span><small><i class="sep"> · </i>워드 파일</small></span>') + '</button>' +   // 2026.12.18 대표: 올린 형식 그대로면 형식은 안 적음(붙여 넣은 글처럼 워드로 줄 때만)
        '<button class="btn btn-g hz-more" type="button" data-act="more" title="다듬은 글로 한 번 더 휴머나이징합니다">' + ico('refresh') + '<span>더 줄이기 · ' + CH.tk(more) + '토큰</span></button></div>' +
        '<div class="hz-subl" data-noprint><button class="hz-mail" type="button" data-act="mail" aria-expanded="false">' + ico('mail') + '<span>파일을 메일로도 받기</span></button><button class="hz-mail" type="button" data-act="newdoc">' + ico('file') + '<span>새 문서로 시작하기</span></button></div></div>';   // 2026.12.02 · 2026.12.18 대표: 아래 단추 줄은 빼고, '다듬은 글 복사' 대신 '새 문서로 하기'
    }
    function moreHum() {
      if (!S.hum || S.busy) return;
      var prev = S.hum;
      ta.value = prev.text; count(); S.lastT = prev.text; S.prevAfter = prev.after != null ? prev.after : prev.before;
      saveDraft(); S.skipAsk = true; humanize();
    }
    function newDoc() {   // 2026.12.18 대표: 다듬은 글 화면의 '새 문서로 하기'. 글 · 올린 파일 · 결과 칸을 비우고 올리기 칸으로(지난 결과 ch_last 는 그대로 둠)
      if (S.busy) return;
      clearInterval(progTimer);
      ta.value = ''; count(); S.lastT = ''; S.hum = null; S.res = null; S.prevAfter = null; clearFile(); saveDraft();
      out.innerHTML = ''; outSec.hidden = true; setStep(1);
      try { var r = box.getBoundingClientRect(); window.scrollTo({ top: Math.max(0, r.top + window.scrollY - 80), behavior: 'smooth' }); } catch (e) { /* 그대로 */ }
    }
    /* 2026.12.02 대표('이미 휴머나이징 한 사람에게 상세 결과확인서를 받는 선택권, 받고 싶으면 토큰을 또 내는 것. 메인은 다듬은 파일 다운로드 · 메일'):
       다듬은 글 화면 수치 · 단추 줄 아래 한 줄. 누르면 다듬은 글 전체를 검사(100자당 0.3토큰)해 이 화면 아래에 상세 결과확인서(PDF 저장 가능) */
    function humRepOffer(res) {
      var need = CH.costParts('unit', chunk(res.text).parts);
      return '<div class="hz-rep" data-noprint><div class="hz-rep-t"><b>다듬은 글의 상세 결과서</b><span>모든 문장의 판정이 담긴 결과서를 PDF로 바로 내려받을 수 있어요.</span></div>' +
        '<button class="btn btn-g btn-s" type="button" data-act="humrep">' + ico('file') + '<span>상세 결과서 받기 · ' + CH.tk(need) + '토큰</span></button></div>';
    }
    function humReport() {
      if (!S.hum || S.busy) return;
      var res = S.hum, t = res.text, C = chunk(t), need = CH.costParts('unit', C.parts);
      gate(need, '다듬은 글 상세 결과서', function () {
        busy(true); show(progHtml(LOAD_T, 0, C.parts.length, LOAD_NOTE, 'load', t)); toOut();
        var doneR = 0;
        par(C.parts, function (part, i) {
          return CH.call('am.style', { text: part, mode: 'check', tone: 'auto', pass: CH.pass.code, ci: i }, 120000).then(function (r) { show(progHtml(LOAD_T, ++doneR, C.parts.length, LOAD_NOTE, 'load', t)); return r; });
        }).then(function (rs) {
          var N = merge(rs, true, t); N.total = t.length; N.locked = false;
          N.band = bandOfRate(N.rate, N.aiN, N);   // 13:31 대표 '20% 미만은 안전(초록)이어야 개선된 결과물': 다듬은 글 결과는 작성률로만 판정
          S.res = N; res.repDone = true; CH.pass.refresh().then(CH.paintChip);
          var hu = { before: res.before, after: res.after, first: res.first };
          show(humHtml(res) + reportHtml(N, { kind: kind(), docName: outName(), src: t, hum: hu })); bindOut();
          keepLast('rep', { N: N, h: LITE.hash(t), hum: hu });
          autoPdf();   // 2026.12.02 18:32
          var rp = out.querySelector('article.rep[data-rep="rep"]'); if (rp) setTimeout(function () { rp.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 120);
        }).catch(fail).then(function () { busy(false); });
      }, 'humrep');
    }
    function humHtml(res) {
      var down = res.before != null && res.after != null, same = down && res.after === res.before && res.changed > 0;   // 2026.12.18 대표: 숫자가 그대로면 '변화 없음' 대신 카피킬러에서 확인해 보라는 말(바꾼 곳 수 · 안전 구간은 말하지 않음)
      var ht = res.changed === 0 ? '바꿀 곳이 거의 없었습니다' : same ? '개선한 문서를 카피킬러에서 확인해 보세요' : '다듬은 글';
      return '<article class="rep" data-rep="hum"><header class="rep-h"><div><small>카피휴먼 AI 휴머나이징</small><h3>' + ht + '</h3>' + (same ? '<p class="fine" style="margin-top:4px">검사기마다 AI 문장을 판단하는 기준이 달라, 결과가 다르게 나올 수 있어요.</p>' : '') + '</div><dl class="rep-meta"><dt>처리일시</dt><dd>' + nowStr() + '</dd><dt>글자 수</dt><dd>' + CH.n(res.text.length) + '자</dd></dl></header>' +
        '<div class="rep-sec"><div class="hz-top"><div class="hz-stats">' + (down ? '<div class="hz-stat"><span>다듬기 전 AI 작성률</span><b>' + res.before + '%</b></div><div class="hz-stat"><span>다듬은 뒤 AI 작성률</span><b class="down">' + res.after + '%</b></div>' : '') + '<div class="hz-stat"><span>다듬기 방식</span><b style="font-size:18px">원문 최대한 유지</b></div></div>' + humAct(res) + '</div>' + (res.repDone ? '' : humRepOffer(res)) +
        (res.first != null && res.after != null ? '<p class="fine">더 줄이기 ' + (res.round - 1) + '번째 · 처음 글 AI 작성률 ' + res.first + '% → 지금 ' + res.after + '%</p>' : '') +
        (res.tone ? '<p class="fine">' + esc(res.tone) + '</p>' : '') +
        '<div class="legend"><span class="l-new"><i></i>바뀐 문장</span></div><div class="doc" tabindex="0">' + diffHtml(res.src, res.text) + '</div>' +
        '<p class="fine">다듬은 결과는 엔진 기준의 추정이며 다른 검사기의 결과를 보장하지 않습니다. 제출 전에 뜻 · 수치 · 인용이 원문과 같은지 꼭 읽어 보세요.</p></div></article>';
    }
    /* 맛보기(첫 문단) */
    function taste(text, label) {
      var t = text || S.lastT || canon(ta.value); if (!t) return;
      var first = t.split(/\n{2,}/)[0].slice(0, 1200);
      busy(true);
      var lite = function () { return LITE.preview(first); };
      var p = CH.server.state === 'off' ? Promise.resolve(lite()) : CH.call('am.humanize', { text: first, tone: label ? 'keep' : toneReq(t, false) }, 90000).catch(function (e) { if (e && (e.code === 'OFF' || e.code === 'SLOW')) return lite(); throw e; });
      p.then(function (r) {
        var box2 = document.createElement('article'); box2.className = 'rep';
        box2.innerHTML = '<header class="rep-h"><div><small>' + esc(label || '첫 문단 미리보기') + '</small><h3>이렇게 다듬어집니다</h3></div><dl class="rep-meta"><dt>다듬기 방식</dt><dd>원문 최대한 유지</dd>' + (r.taste && r.taste.before != null ? '<dt>AI 작성률</dt><dd>' + r.taste.before + '% → ' + r.taste.after + '%</dd>' : '') + '<dt>엔진</dt><dd>' + (r.engine === 'lite' ? 'CH-Lite' : 'HUM ' + engV(r.hum, '1.4')) + '</dd></dl></header>' +
          '<div class="rep-sec"><div class="pairs"><div class="pair"><div><small>원문</small>' + esc(r.src || first) + '</div><div><small>다듬은 문장</small>' + diffHtml(r.src || first, r.text || '') + '</div></div></div>' +
          '<p class="fine">' + (r.engine === 'lite' ? '간이 엔진 미리보기입니다. 실제 휴머나이징은 서버 엔진(HUM)이 글 전체를 문장마다 확인하며 다듬습니다.' : '무료 미리보기는 첫 문단만 다듬어 보여 드립니다.' + (r.taste && r.taste.before != null ? ' 같은 판정 기준으로 다시 재면 이 문단의 AI 작성률이 ' + r.taste.before + '%에서 ' + r.taste.after + '%가 됩니다.' : '') + ' 무엇을 왜 바꿨는지는 전체 결과에서 문장마다 보입니다.') + '</p>' +
          '<div class="acts"><button class="btn btn-p" type="button" data-act="' + (S.ck && label ? 'ckhum' : 'hum') + '">' + (S.ck && label ? '걸린 부분 AI 작성률 낮추기 · ' + CH.tk(CH.costParts('pro', spanParts(S.ck.spans).map(function (q) { return q.text; }))) + '토큰' : '글 전체 휴머나이징 · ' + CH.tk(CH.costParts('pro', chunk(t).parts)) + '토큰') + '</button></div></div>';
        var anchor = $('.pay', out);
        if (anchor) out.insertBefore(box2, anchor); else out.appendChild(box2);
        bindOut(box2); box2.classList.add('pop'); if (CH.sweep) $$('.s-new', box2).length && $$('.pair > div:last-child', box2).forEach(function (d) { CH.sweep(d, 450); }); box2.scrollIntoView({ block: 'start', behavior: 'smooth' });
      }).catch(fail).then(function () { busy(false); });
    }
    /* 결과확인서에 표시된 문장만(토큰) */
    function ckHumanize(sel) {
      var ck = S.ck; if (!ck || !ck.spans.length) return;
      sel = sel && sel.length ? sel : null;
      var spans = ckSpansOf(ck, sel), parts = spanParts(spans), need = CH.costParts('pro', parts.map(function (p) { return p.text; }));
      S.ckSel = sel; CH.ssset('ch_cksel', sel);
      var label = sel ? '표시 영역 ' + regCount(spans) + '곳 휴머나이징' : '표시 문장 휴머나이징';
      gate(need, label, function () {
        busy(true); show(progHtml('표시된 문장 다듬는 중', 0, parts.length, '결과확인서에 표시된 문장만 사람 말투로 바꿉니다. 숫자 · 이름 · 인용은 그대로 둡니다.', 'hum', spans.map(function (sp) { return sp.t; }).join(' '))); toOut();
          var newT = spans.map(function (sp) { return sp.t; }), doneK = 0;
        par(parts, function (pt, i) {
          return CH.call('am.humanize', { text: pt.text, tone: 'keep', variant: 0, pass: CH.pass.code, ci: i }, 150000).then(function (r) {   // 2.0 표시된 문장만 바꾸므로 말투는 그대로(묶음마다 자동으로 정하면 일부만 '~다'로 바뀜)
            var outs = String(r.text || '').split(/\n{2,}/);
            if (outs.length === pt.idx.length) { pt.idx.forEach(function (k, j) { newT[k] = outs[j].trim(); }); return; }
            return seq(pt.idx, function (k) { return CH.call('am.humanize', { text: spans[k].t, tone: 'keep', variant: 0, pass: CH.pass.code, ci: 1 }, 120000).then(function (r2) { newT[k] = (r2.text || spans[k].t).trim(); }); });
          }).then(function () { show(progHtml('표시된 문장 다듬는 중', ++doneK, parts.length, '', 'hum', spans.map(function (sp) { return sp.t; }).join(' '))); });
        }).then(function () {
          var text = ck.text, pairs = [];
          for (var k = spans.length - 1; k >= 0; k--) { var sp = spans[k]; text = text.slice(0, sp.s) + newT[k] + text.slice(sp.e); }
          spans.forEach(function (sp, k) { pairs.push({ lv: sp.lv, a: sp.t, b: newT[k], rg: sp.rg }); });
          var done = {}; spans.forEach(function (sp) { done[sp.rg] = 1; });
          var rest = ckRegions(ck).filter(function (r) { return !done[r.rg]; });
          S.hum = { src: ck.text, text: text, changed: pairs.filter(function (p) { return p.a !== p.b; }).length, pairs: pairs, rest: rest, ck: ck };
          setStep(3); CH.pass.refresh().then(CH.paintChip);
          show(ckHumHtml(S.hum)); bindOut(); autoDl();   // 2026.12.02 18:32
        }).catch(fail).then(function () { busy(false); });
      }, 'ckhum');
    }
    function ckHumHtml(res) {
      var LVK = { hi: 'AI 패턴', mid: 'AI 패턴', low: 'AI 패턴' };
      var restHtml = '';
      if (res.rest && res.rest.length && res.ck) {
        var rs = res.rest.reduce(function (a, r) { return a + r.chars; }, 0), rsel = res.rest.map(function (r) { return r.rg; }), rtok = ckCost(res.ck, rsel);
        var S0 = res.ck.summary || {}, tot = ckRegions(res.ck).reduce(function (a, r) { return a + r.chars; }, 0);
        var est = S0.rate != null && tot ? Math.round(S0.rate * rs / tot) : null;
        restHtml = '<section class="pay"><div class="pay-h"><span class="eyebrow">남은 표시 영역</span><h3>아직 ' + res.rest.length + '곳 · ' + CH.n(rs) + '자가 표시된 채 남아 있습니다</h3><p>' + (est != null ? '남은 영역만으로도 예상 AI작성률은 ' + est + '%입니다. ' : '') + '지금 이어서 다듬으면 ' + CH.tk(rtok) + '토큰이 빠집니다.</p></div>' +
          '<div class="acts"><button class="btn btn-p" type="button" data-act="ckplan" data-rg="' + rsel.join(',') + '">남은 ' + res.rest.length + '곳 마저 다듬기</button></div></section>';
      }
      return '<article class="rep"><header class="rep-h"><div><small>표시된 문장 휴머나이징</small><h3>원문 · 다듬은 문장 대조표</h3></div><dl class="rep-meta"><dt>다듬은 영역</dt><dd>' + regCount(res.pairs) + '곳</dd><dt>다듬기 방식</dt><dd>원문 최대한 유지</dd></dl></header>' +
        '<div class="rep-sec"><div class="seg-tabs" role="tablist"><button type="button" role="tab" aria-selected="true" data-tab="pairs">대조표</button><button type="button" role="tab" aria-selected="false" data-tab="full">반영한 전체 글</button></div>' +
        '<div data-pane="pairs" class="pairs">' + res.pairs.map(function (p, i) { return '<div class="pair"><div><small>' + (i + 1) + ' · ' + LVK[p.lv] + ' · 원문</small>' + esc(p.a) + '</div><div><small>다듬은 문장</small>' + diffHtml(p.a, p.b) + '</div></div>'; }).join('') + '</div>' +
        '<div data-pane="full" hidden><div class="doc" tabindex="0">' + diffHtml(res.src, res.text) + '</div></div>' +
        '<div class="acts"><button class="btn btn-p" type="button" data-act="copypairs">대조표 복사</button><button class="btn btn-g" type="button" data-act="copy">전체 글 복사</button><button class="btn btn-g" type="button" data-act="docx">' + ico('down') + '워드 파일로 받기</button><button class="btn btn-g" type="button" data-act="again">다듬은 글로 다시 검사</button></div>' +
        '<p class="fine">한글(HWP) 원본에는 대조표를 보며 같은 문장을 바꿔 넣으세요. 다듬은 결과는 엔진 기준의 추정이며 카피킬러 등 다른 검사기의 결과를 보장하지 않습니다.</p></div></article>' + restHtml;
    }

    /* 결과 영역의 단추 */
    function bindOut(scope) {
      $$('[data-act]', scope || out).forEach(function (b) {
        if (b._b) return; b._b = 1;
        b.addEventListener('click', function () {
          var a = b.getAttribute('data-act');
          if (a === 'full') fullCheck();
          else if (a === 'hum') humanize();
          else if (a === 'taste') taste();
          else if (a === 'code') CH.buy({ focusCode: true, title: '토큰 코드 넣기' });
          else if (a === 'recheck') run();
          else if (a === 'ckhum') ckHumanize();
          else if (a === 'ckplan') ckHumanize(String(b.getAttribute('data-rg') || b.getAttribute('data-v') || '').split(',').filter(Boolean).map(Number));
          else if (a === 'plan') planRun(+b.getAttribute('data-v'));
          else if (a === 'cktaste') { if (S.ck && S.ck.spans.length) taste(S.ck.spans[0].t, '표시된 첫 곳 미리보기'); }
          else if (a === 'ckcheck') run({ keepCk: true });
          else if (a === 'copy') { if (S.hum) CH.copy(S.hum.text); }
          else if (a === 'copypairs') { if (S.hum && S.hum.pairs) CH.copy(S.hum.pairs.map(function (p, i) { return '[' + (i + 1) + '] 원문\n' + p.a + '\n[' + (i + 1) + '] 다듬은 문장\n' + p.b; }).join('\n\n')); }
          else if (a === 'docx') download();
          else if (a === 'newdoc') newDoc();   // 2026.12.18 대표: 새 문서로
          else if (a === 'more') moreHum();   // 13.34 더 줄이기
          else if (a === 'again') { if (S.hum) { ta.value = S.hum.text; count(); S.ck = null; setChip(''); run(); } }
          else if (a === 'pdf') pdfDl(b.closest('.rep'));   // 2026.12.02 18:32 PDF 파일로(안 되면 인쇄 창)
          else if (a === 'humrep') humReport();
          else if (a === 'mail') mailRep(b.closest('.rep'), b);
        });
      });
      $$('[data-tone]', scope || out).forEach(function (cb) {   // 2.0 말투를 '~다'로 바꿀지(이 글에만, 결제하고 돌아와도 같게)
        if (cb._b) return; cb._b = 1;
        cb.addEventListener('change', function () { toneSet(S.lastT || canon(ta.value), 'plain', cb.checked); });
      });
      $$('[data-tab]', scope || out).forEach(function (b) {
        if (b._b) return; b._b = 1;
        b.addEventListener('click', function () {
          var wrap = b.closest('.rep-sec');
          $$('[data-tab]', wrap).forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
          $$('[data-pane]', wrap).forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== b.getAttribute('data-tab'); });
        });
      });
    }
    /* 13.23 다듬은 글 받기: 올린 확장자 그대로. .hwp · .hwpx · .docx 는 원본에서 바뀐 문단만 갈아 끼우고(표 · 그림 · 각주 자리 그대로), .pdf 는 새로 조판, .txt · .md 는 같은 텍스트.
       붙여 넣은 글과 결과확인서에서 꺼낸 글은 새 워드 파일 */
    function outKind() { var s = S.src; if (!s) return 'docx'; return s.doc ? s.kind : /^(pdf|txt|md)$/.test(s.kind) ? s.kind : 'docx'; }
    function outName() { if (!S.docName) return ''; var base = S.docName.replace(/\.[a-z0-9]+$/i, ''); return base + '_개선본.' + outKind(); }   // 12:43 대표 '원본파일명_개선본, 확장자는 올린 그대로'
    function dlLabel() { var k = outKind(); return S.src && k === S.src.kind ? '원래 형식(.' + k + ')으로 받기' : '워드 파일로 받기'; }

    /* ===== 2026.12.02 대표('결과확인서 PDF 저장 · 결과 파일 메일로 받기 · 창을 닫아도 지난 결과 남기기') =====
       ① PDF 저장: 그 결과확인서만 따로 떼어 인쇄 창을 엶(대상 'PDF로 저장'). 밝은 화면으로, 단추 · 안내는 빼고, 파일 이름은 카피휴먼_결과확인서_날짜
       ② 메일로 받기: 결과확인서 머리 바로 아래에 이메일 칸. 다듬은 글이면 같은 형식 파일 + 결과확인서 PDF, 검사 결과면 결과확인서 PDF(서버 am.chmail, 보낸 뒤 저장하지 않음)
       ③ 지난 결과: 마지막 검사 결과 · 다듬은 글을 이 브라우저(localStorage ch_last, 원본 파일은 IndexedDB ch_keep)에만 3일. 다시 들어오면 글 칸 위에 한 줄 */
    function stampNow() { var d = new Date(), p = function (x) { return ('0' + x).slice(-2); }; return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '_' + p(d.getHours()) + p(d.getMinutes()); }
    function printRep(art) {
      if (!art) return;
      var R = REPS[art.getAttribute('data-rid')];
      if (R && window.AMCert) { BRAND.logoHtml = wmSvg(); AMCert.print(certData(R), BRAND, { title: '카피휴먼_결과확인서_' + stampNow() }); return; }   // 2026.12.02 새 결과확인서 문서
      var pb = document.getElementById('chPrint');
      if (!pb) { pb = document.createElement('div'); pb.id = 'chPrint'; document.body.appendChild(pb); }
      var c = art.cloneNode(true); c.classList.remove('pop');
      $$('[data-noprint], .rep-mail, .rep-cta, .hz-act, .acts, .plan-fold, button', c).forEach(function (x) { x.remove(); });
      $$('[data-n]', c).forEach(function (x) { x.textContent = x.getAttribute('data-n') + (x.getAttribute('data-suf') || ''); });
      pb.innerHTML = ''; pb.appendChild(c);
      var foot = document.createElement('p'); foot.className = 'print-foot'; foot.textContent = '카피휴먼(copyhuman.kr) · 운영 성균관컨설팅 · 출력 ' + nowStr(); pb.appendChild(foot);
      var root = document.documentElement, th = root.getAttribute('data-theme'), title = document.title;
      root.setAttribute('data-theme', 'light');
      document.title = '카피휴먼_' + (art.getAttribute('data-rep') === 'hum' ? '다듬은글' : '결과확인서') + '_' + stampNow();
      document.body.classList.add('ch-printing');
      var done = function () { window.removeEventListener('afterprint', done); document.body.classList.remove('ch-printing'); pb.innerHTML = ''; if (th) root.setAttribute('data-theme', th); else root.removeAttribute('data-theme'); document.title = title; };
      window.addEventListener('afterprint', done);
      setTimeout(function () { try { window.print(); } catch (e) { done(); } }, 60);
    }
    function blobB64(b) { return new Promise(function (ok, no) { var fr = new FileReader(); fr.onload = function () { ok(String(fr.result).replace(/^data:[^,]*,/, '')); }; fr.onerror = no; fr.readAsDataURL(b); }); }
    function makeFile() {   // 다운로드와 같은 파일(받기 단추는 예전 download() 그대로)
      var T = TI(), s = S.src, k = outKind(), base = (S.docName || '카피휴먼').replace(/\.[a-z0-9]+$/i, '');
      if (!S.hum || !T) return Promise.resolve(null);
      var cutAt = s && s.text && s.text.length > PAID_MAX ? PAID_MAX : 0, whole = S.hum.text + (cutAt ? s.text.slice(cutAt) : '');
      if (k === 'txt' || k === 'md') return Promise.resolve({ blob: new Blob([whole.replace(/\n/g, '\r\n')], { type: 'text/plain;charset=utf-8' }), name: base + '_개선본.' + k });
      if (k === 'pdf' && T.newPdf) return T.newPdf(whole, base).then(function (b) { return { blob: b, name: base + '_개선본.pdf' }; });
      var p = s && s.doc ? T.exportSame(s, S.hum.text, { cutAt: cutAt }).catch(function () { return null; }) : Promise.resolve(null);
      return p.then(function (r) { if (r && r.blob) return { blob: r.blob, name: base + '_개선본.' + r.ext }; return T.newDocx(S.hum.text, base).then(function (b) { return { blob: b, name: base + '_개선본.docx' }; }); });
    }
    /* 13:2x 메일에 결과확인서 PDF 함께: 이 화면에서 만든 한 장짜리 HTML(AMCert.doc)을 보내면 서버(메일 전용 배포)가 PDF 로 바꿔 붙임(저장하지 않음) */
    function humRepR() { var best = null; Object.keys(REPS).forEach(function (k) { var R = REPS[k]; if (R && R.ctx && R.ctx.hum && S.hum && R.ctx.src === S.hum.text) best = R; }); return best; }
    function certDoc(R, by) { if (!R || !window.AMCert || !AMCert.doc) return ''; try { BRAND.logoHtml = wmSvg(); var D = certData(R); D.madeBy = by || 'mail'; return AMCert.doc(D, BRAND); } catch (e) { return ''; } }
    function certName(R) { var b = String((R && R.ctx && R.ctx.docName) || S.docName || '카피휴먼').replace(/\.[a-z0-9]+$/i, '').replace(/_개선본$/, ''); return b + '_AI작성률검사_결과확인서.pdf'; }
    /* 2026.12.02 18:32 대표('인쇄 창 말고 다운로드 받을 수 있도록 · 개선본이든 PDF 든 자동으로 다운로드'):
       결과확인서 HTML(AMCert.doc)을 서버(메일 전용 배포 am.chpdf, 메일 첨부와 같은 변환기)가 PDF 로 바꿔 돌려주면 파일로 내려받음. 서버는 저장하지 않음.
       토큰 코드가 없거나 실패하면 단추로 누를 때는 예전처럼 인쇄 창, 저절로일 때는 안내만. 한 번 받은 PDF 는 이 화면에 두고 다시 받기에 씀 */
    var PDFS = {};
    function b64Blob(b64, type) { var bin = atob(b64), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return new Blob([u8], { type: type }); }
    function saveBlob(blob, name) {
      if (TI() && TI().save) { TI().save(blob, name); return; }
      var a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; a.rel = 'noopener'; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 4000);
    }
    function pdfDl(art, auto) {
      var rid = art && art.getAttribute('data-rid'), R = rid && REPS[rid];
      if (!R) { if (art && !auto) printRep(art); return Promise.resolve(false); }
      var name = certName(R), btn = $('[data-act=pdf]', art);
      if (PDFS[rid]) { saveBlob(PDFS[rid], name); return Promise.resolve(true); }
      var html = CH.pass.code && CFG.mailApi ? certDoc(R, 'dl') : '';
      if (!html) { if (!auto) printRep(art); return Promise.resolve(false); }
      if (btn) { btn.disabled = true; btn.classList.add('is-busy'); }
      CH.toast(auto ? '상세 결과서 PDF를 준비하고 있어요. 잠시 뒤 저절로 내려받아집니다.' : '상세 결과서 PDF를 만드는 중이에요.');
      return CH.call('am.chpdf', { pass: CH.pass.code, cert: { name: name, html: html } }, 120000, CFG.mailApi).then(function (r) {
        if (!r || !r.b64) throw r || {};
        PDFS[rid] = b64Blob(r.b64, 'application/pdf'); saveBlob(PDFS[rid], name);
        CH.toast('상세 결과서 PDF를 내려받았어요. 다운로드 폴더를 확인해 주세요.');
        return true;
      }).catch(function () {
        if (!auto) printRep(art); else CH.toast('PDF를 바로 내려받지 못했어요. 결과서 위의 \'상세 결과서 다운로드\' 단추를 눌러 주세요.');
        return false;
      }).then(function (ok) { if (btn) { btn.disabled = false; btn.classList.remove('is-busy'); } return ok; });
    }
    function autoPdf() { var art = out.querySelector('article.rep[data-rep="rep"][data-rid]'); if (art) setTimeout(function () { pdfDl(art, true); }, 500); }
    function autoDl() { setTimeout(function () { try { download(true); } catch (e) { /* 단추로 받음 */ } }, 400); }
    function repData(N) {   // 서버가 결과확인서 PDF를 만들 재료(글은 보내고 버림)
      if (!N) return null;
      return { rate: N.rate, band: N.band && { key: N.band.key, ko: N.band.ko, label: N.band.label, why: N.band.why }, n: N.n, aiN: N.aiN, total: N.total || N.chars, cn: N.cn, opinion: N.opinion, locked: !!N.locked,
        sentences: (N.sentences || []).map(function (x) { return x.lock ? { lock: 1 } : { t: x.t, p: x.p, ai: x.ai ? 1 : 0, nl: x.nl ? 1 : 0 }; }) };
    }
    function mailRep(art, btn) {
      if (!art) return;
      var old = $('.rep-mail', art);
      if (old) { old.remove(); if (btn) btn.setAttribute('aria-expanded', 'false'); return; }
      if (btn) btn.setAttribute('aria-expanded', 'true');
      var hum = art.getAttribute('data-rep') === 'hum', m = CH.sget('ch_mail') || '', hasCert = hum && !!humRepR();
      var pn = document.createElement('div'); pn.className = 'rep-mail'; pn.setAttribute('data-noprint', '');
      pn.innerHTML = '<form class="rm-f" novalidate><label for="rmTo">결과를 받을 이메일</label>' +
        '<div class="rm-row"><input id="rmTo" type="email" inputmode="email" autocomplete="email" spellcheck="false" maxlength="120" placeholder="name@example.com" value="' + esc(m) + '"><button class="btn btn-p" type="submit">' + ico('mail') + '<span>보내기</span></button></div>' +
        '<p class="fine">' + (hum ? '다듬은 파일(' + esc(outKind() === 'docx' && !(S.src && S.src.kind === 'docx') ? '워드' : '올린 형식 그대로') + ')' + (hasCert ? '과 AI 작성률 검사 결과확인서(PDF)를' : '을') + ' 보내 드려요.' : '이 결과확인서를 PDF로 보내 드려요.') + ' 보낸 뒤에는 카피휴먼 서버에 남기지 않아요.</p>' +
        '<p class="rm-msg" role="status" hidden></p></form>';
      var anc = (hum && $('.hz-top', art)) || $('.rep-h', art); anc.parentNode.insertBefore(pn, anc.nextSibling);
      var f = $('form', pn), inp = $('input', pn), msg2 = $('.rm-msg', pn), sb = $('button[type=submit]', pn);
      try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); }
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var to = inp.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) { msg2.hidden = false; msg2.className = 'rm-msg err'; msg2.textContent = '이메일 주소를 확인해 주세요.'; inp.focus(); return; }
        sb.disabled = true; msg2.hidden = false; msg2.className = 'rm-msg'; msg2.textContent = '보내는 중입니다…';
        CH.sset('ch_mail', to);
        var pl = { to: to, kind: hum ? 'hum' : 'rep', doc: S.docName || '', pass: CH.pass.code || '', at: nowStr() };
        var job = hum ? makeFile().then(function (r) {
          pl.sum = { before: S.hum.before, after: S.hum.after, changed: S.hum.changed, chars: S.hum.text.length };
          var R = humRepR(), h = R ? certDoc(R) : ''; if (h) pl.cert = { name: certName(R), html: h };
          if (!r) return pl;
          return blobB64(r.blob).then(function (b64) { pl.file = { name: r.name, type: r.blob.type || 'application/octet-stream', b64: b64 }; return pl; });
        }) : Promise.resolve((function () { var R = REPS[art.getAttribute('data-rid')], h = certDoc(R); if (h) pl.cert = { name: certName(R), html: h }; return pl; })());
        job.then(function (p2) { return CH.call('am.chmail', p2, 120000, CFG.mailApi); }).then(function () {
          pn.innerHTML = '<p class="rm-ok">' + ico('check') + '<span><b>' + esc(to) + '</b>로 보냈어요. 몇 분 안에 도착해요. 안 보이면 스팸함도 확인해 주세요.</span></p>';
        }).catch(function (er) {
          sb.disabled = false; msg2.className = 'rm-msg err';
          msg2.textContent = (er && er.message && !/^[A-Z_]+$/.test(er.message) ? er.message : '지금은 보내지 못했어요.') + ' PDF 저장 단추로도 받을 수 있어요.';
        });
      });
    }
    /* ③ 지난 결과(이 브라우저에만 3일) */
    var KEEP_MS = 3 * 24 * 3600 * 1000;
    function idb(mode, fn) {
      return new Promise(function (ok) {
        try {
          var rq = indexedDB.open('ch_keep', 1);
          rq.onupgradeneeded = function () { rq.result.createObjectStore('kv'); };
          rq.onerror = function () { ok(null); };
          rq.onsuccess = function () { try { var tx = rq.result.transaction('kv', mode), st = tx.objectStore('kv'), r = fn(st); tx.oncomplete = function () { ok(r && 'result' in r ? r.result : null); }; tx.onerror = function () { ok(null); }; } catch (e) { ok(null); } };
        } catch (e) { ok(null); }
      });
    }
    function lastGet() { try { var L = JSON.parse(CH.sget('ch_last') || 'null'); return L && L.at && Date.now() - L.at < KEEP_MS ? L : null; } catch (e) { return null; } }
    function keepLast(type, data) {
      try {
        var L = lastGet() || {};
        data.at = Date.now();
        if (type === 'rep' && L.hum && data.h !== L.hum.hs && data.h !== L.hum.ht) delete L.hum;   // 다른 글을 검사하면 예전 다듬은 글은 빼기
        if (type === 'hum') delete L.rep;
        L[type] = data; L.at = data.at; L.doc = S.docName || ''; L.kind = kind();
        var s = JSON.stringify(L);
        if (s.length > 3000000) return;   // 아주 긴 글은 남기지 않음
        CH.sset('ch_last', s);
        if (type === 'hum') { if (S.file) idb('readwrite', function (st) { return st.put({ name: S.file.name, type: S.file.type, blob: S.file }, 'file'); }); else idb('readwrite', function (st) { return st.delete('file'); }); }
      } catch (e) { /* 저장 없이 */ }
    }
    function hideLast() { var b = $('.ch-last', box); if (b) b.remove(); }
    function clearLast() { CH.sset('ch_last', ''); idb('readwrite', function (st) { return st.delete('file'); }); }
    function whenStr(at) { var d = new Date(at), n = new Date(), p = function (x) { return ('0' + x).slice(-2); }, hm = (d.getHours() < 12 ? '오전 ' : '오후 ') + ((d.getHours() % 12) || 12) + ':' + p(d.getMinutes()); return (d.toDateString() === n.toDateString() ? '오늘 ' : (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ') + hm; }
    function openLast(L) {
      var hs = L.hum && L.hum.res, rp = L.rep && L.rep.N, html = '';
      S.docName = L.doc || S.docName;
      if (hs) { S.hum = hs; S.lastT = hs.text; NOW_AT = L.hum.at; if (rp && L.rep.h === L.hum.ht) hs.repDone = true; html += humHtml(hs); }
      if (rp) { S.res = rp; NOW_AT = L.rep.at; html += reportHtml(rp, { kind: L.kind, docName: L.doc, hum: L.rep.hum || null }); }
      NOW_AT = 0;
      histStart(); setStep(hs ? 3 : 2); show(html); bindOut(); toOut();
      if (hs && TI()) idb('readonly', function (st) { return st.get('file'); }).then(function (v) {   // 원본 파일이 있으면 같은 형식으로 다시 받기
        if (!v || !v.blob) return;
        var fl = new File([v.blob], v.name, { type: v.type || '' });
        return TI().read(fl).then(function (r) { S.src = r; S.file = fl; });
      }).catch(function () { /* 워드로 받기 */ });
    }
    function lastBanner() {
      var L = lastGet(); if (!L) { if (CH.sget('ch_last')) clearLast(); return; }
      var hs = L.hum && L.hum.res, rp = L.rep && L.rep.N;
      var line = hs && hs.after != null ? '다듬은 글 · AI 작성률 ' + (hs.before != null ? hs.before + '% → ' : '') + hs.after + '%' : rp ? '결과서 · AI 작성률 ' + rp.rate + '%' : '';
      if (!line) return;
      var bar = document.createElement('div'); bar.className = 'ch-last'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', '지난 결과');
      bar.innerHTML = '<span class="cl-ico">' + ico('clock') + '</span><div class="cl-t"><b>지난 결과가 남아 있어요</b><span>' + esc(whenStr(L.at)) + (L.doc ? ' · ' + esc(L.doc) : '') + ' · ' + esc(line) + '</span></div>' +
        '<div class="cl-act"><button class="btn btn-p btn-s" type="button" data-last="open">결과 다시 보기</button><button class="btn btn-t btn-s" type="button" data-last="clear">지우기</button></div>' +
        '<p class="cl-note">결과는 이 브라우저에만 3일 동안 남고, 서버에는 저장하지 않아요.</p>';
      var body = $('.tool-body', box) || box; body.appendChild(bar);   // 2026.12.02 11:58 대표 '아래쪽으로 좀 빼, 파일 업로드 화면이 중요': 검사 단추 · 안내 아래
      $('[data-last=open]', bar).addEventListener('click', function () { bar.remove(); openLast(L); });
      $('[data-last=clear]', bar).addEventListener('click', function () { bar.remove(); clearLast(); CH.toast('지난 결과를 지웠어요.'); });
    }
    function download(auto) {
      if (!S.hum || !TI()) return;
      var T0 = TI(), T = { newPdf: T0.newPdf, exportSame: T0.exportSame, newDocx: T0.newDocx, save: function (b, n) { T0.save(b, n); if (auto === true) CH.toast('AI 작성률 낮춘 파일을 내려받았어요(' + n + '). 안 보이면 다운로드 단추를 눌러 주세요.'); } }, s = S.src, k = outKind(), base = (S.docName || '카피휴먼').replace(/\.[a-z0-9]+$/i, '');
      var cutAt = s && s.text && s.text.length > PAID_MAX ? PAID_MAX : 0;   // 한 번에 다듬는 글자 수를 넘는 파일은 뒤쪽 원래 글을 이어 붙임
      var whole = S.hum.text + (cutAt ? s.text.slice(cutAt) : '');
      var fail = function () { CH.toast('파일을 만들지 못했어요. 복사해서 붙여 넣어 주세요.'); };
      if (k === 'txt' || k === 'md') { T.save(new Blob([whole.replace(/\n/g, '\r\n')], { type: 'text/plain;charset=utf-8' }), base + '_개선본.' + k); return; }
      if (k === 'pdf' && T.newPdf) {
        CH.toast('PDF를 만드는 중입니다. 글을 새로 조판하므로 그림과 표 배치는 옮기지 못합니다.');
        T.newPdf(whole, base).then(function (b) { T.save(b, base + '_개선본.pdf'); }).catch(fail);
        return;
      }
      var p = s && s.doc ? T.exportSame(s, S.hum.text, { cutAt: cutAt }).catch(function () { return null; }) : Promise.resolve(null);
      p.then(function (r) {
        if (r && r.blob) { T.save(r.blob, base + '_개선본.' + r.ext); if (r.kept) CH.toast('각주나 링크 글이 바뀐 문단 ' + r.kept + '개는 원래 글 그대로 두었어요.'); return; }
        return T.newDocx(S.hum.text, base).then(function (b) { T.save(b, base + '_개선본.docx'); });
      }).catch(fail);
    }

    /* 바로 결제하고 돌아왔으면 하려던 일을 이어서 */
    if (CH.payResult) CH.payResult.then(function (res) {
      if (!res || !res.ok || !res.intent) return;
      if (res.intent === 'ckhum' && !S.ck) { var ck = CH.ssget('ch_ck'); if (ck && ck.spans && ck.spans.length) { S.ck = ck; S.docName = (ck.summary && ck.summary.docName) || S.docName; ta.value = ck.text; count(); setStep(2); } }
      S.skipAsk = true;
      if (res.intent === 'humrep') { var L0 = lastGet(); if (L0 && L0.hum && L0.hum.res) { openLast(L0); setTimeout(humReport, 400); } return; }   // 2026.12.02
      if (res.intent === 'full') fullCheck(); else if (res.intent === 'hum') humanize(); else if (res.intent === 'ckhum' && S.ck) ckHumanize(CH.ssget('ch_cksel'));
      else if (res.intent === 'plan') { var pl = CH.ssget('ch_plan'); if (S.res) planRun(pl ? +pl.target : 0); else { S.skipAsk = false; S.planAfter = pl ? +pl.target : 0; run(); } }
      else S.skipAsk = false;
    });
    runB.addEventListener('click', function () { run(); });
    ta.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); } });
  }

  $$('[data-tool]').forEach(init);

  /* 13.39(2026.11.24 대표 20:41 · 20:47 '한 화면에 무료 검사 파일 올리기가 좌측에 … 좌에는 한번에 파일 넣을 수 있도록'):
     첫 화면 왼쪽 카드에 파일을 고르거나 끌어다 놓으면 아래 검사 도구(#check)로 넘겨 바로 검사(결과 칸으로 내려감). 글 붙여 넣기는 #check */
  (function () {
    var hd = document.querySelector('[data-hero-drop]'), hf = document.getElementById('chHeroFile'), tool = document.getElementById('check');
    if (!hd || !tool) return;
    function go(f) { if (!f || !tool.__read) return; tool.__read(f); }
    function isFile(e) { return e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0; }
    if (hf) hf.addEventListener('change', function () { var f = hf.files && hf.files[0]; go(f); hf.value = ''; });
    $$('.sc-up', hd).forEach(function (l) { l.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); l.click(); } }); });
    ['dragenter', 'dragover'].forEach(function (n) { hd.addEventListener(n, function (e) { if (isFile(e)) { e.preventDefault(); hd.classList.add('over'); } }); });
    ['dragleave', 'dragend'].forEach(function (n) { hd.addEventListener(n, function (e) { if (!e.relatedTarget || !hd.contains(e.relatedTarget)) hd.classList.remove('over'); }); });
    hd.addEventListener('drop', function (e) { if (!isFile(e)) return; e.preventDefault(); hd.classList.remove('over'); go(e.dataTransfer.files[0]); });
  })();
})();
