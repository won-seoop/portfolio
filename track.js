/* 포트폴리오 방문 기록 — 화면에 아무 영향 없음, 실패해도 조용히 무시 */
(function () {
  "use strict";

  // ===== 설정 =====================================================
  var SUPABASE_URL = "https://szyhseocpecygomivjge.supabase.co";       // 예: https://xxxx.supabase.co
  var SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN6eWhzZW9jcGVjeWdvbWl2amdlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM1NzE0MDYsImV4cCI6MjEwOTE0NzQwNn0.zkH6942W9CPJAV6cP-KKltGMaW2mcBIquZ6SkPC0Qh0";
  // ================================================================

  if (SUPABASE_URL.indexOf("__") === 0 || SUPABASE_ANON_KEY.indexOf("__") === 0) return;

  var ua = navigator.userAgent || "";
  // 봇 / 자동화 브라우저 / 링크 미리보기는 집계하지 않음
  if (navigator.webdriver) return;
  if (/bot|crawl|spider|slurp|preview|headless|monitor|lighthouse|pingdom|curl|wget|facebookexternalhit/i.test(ua)) return;

  function store(kind, key, value) {
    try {
      var s = kind === "local" ? window.localStorage : window.sessionStorage;
      if (value === undefined) return s.getItem(key);
      s.setItem(key, value);
      return value;
    } catch (e) {
      return null;
    }
  }

  function randomId() {
    try {
      var b = new Uint8Array(16);
      crypto.getRandomValues(b);
      return Array.prototype.map.call(b, function (x) {
        return ("0" + x.toString(16)).slice(-2);
      }).join("");
    } catch (e) {
      return String(Date.now()) + Math.random().toString(16).slice(2, 10);
    }
  }

  // 브라우저별 방문자 ID (쿠키 아님, 개인정보 없음)
  var visitorId = store("local", "pf_visitor") || store("local", "pf_visitor", randomId()) || randomId();

  // 같은 탭에서 5초 안에 중복 전송되는 것만 차단 (새로고침은 정상 집계)
  var last = parseInt(store("session", "pf_last") || "0", 10);
  if (Date.now() - last < 5000) return;
  store("session", "pf_last", String(Date.now()));

  var ref = "";
  try {
    ref = document.referrer && document.referrer.indexOf(location.origin) !== 0 ? document.referrer : "";
  } catch (e) {}

  var payload = {
    visitor_id: visitorId.slice(0, 64),
    path: (location.pathname + location.search).slice(0, 200),
    referrer: ref.slice(0, 300),
    ua: ua.slice(0, 400),
    lang: (navigator.language || "").slice(0, 32),
    screen: (screen.width + "x" + screen.height).slice(0, 32)
  };

  try {
    fetch(SUPABASE_URL.replace(/\/+$/, "") + "/rest/v1/page_views", {
      method: "POST",
      mode: "cors",
      keepalive: true,
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
        Authorization: "Bearer " + SUPABASE_ANON_KEY,
        Prefer: "return=minimal"
      },
      body: JSON.stringify(payload)
    }).catch(function () {});
  } catch (e) {}
})();
