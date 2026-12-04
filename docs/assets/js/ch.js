/* 2026.11.24 23:09 대표 '취소선 가격 삭제'로 껐다가 23:38 대표 '프로랑 맥스는 취소선을 넣는게 좋을 것 같아 기존처럼 60,000 120,000'으로 다시 켬 */
var CH_STRIKE = true;
/* 카피휴먼 공통 스크립트: 엔진 연결 · 토큰 코드 · 충전 창 · 메뉴 · 계산기 */
(function () {
  'use strict';
  var CFG = window.CH_CFG || {};
  var CH = window.CH = window.CH || {};
  var root = document.body.getAttribute('data-root') || '';
  CH.root = root;

  /* ---------- 작은 도구 ---------- */
  var $ = CH.$ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = CH.$$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  CH.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  CH.n = function (x) { return Number(x || 0).toLocaleString('ko-KR'); };
  CH.tk = function (x) { return (Math.round((+x || 0) * 10) / 10).toLocaleString('ko-KR', { maximumFractionDigits: 1 }); };
  CH.sget = function (k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  CH.sset = function (k, v) { try { if (v == null || v === '') localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* 저장 없이 */ } };
  CH.ssget = function (k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  CH.ssset = function (k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 없이 */ } };
  CH.ico = function (n) {
    var P = {
      lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
      check: '<path d="M20 6 9 17l-5-5"/>', alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
      tri: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
      file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
      up: '<path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M20 21H4"/>', arrow: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
      ext: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
      copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
      down: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M20 21H4"/>', spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
      refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
      print: '<path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7" rx="1"/>',
      mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.3-9.3M17 6l3 3M14 9l2 2"/>'
    };
    return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || '') + '</svg>';
  };
  CH.toast = function (t) {
    var el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = t;
    document.body.appendChild(el); setTimeout(function () { el.remove(); }, 2600);
  };
  CH.copy = function (text) {
    function fb() { var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } ta.remove(); CH.toast(ok ? '복사했습니다' : '복사하지 못했어요. 글을 직접 선택해 복사해 주세요.'); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { CH.toast('복사했습니다'); }, fb); else fb();
  };
  CH.cid = function () {
    var c = CH.sget('ch_cid');
    if (!c) { c = 'ch' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); CH.sset('ch_cid', c); }
    return c;
  };

  /* ---------- 토큰 단가 ----------
     CFG.rate 는 지금 사는 토큰의 값입니다. 토큰 코드마다 서버가 그 코드의 값(pass.rm: 1 또는 예전에 산 코드 0.5)을 알려 주고,
     도구 화면의 어림은 지금 넣은 코드의 값으로 보여 줍니다. rm 을 주지 않는 서버(예전 판)는 예전 값(CFG.oldMul)으로 빠집니다.
     list 가 참이면 코드와 상관없이 표의 값(요금 계산기 · 충전 창). */
  function rmOf(info) { return typeof info.rm === 'number' ? info.rm : (+CFG.oldMul || 1); }
  CH.rateMul = function () {
    var ps = CH.pass, i = ps && ps.info, m = i ? rmOf(i) : (ps && ps.code ? +CH.sget('ch_rm') : 0);
    return m > 0 && m <= 1 ? m : 1;
  };
  CH.cost = function (kind, chars, list) {
    var R = (CFG.rate || {})[kind] || { per: 100, cr: 0.4, min: 2, free: 0 };
    if (R.free && chars <= R.free) return 0;
    var units = Math.ceil(Math.max(1, chars) / R.per), m = list ? 1 : CH.rateMul();
    return Math.round(Math.max(R.min, units * R.cr) * m * 10) / 10;
  };
  CH.costParts = function (kind, parts, list) { return Math.round(parts.reduce(function (a, p) { return a + CH.cost(kind, p.length, list); }, 0) * 10) / 10; };

  /* ---------- 엔진 서버(카피휴먼 서버) ---------- */
  var server = CH.server = { state: 'unknown', why: '' };   // unknown | ok | off
  var CR_WON = 10;   // 서버 단위(크레딧) 1 = 10원, 사이트 1토큰 = 100원
  function toTok(cr) { return typeof cr === 'number' && isFinite(cr) ? Math.round(cr * CR_WON / (CFG.tokWon || 100) * 10) / 10 : cr; }
  function tokS(v) {
    if (typeof v !== 'string' || v.indexOf('크레딧') < 0) return v;
    var N = '(\\d{1,3}(?:,\\d{3})+|\\d+)';
    return v.replace(new RegExp(N + '\\s?크레딧', 'g'), function (m, n) { return CH.tk(toTok(+String(n).replace(/,/g, ''))) + '토큰'; }).replace(/크레딧/g, '토큰');
  }
  function convPass(p) {
    if (!p || typeof p !== 'object' || !p.credit) return p;
    ['cr', 'left', 'total', 'used', 'added', 'taken', 'spent'].forEach(function (k) { if (typeof p[k] === 'number') p[k] = toTok(p[k]); });
    return p;
  }
  function bandWord(s) { return s; }   /* 엔진의 판정 말(안전 · 고위험 · 부적합)을 그대로 씀 */
  CH.bandWord = bandWord;
  function enAll(s) { s = String(s || ''); var la = (s.match(/[A-Za-z]/g) || []).length, hg = (s.match(/[\uAC00-\uD7A3\u3131-\u318E]/g) || []).length; return la >= 80 && hg <= Math.max(5, la * 0.01); }   // 2026.12.04 영어 1.0: 글 전체가 영어인지(영문 80자 이상 · 한글이 거의 없음)
  CH.call = function (action, data, ms, url) {   // url: 다른 배포(예: 메일 전용 CFG.mailApi)로 보낼 때만
    if (server.state === 'off') return Promise.reject({ code: 'OFF', message: '엔진 서버와 연결되지 않았습니다.' });
    var body = Object.assign({ action: action, _o: CFG.origin || location.hostname, cid: CH.cid() }, data || {});
    if ((action === 'am.style' || action === 'am.humanize') && body.en == null && enAll((CH.docText && CH.docText()) || body.text)) body.en = 1;   // 2026.12.04 영어 1.0: 글 전체가 영어인 문서만 en:1. 한국어 · 섞인 글은 그대로
    var ctl = 'AbortController' in window ? new AbortController() : null;
    var t = ctl ? setTimeout(function () { ctl.abort(); }, ms || 60000) : 0;
    return fetch(url || CFG.api, { method: 'POST', body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined, redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && j.code === 'ORIGIN') { server.state = 'off'; server.why = 'origin'; throw { code: 'OFF', message: j.message }; }
        server.state = 'ok';
        if (action === 'am.passinfo' && j && j.credit && +j.credit.won > 0 && !j.credit.tok) CR_WON = +j.credit.won;
        if (j && j.pass) convPass(j.pass);
        if (j && typeof j.message === 'string') j.message = tokS(j.message);
        if (j && j.ok === false) throw j;
        return j;
      }, function (e) {
        if (e && e.name === 'TypeError') { server.state = 'off'; server.why = 'net'; throw { code: 'OFF', message: '엔진 서버에 연결하지 못했습니다.' }; }
        if (e && e.name === 'AbortError') throw { code: 'SLOW', message: '서버 응답이 늦어 결과를 받지 못했습니다. 넣은 글은 그대로 있으니 다시 시도해 주세요.' };
        throw e;
      })
      .finally(function () { if (t) clearTimeout(t); });
  };

  /* ---------- 토큰 코드 ----------
     2026.11.25 대표('바로 이어서 하기 누르면 토큰 1, 난 분명 5만 토큰 충전했었는데'):
     ① 나중에 시작한 코드 확인만 화면에 씀. 메일 단추(?code=)로 새 코드가 들어올 때, 먼저 보낸 예전 코드 확인이 늦게 와도 새 코드를 덮지 않음
     ② 이 브라우저에서 쓴 코드(최대 5개)와 마지막으로 본 남은 토큰을 기억해, 충전 창에서 한 번에 바꿈(끝 4자리만 보여 줌)
     ③ 지금 코드가 거의 비었고(10토큰 미만) 기억한 다른 코드에 토큰이 더 있으면 화면 위에 바꾸기 안내 */
  var SEQ = 0, WANT = '', WSEQ = 0, DONE = 0, LOW_TOK = 10, swapShown = false;   // WANT: 손님이 넣고 있는 코드(이 확인이 끝날 때까지 뒤에서 하는 확인은 화면을 바꾸지 않음)
  function codesGet() { try { var a = JSON.parse(localStorage.getItem('ch_codes') || '[]'); return Array.isArray(a) ? a.filter(function (x) { return x && typeof x.c === 'string'; }) : []; } catch (e) { return []; } }
  function codesPut(a) { try { localStorage.setItem('ch_codes', JSON.stringify(a.slice(0, 5))); } catch (e) { /* 저장 없이 */ } }
  function leftOf(i) { return i && typeof i.cr === 'number' ? i.cr : (i && typeof i.left === 'number' ? i.left : null); }
  function codesSave(code, l) {
    var n = String(code || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
    if (n.length !== 16) return;
    var a = codesGet().filter(function (x) { return x.c.toUpperCase().replace(/[^0-9A-Z]/g, '') !== n; });
    a.unshift({ c: n.replace(/(.{4})(?=.)/g, '$1-'), l: typeof l === 'number' && isFinite(l) ? l : null, t: Date.now() });
    codesPut(a);
  }
  function codesDrop(code) { var n = String(code || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); codesPut(codesGet().filter(function (x) { return x.c.toUpperCase().replace(/[^0-9A-Z]/g, '') !== n; })); }
  var P = CH.pass = {
    code: CH.sget('ch_pass'), info: null,
    norm: function (c) { return String(c || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); },
    fmt: function (c) { return P.norm(c).replace(/(.{4})(?=.)/g, '$1-'); },
    left: function () { return P.info && typeof P.info.cr === 'number' ? P.info.cr : (P.info && typeof P.info.left === 'number' ? P.info.left : null); },
    set: function (code, info) { P.code = P.fmt(code); P.info = info || null; CH.sset('ch_pass', P.code); CH.sset('ch_rm', info ? String(rmOf(info)) : ''); if (info) codesSave(P.code, P.left()); paintChip(); },
    clear: function () { if (P.code) codesDrop(P.code); P.code = ''; P.info = null; CH.sset('ch_pass', ''); CH.sset('ch_rm', ''); paintChip(); },
    codes: function () { return codesGet().filter(function (x) { return P.norm(x.c) !== P.norm(P.code); }); },
    check: function (code, bg) {   // bg: 화면 뒤에서 지금 코드의 남은 토큰을 다시 읽는 확인(refresh)
      code = P.fmt(code);
      if (P.norm(code).length !== 16) return Promise.reject({ code: 'FORMAT', message: '토큰 코드는 16자리입니다. 메일에서 받은 코드를 그대로 넣어 주세요.' });
      var my = ++SEQ, n = P.norm(code);
      if (!bg) { WANT = n; WSEQ = my; }
      return CH.call('am.pass', { pass: code }, 20000).then(function (r) {
        if (!bg && my === WSEQ) WANT = '';
        if (!r.pass) throw { code: 'PASS', message: '토큰 코드를 확인하지 못했습니다.' };
        var use = bg ? (!WANT || WANT === n) && n === P.norm(P.code) && my > DONE : my === WSEQ;
        if (use) { DONE = Math.max(DONE, my); P.set(code, r.pass); if (bg) swapHint(); }
        else if (n !== P.norm(P.code)) codesSave(code, leftOf(r.pass));   // 늦게 온 다른 코드 확인: 지금 코드는 그대로, 기억한 남은 토큰만 새로
        return r.pass;
      }, function (e) { if (!bg && my === WSEQ) WANT = ''; throw e; });
    },
    refresh: function () { if (!P.code) return Promise.resolve(null); var c0 = P.code; return P.check(c0, true).catch(function (e) { if (e && e.code === 'PASS' && !WANT && P.norm(P.code) === P.norm(c0)) P.clear(); return null; }); }
  };
  /* 지금 코드가 거의 비었고, 이 브라우저에서 쓴 다른 코드에 토큰이 더 남아 있으면 한 번 알려 줌(바꾸기는 누를 때만) */
  function swapHint() {
    var l = P.left();
    if (swapShown || l == null || l >= LOW_TOK || !P.code) return;
    var best = P.codes().filter(function (x) { return typeof x.l === 'number' && x.l >= LOW_TOK && x.l > l; }).sort(function (a, b) { return b.l - a.l; })[0];
    if (!best) return;
    swapShown = true;
    var t0 = P.norm(P.code).slice(-4), t1 = P.norm(best.c).slice(-4);
    var el = banner('<b>남은 토큰이 더 많은 코드가 이 브라우저에 있습니다</b><span>지금 쓰는 코드(끝 ' + CH.esc(t0) + ')는 남은 토큰 ' + CH.tk(l) + '개, 전에 쓴 코드(끝 ' + CH.esc(t1) + ')는 남은 토큰 ' + CH.tk(best.l) + '개입니다.</span><button class="btn btn-p btn-s" type="button" data-swap>끝 ' + CH.esc(t1) + ' 코드로 바꾸기</button>', 'wait');
    var b = el.querySelector('[data-swap]');
    if (b) b.addEventListener('click', function () {
      b.disabled = true;
      P.check(best.c).then(function () {
        banner('<b>코드를 바꿨습니다</b><span>지금 쓰는 코드 끝 ' + CH.esc(t1) + ' · 남은 토큰 ' + CH.tk(P.left()) + '개</span>', 'ok');
      }, function (e) {
        b.disabled = false;
        if (e && e.code === 'PASS') codesDrop(best.c);
        banner('<b>그 코드를 확인하지 못했습니다</b><span>' + CH.esc((e && e.message) || '잠시 뒤 다시 시도해 주세요.') + '</span>', 'bad');
      });
    });
  }
  /* 2026.11.25 대표('결제한 사람들 토큰 얼마 남았는지 가시성 좋게'): 머리 토큰 칸에 늘 '남은 토큰 N'.
     서버 답을 받기 전에는 이 브라우저가 마지막으로 본 남은 토큰을 바로 보여 주고(예전 '코드 등록됨' 대신), 답이 오면 새로 고침.
     100토큰 이상은 소수점 없이(내림), 10토큰 미만이면 붉은색과 '충전' 안내(마우스를 올리면) */
  function tokShort(x) { x = +x || 0; return x >= 100 ? Math.floor(x).toLocaleString('ko-KR') : CH.tk(x); }
  function lastLeft(code) { var n = P.norm(code), m = codesGet().filter(function (x) { return P.norm(x.c) === n; })[0]; return m && typeof m.l === 'number' ? m.l : null; }
  function paintChip() {
    var c = P.code, l = P.left();
    if (c && l == null) l = lastLeft(c);
    $$('[data-tok-chip]').forEach(function (b) {
      b.classList.toggle('has-left', !!c && l != null);
      b.classList.toggle('low', !!c && l != null && l < LOW_TOK);
      b.classList.toggle('wait', !!c && l == null);
      if (!c) { b.innerHTML = CH.ico('key') + '토큰 코드'; b.removeAttribute('title'); b.removeAttribute('aria-label'); return; }
      b.innerHTML = CH.ico('key') + '<span class="tk-lab"><span class="tk-pre">남은 </span>토큰</span><b>' + (l != null ? tokShort(l) : '<span class="tk-dots"></span>') + '</b>';
      var t = '남은 토큰 ' + (l != null ? CH.tk(l) : '확인 중') + ' · 지금 쓰는 코드 끝 ' + P.norm(c).slice(-4) + (l != null && l < LOW_TOK ? ' · 토큰이 얼마 남지 않았습니다. 눌러서 충전하거나 다른 코드를 넣으세요.' : ' · 눌러서 충전 · 코드 바꾸기');
      b.title = t; b.setAttribute('aria-label', t);
    });
    document.documentElement.classList.toggle('tok-on', !!c);
    fitHd();
  }
  /* 머리 오른쪽(토큰 충전 · 남은 토큰)이 길어져 위 메뉴가 넘치면 그 폭에서는 메뉴를 접고 메뉴 단추로(좁은 노트북 · 큰 숫자) */
  var fitT = 0;
  function fitHd() {
    var R = document.documentElement, nv = $('.hd .nav');
    if (!nv) return;
    R.classList.remove('hd-tight');
    if (getComputedStyle(nv).display === 'none') return;
    var nr = nv.getBoundingClientRect(), a = nv.lastElementChild;
    if (nv.scrollWidth > nv.clientWidth + 1 || (a && a.getBoundingClientRect().right > nr.right + 1)) R.classList.add('hd-tight');
  }
  CH.fitHd = fitHd;
  window.addEventListener('resize', function () { if (fitT) cancelAnimationFrame(fitT); fitT = requestAnimationFrame(function () { fitT = 0; fitHd(); }); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitHd(); });
  CH.paintChip = paintChip;

  /* ---------- 서버 정보(결제 준비 · 상품) ---------- */
  CH.info = CH.ssget('ch_info');
  if (CH.info && Date.now() - (CH.info._at || 0) > 30 * 60 * 1000) CH.info = null;
  CH.infoP = CH.info ? Promise.resolve(CH.info) : CH.call('am.passinfo', {}, 20000).then(function (r) {
    if (r && Array.isArray(r.products)) r.products.forEach(function (p) { if (p && typeof p === 'object' && !(r.credit && r.credit.tok)) { p.cr = toTok(p.cr); p.base = toTok(p.base); } });
    r._at = Date.now(); CH.info = r; CH.ssset('ch_info', r); return r;
  }).catch(function () { return null; });
  CH.payReady = function () { var p = CH.info && CH.info.pay; return !!(p && p.ready && p.clientKey && server.state !== 'off'); };
  /* 엔진 서버에서 바로 결제가 켜져 있으면 '메일로 코드 받기' 안내를 '결제 즉시 코드 열림'으로 바꿈 */
  function payCopy() {
    if (!CH.payReady()) return;
    $$('[data-pv]').forEach(function (el) { el.hidden = el.getAttribute('data-pv') !== 'd'; });
  }
  CH.infoP.then(payCopy);

  /* ---------- 충전 창 ---------- */
  var PK = CFG.packs || [];
  function packs() {   // 바로 결제(서버 발급)일 때는 서버가 실제로 발급하는 토큰 수를 보여 줌
    if (!CH.payReady() || !Array.isArray(CH.info.products)) return PK;
    return PK.map(function (p) { var s = CH.info.products.filter(function (x) { return x.id === p.id; })[0]; return s ? Object.assign({}, p, { tok: +s.cr || p.tok, base: +s.base || p.base, price: +s.price || p.price }) : p; });
  }
  function shopUrl(p) { return String(CFG.shop || '').replace('%s', encodeURIComponent(p.idx)) + (CFG.utm ? '&' + CFG.utm : ''); }
  CH.shopUrl = shopUrl;
  function recPack(need, list) {
    list = list || packs();
    if (!need) return list.filter(function (p) { return p.best; })[0] || list[0];
    var fit = list.filter(function (p) { return p.tok >= need * 1.15; });
    return fit[0] || list[list.length - 1];
  }
  CH.recPack = recPack;
  var MAIL_RE = /^[^\s@]{1,64}@[A-Za-z0-9.\-]{1,120}\.[A-Za-z]{2,}$/;
  function tossSdk() {
    if (window.TossPayments) return Promise.resolve(window.TossPayments);
    return new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = 'https://js.tosspayments.com/v2/standard';
      s.onload = function () { if (window.TossPayments) ok(window.TossPayments); else no(new Error('결제 창을 불러오지 못했습니다.')); };
      s.onerror = function () { no(new Error('결제 창을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.')); };
      document.head.appendChild(s);
    });
  }
  function payErr(e) { var c = e && e.code; if (c === 'USER_CANCEL' || c === 'PAY_PROCESS_CANCELED') return '결제를 취소했습니다. 결제는 되지 않았습니다.'; return (e && e.message) || '결제 창을 열지 못했습니다. 잠시 뒤 다시 시도해 주세요.'; }
  var box = null, lastFocus = null, onDone = null;
  function close() { if (!box) return; box.remove(); box = null; document.body.style.overflow = ''; document.removeEventListener('keydown', onKey, true); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function onKey(e) {
    if (!box) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    var f = $$('a[href], button:not([disabled]), input:not([disabled])', box).filter(function (el) { return el.offsetParent !== null; });
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
  /* opt: { need, recNeed, needText, title, focusCode, pick, intent, done(pass) } */
  var PK_OLD = { h2: 'h5', h3: 'h6', h4: 'h7' };   // 2026.11.22 예전 칸 번호(서버에서 legacy)로 연 충전 창은 같은 이름의 새 칸으로
  CH.buy = function (opt) {
    opt = opt || {};
    if (opt.pick && PK_OLD[opt.pick]) opt.pick = PK_OLD[opt.pick];
    close();
    lastFocus = document.activeElement; onDone = opt.done || null;
    var direct = CH.payReady(), list = packs(), t0 = Date.now(), need = Math.max(0, +opt.need || 0), humI = /^(plan|hum|ckhum)$/.test(opt.intent || '');   // 11.22 다듬기(휴머나이징)로 연 충전 창
    var rec = (opt.pick && list.filter(function (x) { return x.id === opt.pick; })[0]) || recPack(opt.recNeed || opt.need || 0, list);
    var mail0 = CH.sget('ch_mail'), tail = P.code ? P.norm(P.code).slice(-4) : '';
    box = document.createElement('div');
    box.className = 'modal'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'buyT');
    var offNote = server.state === 'off' ? '<p class="fine">지금은 엔진 서버와 연결되지 않아 이 화면에서 코드를 확인할 수 없습니다. 잠시 뒤 다시 열어 주세요.</p>' : '';
    var payPart = direct ?
      '<div class="pay-form">' +
        '<label class="fld"><span>코드를 받을 이메일</span><input id="payMail" type="email" inputmode="email" autocomplete="email" spellcheck="false" maxlength="120" placeholder="name@example.com" value="' + CH.esc(mail0) + '"></label>' +
        (P.code ? '<label class="chk"><input id="payTop" type="checkbox" checked><span>지금 쓰는 코드(끝 ' + CH.esc(tail) + ')에 토큰 더하기</span></label>' : '') +
        '<label class="chk"><input id="payAgree" type="checkbox"><span><b>(필수)</b> 상품과 결제 금액을 확인했고, <a href="' + CH.url('terms') + '#refund" target="_blank" rel="noopener">이용약관</a>에 동의합니다.</span></label>' +
        '<input id="payHp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">' +
        '<button class="btn btn-p btn-lg btn-block" type="button" data-pay></button>' +
        '<p class="code-msg" data-pay-msg role="status"></p>' +
        '<div class="flow2">' + CH.ico('lock') + '<b>성균관컨설팅 안전결제</b><span>토스페이먼츠 · 카드 · 간편결제</span></div>' +
        '<p class="fine">결제가 끝나면 이 화면으로 돌아와 <b>토큰 코드가 바로 열리고</b>, 넣어 둔 글로 하던 일을 이어서 합니다. 코드는 적어 주신 이메일로도 보내 드립니다. 영수증과 카드 명세서에는 성균관컨설팅으로 표시되며, 카피휴먼은 카드 번호 같은 결제 정보를 받지 않습니다.</p>' +
        '<p class="fine"><a href="#" data-shop target="_blank" rel="noopener">성균관컨설팅 결제 페이지에서 결제하기</a>(계좌이체 · 세금계산서도 됩니다. 결제가 확인되면 바로 메일로 코드가 갑니다)</p>' +
      '</div>' :
      '<a class="btn btn-p btn-lg btn-block" data-go target="_blank" rel="noopener" href="#"></a>' +
      '<div class="flow2">' + CH.ico('lock') + '<b>성균관컨설팅 안전결제</b><span>회원가입 없이 · 카드 · 토스페이 · 계좌이체</span></div>' +
      '<p class="fine buy-auto">' + CH.ico('check') + '<span>결제 완료 후 토큰이 자동 충전되어 바로 이용할 수 있습니다.</span></p>';   // 11.23 21:24 대표: 1 · 2 · 3 단계와 긴 결제 안내 문단을 빼고 이 한 줄만
    box.innerHTML = '<div class="modal-in"><button class="modal-x" type="button" aria-label="닫기">×</button>' +
      '<div class="stack"><span class="eyebrow">토큰 충전</span><h2 id="buyT">' + CH.esc(opt.title || '월 구독 없이, 한 번만 충전하세요') + '</h2>' +
      '<p class="muted small">충전 후 바로 시작하세요. 반복할수록 AI 작성률을 극한으로 낮출 수 있습니다.</p></div>' +   // 11.23 21:24 대표 문구(예전: 내 문서 AI 작성률 낮추기. 반복할수록 AI 작성률은 더 낮아집니다.)
      (opt.needText ? '<div class="need">' + opt.needText + '</div>' : '') +
      '<fieldset class="packs" style="border:0;padding:0;margin:0"><legend class="sr">충전할 토큰</legend>' + list.map(function (p) {
        var times = need > 0 ? Math.floor(p.tok / need) : 0;
        return '<label class="pk' + (p.best ? ' best' : '') + (p.top ? ' top' : '') + '"><input type="radio" name="pk" value="' + p.id + '"' + (p.id === rec.id ? ' checked' : '') + '>' +
          '<span class="pk-top"><b>' + CH.esc(p.name) + '</b>' + (p.badge ? '<span class="badge' + (p.best ? '' : ' soft') + '">' + CH.esc(p.badge) + '</span>' : '') + '</span>' +
          '<span class="pk-tok">' + CH.n(p.tok) + '토큰' + (p.tok > p.base ? '<small>+' + CH.n(p.tok - p.base) + ' 더</small>' : '') + '</span>' +
          '<span class="pk-price">' + CH.n(p.price) + '원' + (p.refPrice && CH_STRIKE ? '<s title="정가"><span class="sr">정가 </span>' + CH.n(p.refPrice) + '원</s>' : '') + (p.per ? '<small>토큰당 ' + CH.esc(p.per) + '원</small>' : '') + '</span>' +
          (p.save ? '<span class="pk-save">' + CH.esc(p.refName || '') + ' 대비 이용 단가 ' + (p.saveTx || p.save + '%') + ' 절감</span>' : '') +
          '<span class="pk-who">' + CH.esc(p.who) + '</span>' +
          (need > 0 && !opt.pick && (humI ? (times < 1 || p.save) : times >= 1) ? '<span class="pk-fit' + (times < 1 ? ' no' : '') + '">' + (times >= 1 && p.id === rec.id ? CH.ico('check') + (humI ? '' : '이 글에 맞음 · ') : '') + (humI ? (times < 1 ? '이 글의 AI 작성률을 낮추기엔 부족해요' : '내 문서 AI 작성률 극한으로 낮추기') : '이 작업 약 ' + CH.n(times) + '번') + '</span>' : '') + '</label>';   // 11.22 대표 문구(다듬기: 모자람 · 프로 · 맥스만 '내 문서 AI 작성률 극한으로 낮추기'. 21:41 몇 회 반복은 빼고 라이트 · 플러스는 이 줄 없음, 전체 결과는 그대로)
      }).join('') + '</fieldset>' + '<p class="fine pk-note">반복할수록 AI 작성률을 극한까지 낮출 수 있습니다.</p>' + payPart +   // 11.23 21:24 대표: 줄 그은 금액 안내 대신(줄 그은 금액의 뜻은 금액에 마우스를 올리면 · 화면 읽기 프로그램, 요금 페이지에 그대로)
      '<div class="code-box"><label for="codeIn"><b>받은 토큰 코드 넣기</b></label><div class="code-row"><input id="codeIn" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" placeholder="XXXX-XXXX-XXXX-XXXX" value="' + CH.esc(P.code) + '"><button class="btn btn-d" type="button" data-code>코드 넣기</button></div>' +
      '<p class="code-msg" data-code-msg role="status">' + (P.code ? (P.left() != null ? '' : '이 브라우저에 저장된 코드가 있습니다. 남은 토큰을 확인하려면 코드 넣기를 누르세요.') : '코드는 이 브라우저에만 저장됩니다. 다른 기기에서는 코드를 다시 넣어 주세요.') + '</p>' +
      (P.code && P.left() != null ? '<p class="code-now">지금 쓰는 코드 <b>끝 ' + CH.esc(P.norm(P.code).slice(-4)) + '</b> · 남은 토큰 <b>' + CH.tk(P.left()) + '</b></p>' : '') +
      (P.codes().length ? '<div class="code-alts"><span class="code-alts-h">이 브라우저에서 쓴 다른 코드</span>' + P.codes().slice(0, 4).map(function (x) {
        return '<button class="code-alt" type="button" data-alt="' + CH.esc(x.c) + '"><span>끝 <b>' + CH.esc(P.norm(x.c).slice(-4)) + '</b>' + (typeof x.l === 'number' ? ' · 남은 토큰 ' + CH.tk(x.l) : '') + '</span><span class="code-alt-go">이 코드로 바꾸기</span></button>';
      }).join('') + '</div>' : '') + '</div>' + offNote +
      '<p class="fine"><a href="' + CH.url('terms') + '#refund">이용약관</a> · 문의 ' + CH.esc(CFG.mail || '') + '</p></div>';   // 11.23 21:24 대표: '처리하지 못한 요청은 …' 줄 삭제(약관에는 그대로)
    document.body.appendChild(box);
    document.body.style.overflow = 'hidden';
    var ci = $('#codeIn', box), cm = $('[data-code-msg]', box);
    function cur() { var v = ($('input[name=pk]:checked', box) || {}).value; return list.filter(function (x) { return x.id === v; })[0] || rec; }
    function paint() {
      var p = cur(), go = $('[data-go]', box), pay = $('[data-pay]', box), sh = $('[data-shop]', box);
      if (go) { go.href = shopUrl(p); go.innerHTML = CH.ico('lock') + '<span><span class="go-pk">' + CH.esc(p.name) + ' ' + CH.n(p.tok) + '토큰 · </span>' + CH.n(p.price) + '원 결제하기</span>'; }
      if (pay) pay.innerHTML = '<span><span class="go-pk">' + CH.esc(p.name) + ' ' + CH.n(p.tok) + '토큰 · </span>' + CH.n(p.price) + '원 결제하고 바로 코드 받기</span>';
      if (sh) sh.href = shopUrl(p);
    }
    paint();
    box.addEventListener('change', function (e) { if (e.target.name === 'pk') paint(); });
    var go = $('[data-go]', box);
    if (go) go.addEventListener('click', function () {
      var v = cur().id;
      kickStart(v, opt.intent);
      if (window.gtag) try { window.gtag('event', 'begin_checkout', { items: [{ item_id: v }] }); } catch (e) { /* 무시 */ }
      setTimeout(function () { cm.className = 'code-msg'; cm.textContent = KICK_MSG; ci.focus(); }, 400);
    });
    var shB = $('[data-shop]', box);
    if (shB) shB.addEventListener('click', function () { kickStart(cur().id, opt.intent); });
    var payB = $('[data-pay]', box);
    if (payB) payB.addEventListener('click', function () {
      var pm = $('[data-pay-msg]', box), mail = String(($('#payMail', box) || {}).value || '').trim(), p = cur();
      function say(t, ok) { pm.className = 'code-msg' + (ok ? ' ok' : ' bad'); pm.textContent = t; }
      if (!MAIL_RE.test(mail)) { say('코드를 받을 이메일을 확인해 주세요.'); $('#payMail', box).focus(); return; }
      if (!$('#payAgree', box).checked) { say('결제 전 확인 항목에 동의해 주세요.'); $('#payAgree', box).focus(); return; }
      CH.sset('ch_mail', mail); payB.disabled = true; say('결제 창을 준비하는 중…', true);
      var top = $('#payTop', box), to = top && top.checked ? P.code : '', hold = Math.max(0, 2800 - (Date.now() - t0));
      if (window.gtag) try { window.gtag('event', 'begin_checkout', { items: [{ item_id: p.id }], method: 'direct' }); } catch (e) { /* 무시 */ }
      new Promise(function (ok) { setTimeout(ok, hold); }).then(function () {
        return CH.call('am.buy', { product: p.id, to: to, contact: mail, agree: 1, pay: 1, hp: ($('#payHp', box) || {}).value || '', ms: Date.now() - t0, src: location.pathname }, 30000);
      }).then(function (r) {
        if (!r || !r.pay || !r.pay.payOrderId) throw { message: '결제 창을 열지 못했습니다. 아래 성균관컨설팅 결제 페이지에서 결제해 주세요.' };
        CH.ssset('ch_pay', { oid: r.pay.payOrderId, id: r.id, prod: p.id, intent: opt.intent || '', topup: !!r.topup, at: Date.now() });
        var base = location.origin + location.pathname, req = { orderId: r.pay.payOrderId, orderName: r.pay.orderName, successUrl: base + '?pay=ok', failUrl: base + '?pay=fail', customerEmail: mail };
        return tossSdk().then(function (TP) {
          var tp = TP(CH.info.pay.clientKey);
          if (CH.info.pay.mode === 'widget') {
            var w = tp.widgets({ customerKey: TP.ANONYMOUS }), wrap = $('.pay-form', box);
            wrap.innerHTML = '<div id="payMethods"></div><div id="payAgreeW"></div><button class="btn btn-p btn-lg btn-block" type="button" id="payGo">' + CH.n(r.pay.amount) + '원 결제하기</button><p class="code-msg" role="status"></p>';
            return w.setAmount({ currency: 'KRW', value: r.pay.amount }).then(function () { return Promise.all([w.renderPaymentMethods({ selector: '#payMethods', variantKey: 'DEFAULT' }), w.renderAgreement({ selector: '#payAgreeW', variantKey: 'AGREEMENT' })]); }).then(function () {
              var g = $('#payGo', box), m2 = $('.pay-form .code-msg', box);
              g.addEventListener('click', function () { g.disabled = true; Promise.resolve(w.requestPayment(req)).catch(function (e) { g.disabled = false; m2.className = 'code-msg bad'; m2.textContent = payErr(e); }); });
            });
          }
          var pay = tp.payment({ customerKey: 'ch_' + CH.cid().replace(/[^A-Za-z0-9]/g, '').slice(0, 30) });
          return pay.requestPayment(Object.assign({ method: 'CARD', amount: { currency: 'KRW', value: r.pay.amount }, card: { useEscrow: false, flowMode: 'DEFAULT', useCardPoint: false, useAppCardOnly: false } }, req));
        });
      }).catch(function (e) { payB.disabled = false; say(payErr(e)); });
    });
    function submitCode() {
      var b = $('[data-code]', box); b.disabled = true; cm.className = 'code-msg'; cm.textContent = '코드를 확인하는 중…';
      P.check(ci.value).then(function (info) {
        var l = P.left();
        cm.className = 'code-msg ok'; cm.textContent = '코드를 넣었습니다.' + (l != null ? ' 남은 토큰 ' + CH.tk(l) + '개.' : '');
        var cb = onDone; setTimeout(function () { close(); if (cb) cb(info); }, 700);
      }).catch(function (e) {
        cm.className = 'code-msg bad';
        cm.textContent = e && e.code === 'OFF' ? '지금은 엔진 서버와 연결되지 않아 코드를 확인하지 못했습니다. 잠시 뒤 다시 시도해 주세요.' : (e && e.message) || '토큰 코드를 확인해 주세요.';
      }).then(function () { b.disabled = false; });
    }
    $('[data-code]', box).addEventListener('click', submitCode);
    $$('[data-alt]', box).forEach(function (b) { b.addEventListener('click', function () { ci.value = P.fmt(b.getAttribute('data-alt')); submitCode(); }); });
    ci.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submitCode(); } });
    ci.addEventListener('input', function () { var v = P.fmt(ci.value); if (v !== ci.value) ci.value = v; });
    $('.modal-x', box).addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', onKey, true);
    setTimeout(function () { if (opt.focusCode) ci.focus(); else { var c = $('input[name=pk]:checked', box); if (c) c.focus(); } }, 60);
  };
  CH.closeBuy = close;

  /* ---------- 결제 확인 앞당기기(성균관컨설팅 결제 페이지로 결제할 때) ----------
     결제 단추를 누르면 서버에 '결제 페이지를 열었다'(am.ordpoke from 'open')를 알리고(서버가 지켜보기 방식이면 20분 동안 1분마다 확인),
     그 뒤 20분 동안 30초마다, 그리고 이 화면으로 돌아오는 순간 '지금 주문을 확인해 달라'(am.ordpoke from 'wait')고 알립니다.
     서버(AM주문.gs 1.1.x)가 잠금 · 3초 간격으로 묶어 확인하고 결제가 끝난 주문에 코드 메일을 보냅니다. am.ordpoke 가 없는 서버면(NO_ACTION)
     CH서버.gs 의 am.orderkick(20초 간격)으로 바꿔 부릅니다. 서버의 예약 확인은 그대로라서 이 화면을 닫아도 코드 메일은 갑니다. 새 코드를 넣으면 멈춥니다. */
  var KICK = { win: 20 * 60 * 1000, gap: 30000, min: 15000, first: 20000, soon: 21000 };
  var KICK_MSG = '결제를 마치고 이 화면으로 돌아오면 바로 확인해 메일로 16자리 코드를 보냅니다(보통 1분 안). 받은 코드를 여기에 넣으면 넣어 둔 글로 바로 이어서 진행합니다.';
  var KICK_BACK = '결제를 확인하고 있습니다. 결제가 끝났다면 곧 메일로 16자리 코드가 갑니다(보내는 이름 ‘카피휴먼’, 안 보이면 스팸함도 확인해 주세요). 받은 코드를 여기에 넣어 주세요.';
  var kickT = 0, kickLast = 0, kickBusy = false, kickAct = 'am.ordpoke';
  function kickLive() {
    var b = CH.ssget('ch_buy');
    if (!b || !b.at || Date.now() - b.at > KICK.win || !CFG.api) return false;
    return !(P.code && typeof b.code0 === 'string' && P.code !== b.code0);   // 받은 새 코드를 넣었으면 그만
  }
  function kickLater(ms) { if (kickT) clearTimeout(kickT); kickT = setTimeout(function () { kickT = 0; kickNow(); }, Math.max(0, ms)); }
  /* CH.call 을 쓰지 않음: 잠깐의 연결 끊김(돌아온 직후 등)으로 엔진 연결 상태를 '꺼짐'으로 바꾸지 않게 */
  function kickPost(body) {
    var ctl = 'AbortController' in window ? new AbortController() : null, tm = ctl ? setTimeout(function () { ctl.abort(); }, 30000) : 0;
    return fetch(CFG.api, { method: 'POST', body: JSON.stringify(Object.assign({ _o: CFG.origin || location.hostname, cid: CH.cid() }, body)), signal: ctl ? ctl.signal : undefined, redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (j) { return j || {}; }, function () { return {}; })
      .then(function (j) { if (tm) clearTimeout(tm); return j; });
  }
  function kickNow() {
    if (kickBusy || !kickLive()) return;
    var since = Date.now() - kickLast;
    if (since < KICK.min) { kickLater(KICK.min - since); return; }
    kickBusy = true; kickLast = Date.now();
    var act = kickAct;
    kickPost(act === 'am.ordpoke' ? { action: act, from: 'wait' } : { action: act }).then(function (j) {
      kickBusy = false;
      if (j.code === 'NO_ACTION' && act === 'am.ordpoke') { kickAct = 'am.orderkick'; kickLast = 0; kickNow(); return; }
      if (kickLive()) kickLater(j.soon ? KICK.soon : KICK.gap);
    });
  }
  function kickStart(pack, intent) {
    CH.ssset('ch_buy', { pack: pack, at: Date.now(), intent: intent || '', code0: P.code || '' });
    if (CFG.api) kickPost({ action: 'am.ordpoke', from: 'open' });
    kickLater(KICK.first);
  }
  function kickBack() {
    if (document.visibilityState === 'hidden' || !kickLive()) return;
    kickNow();
    var m = box && $('[data-code-msg]', box);
    if (m && m.textContent === KICK_MSG) m.textContent = KICK_BACK;
  }
  document.addEventListener('visibilitychange', kickBack);
  window.addEventListener('focus', kickBack);
  window.addEventListener('pageshow', kickBack);
  if (kickLive()) kickLater(1500);   // 결제 창을 연 뒤 이 화면을 새로 고쳤거나 다시 열었을 때 이어서

  /* ---------- 결제하고 돌아왔을 때(바로 결제) ---------- */
  var Q = {}; try { new URLSearchParams(location.search).forEach(function (v, k) { Q[k] = v; }); } catch (e) { Q = {}; }
  function cleanUrl() { try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* 그대로 */ } }
  function banner(html, kind) {
    var el = document.getElementById('payBanner');
    if (!el) { el = document.createElement('div'); el.id = 'payBanner'; el.className = 'pay-banner'; el.setAttribute('role', 'status'); var m = document.getElementById('main'); (m || document.body).insertBefore(el, (m || document.body).firstChild); }
    el.className = 'pay-banner' + (kind ? ' ' + kind : ''); el.innerHTML = '<div class="wrap">' + html + '</div>';
    return el;
  }
  CH.payResult = null;
  if (Q.pay === 'ok' && Q.paymentKey && Q.orderId) {
    var pend = CH.ssget('ch_pay') || {};
    banner('<b>결제를 확인하는 중입니다</b><span>토스페이먼츠 승인 결과를 확인한 뒤 토큰 코드를 바로 열어 드립니다. 이 화면을 닫지 마세요.</span>', 'wait');
    CH.payResult = CH.call('am.payok', { paymentKey: Q.paymentKey, orderId: Q.orderId, amount: Q.amount }, 60000).then(function (r) {
      cleanUrl(); CH.ssset('ch_pay', null);
      if (r.waiting) { banner('<b>입금을 기다리고 있습니다</b><span>' + CH.esc(r.name || '') + ' · ' + CH.n(r.price) + '원 · 계좌 ' + CH.esc(r.account || '') + (r.due ? ' · ' + CH.esc(r.due) + '까지' : '') + '. 입금이 확인되면 ' + (r.topup ? '지금 코드에 토큰을 더해 드립니다.' : '토큰 코드를 메일로 보내 드립니다.') + '</span>', 'wait'); return { ok: false }; }
      if (r.topup) return P.refresh().then(function () { banner('<b>충전이 끝났습니다</b><span>지금 코드에 토큰을 더했습니다.' + (P.left() != null ? ' 남은 토큰 ' + CH.tk(P.left()) + '개.' : '') + '</span>', 'ok'); return { ok: true, intent: pend.intent }; });
      if (!r.code) { banner('<b>이미 결제가 끝난 주문입니다</b><span>' + CH.esc(r.message || '토큰 코드는 주문할 때 적은 이메일로 보냈습니다.') + '</span>', 'ok'); return { ok: false }; }
      P.set(r.code);
      banner('<b>결제가 끝났습니다. 토큰 코드가 열렸습니다</b><span class="mono">' + CH.esc(P.code) + '</span><button class="btn btn-g btn-s" type="button" data-copy-code>코드 복사</button><span>' + (r.mailed ? '적어 주신 이메일' + (r.to ? '(' + CH.esc(r.to) + ')' : '') + '로도 보냈습니다. ' : '') + '이 브라우저에 저장했으니 바로 이어서 쓰세요.</span>', 'ok');
      var cb = document.querySelector('[data-copy-code]'); if (cb) cb.addEventListener('click', function () { CH.copy(P.code); });
      if (window.gtag) try { window.gtag('event', 'purchase', { transaction_id: Q.orderId, value: +Q.amount || 0, currency: 'KRW' }); } catch (e) { /* 무시 */ }
      return P.refresh().then(function () { return { ok: true, intent: pend.intent, code: r.code }; });
    }).catch(function (e) {
      cleanUrl();
      banner('<b>결제를 확인하지 못했어요</b><span>' + CH.esc((e && e.message) || '잠시 뒤 다시 시도해 주세요.') + ' 결제가 되었는데 코드가 열리지 않으면 주문 번호(' + CH.esc(String(Q.orderId || '').slice(0, 12)) + ')와 함께 ' + CH.esc(CFG.mail || '') + '로 알려 주세요.</span>', 'bad');
      return { ok: false };
    });
  } else if (Q.pay === 'fail') {
    cleanUrl();
    banner('<b>' + (Q.code === 'PAY_PROCESS_CANCELED' || Q.code === 'USER_CANCEL' ? '결제를 취소했습니다' : '결제가 끝나지 않았습니다') + '</b><span>결제는 되지 않았습니다. 넣어 둔 글은 그대로 있으니 다시 시도해 주세요.</span>', 'bad');
  }

  /* 주소 */
  CH.url = function (key) { var map = CFG.urls || {}; return root + (map[key] != null ? map[key] : key + '/'); };

  /* ---------- 머리 · 메뉴 ---------- */
  var mb = $('#menuBtn'), mn = $('#mnav'), hd = $('.hd');
  if (mb && mn) {
    mb.addEventListener('click', function () {
      var on = !mn.classList.contains('on');
      if (on && hd) document.documentElement.style.setProperty('--hd-bottom', Math.round(hd.getBoundingClientRect().bottom) + 'px');
      mn.classList.toggle('on', on); mb.setAttribute('aria-expanded', on ? 'true' : 'false');
      document.body.style.overflow = on ? 'hidden' : '';
    });
    mn.addEventListener('click', function (e) { if (e.target.closest('a')) { mn.classList.remove('on'); mb.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; } });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tok-chip], [data-open-buy], [data-open-code]');
    if (!t) return;
    e.preventDefault();
    var code = t.hasAttribute('data-tok-chip') || t.hasAttribute('data-open-code');
    CH.buy({ focusCode: code, title: t.hasAttribute('data-open-code') ? '받은 토큰 코드 넣기' : code ? 'AI 작성률 낮추기 · 토큰 충전' : null, pick: t.getAttribute('data-pack') || null });
  });
  paintChip();
  /* 2026.11.25 남은 토큰은 모든 페이지에서 새로 읽음(예전: 도구가 있는 페이지만). 다른 창 · 앱에서 돌아오면 30초에 한 번까지 다시 */
  var lastRef = Date.now();
  /* 2026.11.25 대표('뭐가 됐든 메일로 온 링크로 들어가면 그 토큰으로 적용'): 메일 단추 주소의 코드(?code= · ?pass=)는 어느 페이지든
     저장된 예전 코드보다 먼저 넣고 그 코드만 읽음(글 검사 도구가 있는 페이지는 도구가 주소를 지움). 결제하고 돌아온 주소(?pay=)는 건드리지 않음 */
  try {
    var q0 = new URLSearchParams(location.search), qc0 = P.norm(q0.get('code') || q0.get('pass'));
    if (/^[2-9A-HJ-NP-Z]{16}$/.test(qc0) && !Q.pay) {
      if (P.norm(P.code) !== qc0) P.set(qc0);
      if (!document.querySelector('[data-tool]')) { q0.delete('code'); q0.delete('pass'); var r0 = q0.toString(); history.replaceState(null, '', location.pathname + (r0 ? '?' + r0 : '') + location.hash); }
    }
  } catch (eQ0) { /* 주소 그대로 */ }
  if (P.code) P.refresh();
  window.addEventListener('focus', function () { if (!P.code || Date.now() - lastRef < 30000) return; lastRef = Date.now(); P.refresh(); });

  /* ---------- 패턴 예시 바꾸기 ---------- */
  $$('[data-pat]').forEach(function (el) {
    var ex = $('.pat-ex', el), bs = $$('.switch button', el);
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        bs.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        ex.innerHTML = el.querySelector('template[data-v="' + b.getAttribute('data-v') + '"]').innerHTML;
        ex.classList.remove('swap'); void ex.offsetWidth; ex.classList.add('swap');
      });
    });
  });

  /* ---------- 토큰 계산기 ---------- */
  $$('[data-calc]').forEach(function (el) {
    var r = $('input[type=range]', el), cd = $('#calcDet', el), ch = $('#calcHum', el), o = $('.calc-out', el), lab = $('[data-chars]', el);
    function paint() {
      var n = +r.value, d = cd.checked ? CH.cost('unit', n, true) : 0, h = ch.checked ? CH.cost('pro', n, true) : 0, s = Math.round((d + h) * 10) / 10, p = recPack(s);
      lab.textContent = CH.n(n) + '자';
      o.innerHTML = '<div class="row"><span>AI 작성률 전체 결과</span><b>' + (cd.checked ? CH.tk(d) + '토큰' : '빼기') + '</b></div>' +
        '<div class="row"><span>AI 휴머나이징</span><b>' + (ch.checked ? CH.tk(h) + '토큰' : '빼기') + '</b></div>' +
        '<div class="row sum"><span>합계</span><b>' + CH.tk(s) + '토큰</b></div>' +
        '<div class="row"><span>맞는 충전</span><b>' + CH.esc(p.name) + ' ' + CH.n(p.tok) + '토큰(' + CH.n(p.price) + '원)</b></div>';
    }
    [r, cd, ch].forEach(function (x) { x.addEventListener('input', paint); x.addEventListener('change', paint); });
    $$('.presets button', el).forEach(function (b) { b.addEventListener('click', function () { r.value = b.getAttribute('data-n'); paint(); }); });
    paint();
  });

  /* ---------- 움직임: 스크롤하면 나타나기 · 숫자 올리기 · 형광펜 표시 ---------- */
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var IO = 'IntersectionObserver' in window;
  CH.reduced = RM;
  CH.countUp = function (el, to, dec, ms) {   // 0에서 to까지(소수 dec자리)
    if (RM || !window.requestAnimationFrame) { el.textContent = to.toFixed(dec); return; }
    var t0 = null; ms = ms || 1100;
    function f(ts) { if (t0 === null) t0 = ts; var p = Math.min(1, (ts - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = (to * e).toFixed(dec); if (p < 1) requestAnimationFrame(f); }
    requestAnimationFrame(f);
  };
  CH.sweep = function (scope, delay) {   // 표시된 문장을 형광펜이 지나가듯 차례로 칠함
    var ss = $$('.s-hi, .s-mid, .s-low, .s-new', scope);
    if (!ss.length || RM) return;
    scope.classList.add('sweep');
    var step = Math.max(35, Math.min(160, 2400 / ss.length));
    ss.forEach(function (s, k) { setTimeout(function () { s.classList.add('on'); }, (delay || 250) + k * step); });
  };
  if (IO && !RM) {
    var revealSel = '.sec .sec-h, .stats .stat, .steps > li, .pats .pat, .plans .plan, .grid3 > .card, .grid4 > .card, .grid2 > .card, .feature .txt, .feature .sheet, .faq, .expert, .calc, .cta-band .wrap > *, .statement .wrap > :not(.spec), .spec li, .hero-strip li';
    var rioSeen = false;
    var rio = new IntersectionObserver(function (es) {
      rioSeen = true;
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); rio.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    setTimeout(function () { if (!rioSeen) $$('.rv').forEach(function (el) { el.classList.add('in'); }); }, 2500);   // 그리기를 멈춘 화면(미리보기 · 일부 앱)에서도 내용이 보이게
    $$(revealSel).forEach(function (el) {
      if ((el.closest('.hero') && !el.closest('.hero-strip')) || el.closest('.out-wrap')) return;
      var sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
      el.style.setProperty('--d', Math.min(sib, 5) * 70 + 'ms');
      el.classList.add('rv'); rio.observe(el);
    });
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        var el = en.target;
        if (el.hasAttribute('data-count')) CH.countUp(el, parseFloat(el.getAttribute('data-count')), +(el.getAttribute('data-dec') || 0), 1300);
        if (el.hasAttribute('data-hl')) CH.sweep(el, 300);
      });
    }, { threshold: 0.35 });
    /* 숫자가 적힌 통계만 셈(검사 칸 글자 수 표시 data-count는 값이 비어 있어 건드리지 않음) */
    $$('[data-count]:not([data-count=""])').forEach(function (el) { el.textContent = (0).toFixed(+(el.getAttribute('data-dec') || 0)); cio.observe(el); });
    $$('[data-hl]').forEach(function (el) { if ($$('.s-hi, .s-mid, .s-low, .s-new', el).length) { el.classList.add('sweep'); cio.observe(el); } });
  }

  /* 같은 쪽 검사 칸(#check)으로 가는 단추: 부드럽게 내려가고, 넓은 화면에서는 글 칸에 바로 쓸 수 있게 */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#check"]');
    var t = document.getElementById('check');
    if (!a || !t) return;
    e.preventDefault();
    var y = t.getBoundingClientRect().top + window.scrollY - 84;
    window.scrollTo({ top: Math.max(0, y), behavior: RM ? 'auto' : 'smooth' });
    try { history.replaceState(null, '', '#check'); } catch (e2) { /* 그대로 */ }
    var ta = $('textarea', t);
    if (ta && window.matchMedia && window.matchMedia('(pointer: fine)').matches) setTimeout(function () { ta.focus({ preventScroll: true }); }, RM ? 0 : 650);
  });

  /* ---------- 아래 고정 단추 ---------- */
  var dock = $('.dock'), tool = $('[data-tool]');
  if (dock && tool && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (en) { dock.classList.toggle('on', !en.isIntersecting && window.scrollY > 300); }); }, { threshold: 0 }).observe(tool);
  } else if (dock) {
    var onScroll = function () { dock.classList.toggle('on', window.scrollY > 420); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }
})();

/* 2026.11.25 대표 '충전하기 단추를 누르지 않아도 큰 칸 안 아무 데나 눌러도 들어가지게': 요금 칸(.plan)은 칸 안 어디를 눌러도
   그 칸의 충전 단추를 누른 것과 같게. 충전 창 안의 고르기 칸은 지금처럼 고르기만(창 · 폼 · label 안은 건드리지 않음) */
(function () {
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var card = t.closest('.plan'); if (!card) return;
    if (t.closest('a[href], button, input, label, select, textarea, summary, [role=button]')) return;
    if (card.closest('dialog, [role=dialog], form')) return;
    try { if (String(window.getSelection ? window.getSelection() : '').length) return; } catch (x) {}
    var go = card.querySelector('[data-open-buy], a.btn[href], button.btn'); if (!go) return;
    e.preventDefault(); go.click();
  });
})();

/* 실시간 현황판 신호(2026.11.26 · 현황판 1.0.0, 2026.11.27 부터): 들어옴 · 화면을 보는 동안 30초마다 머묾 · 나감.
   글 · 이름 · 메일 · 토큰 코드는 보내지 않음(이 브라우저의 무작위 번호 · 본 쪽 주소 · 들어온 사이트 이름만). 검색 로봇은 보내지 않음. 실패해도 화면에 영향 없음 */
(function () {
  try {
    if (window.__lvOn) return; window.__lvOn = 1;
    if (Date.now() < Date.UTC(2026, 10, 26, 15, 0)) return;   // 2026.11.27 00:00(한국)부터 셈(대표 11.27 결정, 개인정보처리방침 11.26 알림 · 처음엔 12.03)
    var U = "https://script.google.com/macros/s/AKfycbynqa4gSpMjYlnOHPH6xaM3d2vys7aVMJHLuxQL_9osna0026p-Z6uywH2d4d0fzUbK_w/exec";
    var d = document, l = location, nav = navigator, S = null;
    if (nav.webdriver || /bot|crawl|spider|slurp|lighthouse|headless|facebookexternalhit|yeti|daumoa/i.test(nav.userAgent || "")) return;
    var host = l.hostname.replace(/^www\./, "");
    if (!/\./.test(host) || /localhost|127\.0\.0\.1|github\.io$/.test(host)) return;
    try { S = window.localStorage; } catch (e0) { S = null; }
    var gt = function (k) { try { return S ? S.getItem(k) : null; } catch (e) { return null; } };
    var st = function (k, v) { try { if (S) S.setItem(k, v); } catch (e) { /* 무시 */ } };
    var v = gt("lv_id"), f = 0;
    if (!v) { v = (Math.random().toString(36).slice(2, 10) + Date.now().toString(36)).slice(0, 16); f = 1; }   // 1.1: 저장은 들어옴을 보낼 때
    var day = new Date(Date.now() + 324e5).toISOString().slice(0, 10), n = gt("lv_day") !== day ? 1 : 0;
    var rf = ""; try { rf = d.referrer ? new URL(d.referrer).hostname.replace(/^www\./, "") : ""; } catch (e1) { rf = ""; }
    if (rf === host) rf = "";
    var send = function (t, x) {
      var q = U + "?a=h&t=" + t + "&s=" + encodeURIComponent(host) + "&v=" + v + "&p=" + encodeURIComponent(l.pathname.slice(0, 80)) + (x || "");
      try { if (nav.sendBeacon && nav.sendBeacon(q)) return; } catch (e2) { /* 아래로 */ }
      try { fetch(q, { method: "POST", mode: "no-cors", keepalive: true }); } catch (e3) { /* 무시 */ }
    };
    var c = 0, timer = 0, on = false;
    var beat = function () { if (d.visibilityState !== "visible") return; if (++c > 120) { clearInterval(timer); return; } send("h"); };
    var start = function () { if (on) return; on = true; if (f) st("lv_id", v); if (n) st("lv_day", day); send("v", "&n=" + n + "&f=" + f + "&r=" + encodeURIComponent(rf)); timer = setInterval(beat, 30000); };
    d.addEventListener("visibilitychange", function () { if (!on) return; send(d.visibilityState === "visible" ? "h" : "x"); });
    addEventListener("pagehide", function () { if (!on && !d.prerendering) start(); if (on) send("x"); });   // 1.1: 다 뜨기 전에 나가도 들어옴은 보냄
    var go = function () { setTimeout(start, 300); };
    var ready = function () { if (d.prerendering) d.addEventListener("prerenderingchange", go, { once: true }); else go(); };   // 1.1: 미리 열어 둔 쪽은 실제로 볼 때부터
    if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", ready); else ready();   // 1.1: 쪽이 다 뜨기(load)를 기다리지 않음
  } catch (e) { /* 신호 실패는 무시 */ }
})();

/* 2026.12.04 앱 안 브라우저 안내 1.1(R4)
   네이버 · 카카오톡 같은 앱 안 브라우저에서 열면 파일 올리기 · 받기가 막힐 수 있어서:
   1) 파일 칸이 있는 쪽 맨 위에 한 줄 안내와 '크롬으로 열기'(아이폰은 'Safari로 열기') 단추. 닫으면 이 창에서는 다시 안 보임
      머리글이 화면 위에 고정된 쪽(카피클린 아임웹)은 머리글을 가리지 않게 머리글 바로 아래에 둠(1.1)
   2) 파일을 받을 때 짧은 알림(받기는 막지 않고, 잠시 뒤 저절로 사라짐)
   대표(19:49) '좀 번거롭게 하는건 싫은데': 손님 흐름을 막는 창은 두지 않음. 단추를 누른 사람에게만 열리지 않을 때의 방법을 보여 줌.
   저절로 옮기지 않음(결제 뒤 돌아오는 주소를 건드리지 않게). 휴대폰의 앱 안 브라우저에서만 움직임.
   확인용: 주소 끝에 #iabtest=naver · #iabtest=kakao · #iabtest=ios 를 붙이면 컴퓨터에서도 같은 화면이 나옴(실제로 옮기지는 않음) */
(function () {
  'use strict';
  if (window.__iabOn) return;
  window.__iabOn = 1;
  var d = document, ua = navigator.userAgent || '';
  var T = /iabtest=(naver|kakao|ios)/.exec(location.hash || '');
  var test = T ? T[1] : '';
  var android = test ? test !== 'ios' : /Android/i.test(ua);
  var ios = test ? test === 'ios' : (/iPhone|iPad|iPod/i.test(ua));
  if (!android && !ios) return;
  try { if (window.top !== window.self) return; } catch (e0) { return; }
  try { if (!test && ((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true)) return; } catch (e1) { /* 그대로 */ }
  if (/^\/(live|admin)(\/|$)/.test(location.pathname)) return;
  var APPS = [
    [/KAKAOTALK/i, '카카오톡', 'kakao'], [/NAVER\(inapp/i, '네이버 앱'], [/DaumApps/i, '다음 앱'], [/everytimeApp/i, '에브리타임'],
    [/BAND\//, '밴드'], [/KAKAOSTORY/i, '카카오스토리'], [/Instagram/i, '인스타그램'], [/FBAN|FBAV|FB_IAB|FBIOS/, '페이스북'],
    [/Barcelona/, '스레드'], [/\bLine\//, '라인', 'line'], [/musical_ly|BytedanceWebview|TikTok/i, '틱톡']
  ];
  var app = '', kind = '', i;
  if (test) { app = test === 'kakao' ? '카카오톡' : '네이버 앱'; kind = test === 'kakao' ? 'kakao' : ''; }
  else {
    for (i = 0; i < APPS.length; i++) { if (APPS[i][0].test(ua)) { app = APPS[i][1]; kind = APPS[i][2] || ''; break; } }
    if (!app) {
      if (android && /; ?wv\)/.test(ua)) app = '이 앱';
      else if (ios && !/Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|Whale|DuckDuckGo/.test(ua)) app = '이 앱';
    }
  }
  if (!app) return;
  try { if (d.documentElement.className.indexOf('is-twa') >= 0) return; } catch (e2) { /* 그대로 */ }

  var BR = android ? (kind ? '다른 브라우저' : '크롬') : 'Safari';
  var GO = android && !kind ? '크롬으로 열기' : BR + '로 열기';
  var canOpen = android || !!kind;
  var mem = {}, barEl = null, ov = null, lastFocus = null, dlShown = false, toastEl = null, toastT = 0;

  function seen(k) { try { return window.sessionStorage.getItem(k) === '1'; } catch (e) { return !!mem[k]; } }
  function mark(k) { try { window.sessionStorage.setItem(k, '1'); } catch (e) { mem[k] = 1; } }
  function ev(n) { try { if (typeof window.gtag === 'function') window.gtag('event', n, { iab_app: app }); } catch (e) { /* 무시 */ } }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function here() { return location.href.split('#')[0]; }
  function hasFile() { return !!d.querySelector('input[type=file]'); }

  function css() {
    if (d.getElementById('iab-css')) return;
    var s = d.createElement('style');
    s.id = 'iab-css';
    s.textContent =
      '.iab-bar{display:flex!important;align-items:center!important;gap:8px!important;box-sizing:border-box!important;width:100%!important;margin:0!important;padding:9px 10px 9px 14px!important;' +
      'background:#FFF5E5!important;border:0!important;border-bottom:1px solid #F1D29C!important;color:#5C3B00!important;font-family:inherit!important;font-size:14px!important;font-weight:500!important;line-height:1.45!important;' +
      'text-align:left!important;letter-spacing:0!important;position:relative!important;z-index:2147482000!important;float:none!important}' +
      '.iab-bar.iab-ab{position:absolute!important;left:0!important;right:0!important;box-shadow:0 4px 12px rgba(0,0,0,.08)!important}' +
      '.iab-t{flex:1 1 auto!important;min-width:0!important;margin:0!important;padding:0!important;color:inherit!important;font:inherit!important;word-break:keep-all!important;overflow-wrap:break-word!important}' +
      '.iab-t b,.iab-dlg b,.iab-toast b{font-weight:700!important;color:inherit!important}' +
      '.iab-go,.iab-x,.iab-b,.iab-dx,.iab-tx{-webkit-appearance:none!important;appearance:none!important;box-sizing:border-box!important;margin:0!important;font-family:inherit!important;cursor:pointer!important;text-transform:none!important;letter-spacing:0!important;box-shadow:none!important;text-decoration:none!important;width:auto!important;float:none!important}' +
      '.iab-go{flex:none!important;border:0!important;border-radius:8px!important;background:#1F2937!important;color:#fff!important;font-size:13px!important;font-weight:700!important;line-height:1!important;padding:0 12px!important;height:36px!important;min-height:36px!important;white-space:nowrap!important}' +
      '.iab-x{flex:none!important;border:0!important;background:transparent!important;color:#8A6A2E!important;font-size:22px!important;font-weight:400!important;line-height:1!important;padding:0!important;width:32px!important;height:36px!important;min-width:32px!important}' +
      '.iab-ov{position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:0!important;z-index:2147483000!important;background:rgba(15,23,42,.5)!important;display:flex!important;align-items:flex-end!important;justify-content:center!important;margin:0!important;padding:0!important}' +
      '.iab-dlg{position:relative!important;box-sizing:border-box!important;width:100%!important;max-width:480px!important;margin:0!important;background:#fff!important;color:#1F2937!important;border-radius:16px 16px 0 0!important;' +
      'padding:22px 20px 18px!important;padding-bottom:calc(18px + env(safe-area-inset-bottom))!important;box-shadow:0 -8px 28px rgba(0,0,0,.2)!important;text-align:left!important;font-family:inherit!important;font-size:15px!important;line-height:1.6!important;letter-spacing:0!important}' +
      '.iab-dlg h2{margin:0 36px 10px 0!important;padding:0!important;font-family:inherit!important;font-size:18px!important;font-weight:700!important;line-height:1.4!important;color:#111827!important;letter-spacing:-.01em!important;text-align:left!important}' +
      '.iab-dlg p{margin:0 0 8px!important;padding:0!important;font-family:inherit!important;font-size:14.5px!important;font-weight:400!important;line-height:1.65!important;color:#374151!important;word-break:keep-all!important;text-align:left!important}' +
      '.iab-row{display:flex!important;flex-direction:column!important;gap:8px!important;margin:16px 0 0!important;padding:0!important}' +
      '.iab-b{display:block!important;width:100%!important;height:48px!important;min-height:48px!important;border-radius:10px!important;font-size:15.5px!important;font-weight:700!important;line-height:1!important;padding:0 16px!important;text-align:center!important}' +
      '.iab-p{border:0!important;background:#1F2937!important;color:#fff!important}' +
      '.iab-s{border:1px solid #D1D5DB!important;background:#fff!important;color:#374151!important}' +
      '.iab-dx{position:absolute!important;top:12px!important;right:10px!important;width:40px!important;height:40px!important;border:0!important;background:transparent!important;color:#6B7280!important;font-size:24px!important;line-height:1!important;padding:0!important}' +
      '.iab-toast{position:fixed!important;left:12px!important;right:12px!important;top:12px!important;top:calc(12px + env(safe-area-inset-top))!important;z-index:2147483001!important;box-sizing:border-box!important;max-width:520px!important;margin:0 auto!important;' +
      'background:#111827!important;color:#fff!important;border-radius:12px!important;padding:12px 44px 12px 14px!important;font-family:inherit!important;font-size:14px!important;font-weight:400!important;line-height:1.55!important;text-align:left!important;word-break:keep-all!important;overflow-wrap:anywhere!important;box-shadow:0 8px 24px rgba(0,0,0,.25)!important}' +
      '.iab-tx{position:absolute!important;top:6px!important;right:6px!important;width:34px!important;height:34px!important;border:0!important;background:transparent!important;color:#D1D5DB!important;font-size:20px!important;line-height:1!important;padding:0!important}' +
      '.iab-go:focus-visible,.iab-x:focus-visible,.iab-b:focus-visible,.iab-dx:focus-visible,.iab-tx:focus-visible{outline:3px solid #2563EB!important;outline-offset:2px!important}';
    (d.head || d.documentElement).appendChild(s);
  }

  function toast(html, ms) {
    if (!d.body) return;
    if (toastEl && toastEl.parentNode) toastEl.parentNode.removeChild(toastEl);
    clearTimeout(toastT);
    toastEl = d.createElement('div');
    toastEl.className = 'iab-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.innerHTML = html + '<button type="button" class="iab-tx" aria-label="알림 닫기">×</button>';
    d.body.appendChild(toastEl);
    var el = toastEl;
    el.querySelector('.iab-tx').addEventListener('click', function () { if (el.parentNode) el.parentNode.removeChild(el); });
    toastT = setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, ms || 6000);
  }

  function legacyCopy(u) {
    try {
      var ta = d.createElement('textarea');
      ta.value = u; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;';
      d.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, u.length);
      var ok = d.execCommand('copy');
      d.body.removeChild(ta);
      return !!ok;
    } catch (e) { return false; }
  }
  function copyUrl() {
    var u = here();
    var done = function (ok) {
      ev('iab_copy');
      toast(ok ? '주소를 복사했어요. ' + BR + ' 주소창에 붙여 넣어 주세요.' : '아래 주소를 길게 눌러 복사해 주세요.<br>' + esc(u), ok ? 5000 : 15000);
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
        navigator.clipboard.writeText(u).then(function () { done(true); }, function () { done(legacyCopy(u)); });
        return;
      }
    } catch (e) { /* 아래로 */ }
    done(legacyCopy(u));
  }

  function closeDlg() {
    if (!ov) return;
    if (ov.parentNode) ov.parentNode.removeChild(ov);
    ov = null;
    d.removeEventListener('keydown', onKey, true);
    try { if (lastFocus && lastFocus.focus) lastFocus.focus(); } catch (e) { /* 그대로 */ }
  }
  function onKey(e) { if (e.key === 'Escape' || e.keyCode === 27) { e.preventDefault(); closeDlg(); } }
  function dlg(title, body, btns) {
    closeDlg();
    lastFocus = d.activeElement;
    ov = d.createElement('div');
    ov.className = 'iab-ov';
    var h = '<div class="iab-dlg" role="dialog" aria-modal="true" aria-labelledby="iabT"><button type="button" class="iab-dx" aria-label="닫기">×</button><h2 id="iabT">' + title + '</h2>' + body + '<div class="iab-row">';
    for (var k = 0; k < btns.length; k++) h += '<button type="button" class="iab-b ' + (btns[k].p ? 'iab-p' : 'iab-s') + '" data-iab="' + k + '">' + btns[k].t + '</button>';
    ov.innerHTML = h + '</div></div>';
    d.body.appendChild(ov);
    ov.addEventListener('click', function (e) {
      var t = e.target;
      if (t === ov || (t.closest && t.closest('.iab-dx'))) { closeDlg(); return; }
      var b = t.closest ? t.closest('[data-iab]') : null;
      if (b) btns[+b.getAttribute('data-iab')].f();
    });
    d.addEventListener('keydown', onKey, true);
    var p = ov.querySelector('.iab-p');
    if (p) { try { p.focus(); } catch (e) { /* 그대로 */ } }
  }

  function steps(failed) {
    var how = android ? '화면의 <b>⋮</b> 또는 <b>⋯</b> 메뉴에서 <b>다른 브라우저로 열기</b>를 눌러 주세요.'
      : '화면의 <b>⋯</b> 메뉴나 <b>공유</b> 단추에서 <b>Safari로 열기</b>를 눌러 주세요.';
    dlg(failed ? '바로 열리지 않았나요?' : BR + '에서 열어 주세요',
      (failed ? '' : '<p><b>' + app + '</b> 안에서는 파일을 올리거나 결과 파일을 받을 때 막힐 수 있어요.</p>') +
      '<p>' + how + '</p><p>메뉴가 없으면 주소를 복사해 ' + BR + ' 주소창에 붙여 넣어 주세요.</p>',
      [{ t: '주소 복사', p: 1, f: copyUrl }, { t: '닫기', f: closeDlg }]);
  }
  function openOut() {
    if (test) return true;   // 확인용: 옮기지 않고 '바로 열리지 않았나요?' 쪽을 보여 줌
    var u = here();
    if (kind === 'kakao') location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(u);
    else if (kind === 'line') location.href = u + (u.indexOf('?') < 0 ? '?' : '&') + 'openExternalBrowser=1';
    else if (android) location.href = 'intent://' + u.replace(/^https?:\/\//i, '') + '#Intent;scheme=https;package=com.android.chrome;end';
    else return false;
    return true;
  }
  function go() {
    ev('iab_open');
    closeDlg();
    if (!canOpen || !openOut()) { steps(false); return; }
    var left = false;
    var onVis = function () { if (d.visibilityState === 'hidden') left = true; };
    var onHide = function () { left = true; };
    d.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', onHide);
    setTimeout(function () {
      d.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', onHide);
      if (!left && d.visibilityState !== 'hidden') steps(true);
    }, 2200);
  }
  function covering(el) {   // 이 안내 줄을 덮고 있는, 화면 위에 고정된 넓은 머리글(없으면 null)
    var r = el.getBoundingClientRect();
    if (!r.height || !d.elementsFromPoint) return null;
    var xs = [r.left + 12, r.left + r.width / 2, r.right - 12], ys = [r.top + 4, r.bottom - 4], a, b, k, list, e, fr;
    for (a = 0; a < xs.length; a++) {
      for (b = 0; b < ys.length; b++) {
        list = d.elementsFromPoint(xs[a], ys[b]);
        for (k = 0; k < list.length; k++) {
          e = list[k];
          if (e === el || el.contains(e) || e === d.body || e === d.documentElement) continue;
          if (window.getComputedStyle(e).position !== 'fixed') continue;
          fr = e.getBoundingClientRect();
          if (fr.width >= window.innerWidth * 0.5 && fr.top <= r.top + 4 && fr.bottom < window.innerHeight * 0.5) return e;
        }
      }
    }
    return null;
  }
  function place() {   // 1.1: 맨 위에 두되, 고정 머리글에 가려지면 머리글 높이만큼 비워 둔 칸 바로 뒤(없으면 머리글 바로 아래에 겹쳐)
    if (barEl.parentNode) barEl.parentNode.removeChild(barEl);
    barEl.className = 'iab-bar';
    barEl.style.removeProperty('top');
    d.body.insertBefore(barEl, d.body.firstChild);
    var F = covering(barEl);
    if (!F) return;
    var hb = Math.round(F.getBoundingClientRect().bottom), sp = null, e, er, pos, old, oldP;
    d.body.removeChild(barEl);
    if ((window.pageYOffset || 0) < 2) {
      old = F.style.getPropertyValue('visibility'); oldP = F.style.getPropertyPriority('visibility');
      try {
        F.style.setProperty('visibility', 'hidden', 'important');
        e = d.elementFromPoint(window.innerWidth / 2, Math.max(1, hb - 2));
      } catch (x) { e = null; } finally {
        if (old) F.style.setProperty('visibility', old, oldP); else F.style.removeProperty('visibility');
      }
      while (e && e !== d.body && e !== d.documentElement) {
        er = e.getBoundingClientRect(); pos = window.getComputedStyle(e).position;
        if (pos === 'fixed' || pos === 'absolute') break;
        if (er.top <= 1 && Math.abs(er.bottom - hb) <= 3 && er.width >= window.innerWidth * 0.5) { sp = e; break; }
        e = e.parentElement;
      }
    }
    if (sp && sp.parentNode) {
      sp.parentNode.insertBefore(barEl, sp.nextSibling);
      if (!covering(barEl)) return;
      sp.parentNode.removeChild(barEl);
    }
    barEl.className = 'iab-bar iab-ab';
    barEl.style.setProperty('top', hb + 'px', 'important');
    d.body.appendChild(barEl);
  }
  function bar() {
    if (barEl) {   // 나중에 생긴 고정 머리글이 덮으면 다시 자리 잡기(쪽 맨 위에 있을 때만)
      if (barEl.parentNode && (window.pageYOffset || 0) < 2 && covering(barEl)) place();
      return true;
    }
    if (seen('iab_x') || !d.body || !hasFile()) return false;
    barEl = d.createElement('div');
    barEl.setAttribute('role', 'region');
    barEl.setAttribute('aria-label', '앱 안 브라우저 안내');
    barEl.innerHTML = '<p class="iab-t"><b>' + app + '</b> 안에서는 파일 올리기 · 받기가 안 될 수 있어요.</p>' +
      '<button type="button" class="iab-go">' + GO + '</button><button type="button" class="iab-x" aria-label="안내 닫기">×</button>';
    barEl.addEventListener('click', function (e) {
      var t = e.target;
      if (!t.closest) return;
      if (t.closest('.iab-x')) { mark('iab_x'); if (barEl.parentNode) barEl.parentNode.removeChild(barEl); ev('iab_x'); }
      else if (t.closest('.iab-go')) go();
    });
    place();
    ev('iab_show');
    return true;
  }
  function tryBar() { try { bar(); } catch (e) { /* 그대로 */ } }

  css();
  d.addEventListener('click', function (e) {   // 파일을 받을 때(내려받기 링크를 누르거나 스크립트가 누를 때): 받기는 그대로 두고 알림만
    var t = e.target;
    if (dlShown || !t || t.nodeType !== 1 || !t.closest || t.closest('.iab-ov,.iab-bar,.iab-toast')) return;
    if (!t.closest('a[download]')) return;
    dlShown = true;
    ev('iab_dl');
    setTimeout(function () { toast('<b>' + app + '</b> 안에서는 파일이 안 받아질 수 있어요. 안 받아지면 결과를 복사해 두고, 다음부터는 ' + BR + '에서 열어 주세요.', 12000); }, 400);
  }, true);
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', tryBar); else tryBar();
  if (d.readyState === 'complete') setTimeout(tryBar, 1500);
  else window.addEventListener('load', function () { tryBar(); setTimeout(tryBar, 1500); });
})();
