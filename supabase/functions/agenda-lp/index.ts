// Agenda LP: guarda a autorização do Google e a chave da IA fora do navegador.
// Segredos a definir no Supabase: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, ANTHROPIC_API_KEY (opcional).
const env = (k: string) => Deno.env.get(k) ?? "";
const URL_SB = env("SUPABASE_URL"), SRV = env("SUPABASE_SERVICE_ROLE_KEY"), ANON = env("SUPABASE_ANON_KEY");
const EMAIL = "luis.garraio@gmail.com", ORIGEM = "https://lufigape30.github.io", VOLTA = ORIGEM + "/avaliacao-lp/agenda/";
const ESCOPOS = "https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.readonly";
const LIMITE = 20, MODELO = env("IA_MODELO") || "claude-sonnet-5-6";
const cab = { "Access-Control-Allow-Origin": ORIGEM, "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin", "Content-Type": "application/json", "Cache-Control": "no-store" };
const resp = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: cab });
const erro = (e: string, s = 400) => resp({ erro: e }, s);
const tab = (p: string, o: RequestInit = {}) => fetch(`${URL_SB}/rest/v1/${p}`, { ...o, headers: { apikey: SRV, Authorization: `Bearer ${SRV}`, "Content-Type": "application/json", ...(o.headers ?? {}) } });
const google = (p: Record<string, string>) => fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: env("GOOGLE_CLIENT_ID"), client_secret: env("GOOGLE_CLIENT_SECRET"), ...p }) });

Deno.serve(async (q) => {
  if (q.method === "OPTIONS") return new Response(null, { headers: cab });
  if (q.method !== "POST") return erro("metodo", 405);
  // quem pede: tem de ser a conta do Luís, confirmada pelo próprio Supabase
  const u = await fetch(`${URL_SB}/auth/v1/user`, { headers: { apikey: ANON || SRV, Authorization: q.headers.get("authorization") ?? "" } });
  if (!u.ok) return erro("nao_autorizado", 401);
  const eu = await u.json();
  if (String(eu.email).toLowerCase() !== EMAIL || !eu.id) return erro("nao_autorizado", 403);
  if (+(q.headers.get("content-length") ?? 0) > 14_000_000) return erro("grande", 413);
  let b: any; try { b = await q.json(); } catch { return erro("pedido"); }
  const id = eu.id as string, temGoogle = !!(env("GOOGLE_CLIENT_ID") && env("GOOGLE_CLIENT_SECRET"));
  const refresh = async () => { const r = await tab(`agenda_google?select=refresh&owner=eq.${id}`); return r.ok ? (await r.json())[0]?.refresh as string | undefined : undefined; };

  if (b.a === "estado") {
    const r = await tab(`agenda_ia?select=n&owner=eq.${id}&dia=eq.${new Date().toISOString().slice(0, 10)}`);
    return resp({ google: !!(await refresh()), temGoogle, ia: !!env("ANTHROPIC_API_KEY"), usadas: r.ok ? (await r.json())[0]?.n ?? 0 : 0, limite: LIMITE });
  }
  if (b.a === "ler") {
    const chave = env("ANTHROPIC_API_KEY"); if (!chave) return erro("sem_ia", 503);
    const texto = String(b.texto ?? "").slice(0, 12000), ims = (Array.isArray(b.imagens) ? b.imagens : []).slice(0, 3);
    if (!texto || ims.some((i: any) => !/^image\/(png|jpeg|webp)$/.test(i?.t) || typeof i?.d !== "string" || i.d.length > 6_000_000)) return erro("pedido");
    const s = await tab("rpc/agenda_ia_soma", { method: "POST", body: JSON.stringify({ o: id }) });
    if (!s.ok) return erro("upstream_error", 502); if (await s.json() > LIMITE) return erro("limite", 429);
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": chave, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: MODELO, max_tokens: 6000, messages: [{ role: "user", content: [...ims.map((i: any) => ({ type: "image", source: { type: "base64", media_type: i.t, data: i.d } })), { type: "text", text: texto }] }] }) });
    if (!r.ok) { console.error("ia", r.status, (await r.text()).slice(0, 300)); return erro(r.status === 429 ? "rate_limited" : "upstream_error", 502); }
    const j = await r.json(); return resp({ texto: (j.content ?? []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("") });
  }
  if (!temGoogle) return erro("sem_config", 503);
  if (b.a === "google-url") {
    if (b.volta !== VOLTA || !/^[a-z0-9]{20,64}$/.test(b.estado ?? "")) return erro("pedido");
    return resp({ url: "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({ client_id: env("GOOGLE_CLIENT_ID"), redirect_uri: VOLTA, response_type: "code", scope: ESCOPOS, access_type: "offline", prompt: "consent", login_hint: EMAIL, state: b.estado }) });
  }
  if (b.a === "google-codigo") {
    const r = await google({ grant_type: "authorization_code", code: String(b.codigo ?? ""), redirect_uri: VOLTA }), j = await r.json();
    if (!r.ok || !j.refresh_token) return erro("upstream_error", 502);
    if (!String(j.scope ?? "").includes("calendar.events")) return erro("needs_reauth", 403);
    const s = await tab("agenda_google?on_conflict=owner", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify([{ owner: id, refresh: j.refresh_token }]) });
    return s.ok ? resp({ ok: true }) : erro("upstream_error", 502);
  }
  const rt = await refresh();
  if (b.a === "google-sair") {
    if (rt) { await fetch("https://oauth2.googleapis.com/revoke", { method: "POST", body: new URLSearchParams({ token: rt }) }).catch(() => {}); await tab(`agenda_google?owner=eq.${id}`, { method: "DELETE" }); }
    return resp({ ok: true });
  }
  if (b.a === "google-token") {
    if (!rt) return erro("google_desligado", 409);
    const r = await google({ grant_type: "refresh_token", refresh_token: rt }), j = await r.json();
    if (r.ok) return resp({ at: j.access_token, seg: j.expires_in ?? 3000 });
    if (j.error === "invalid_grant") { await tab(`agenda_google?owner=eq.${id}`, { method: "DELETE" }); return erro("google_desligado", 409); }
    return erro("upstream_error", 502);
  }
  return erro("pedido");
});
