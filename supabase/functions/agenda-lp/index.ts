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

const sha = async (t: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map((x) => x.toString(16).padStart(2, "0")).join("");
const segredo = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const TOK = /^[A-Za-z0-9_-]{43}$/, DIA = /^\d{4}-\d\d-\d\d$/;
const um = async (p: string) => { const r = await tab(p); if (!r.ok) throw new Error("bd"); return (await r.json())[0]; };
async function acesso(id: string): Promise<string | null> {
  const rt = (await um(`agenda_google?select=refresh&owner=eq.${id}`))?.refresh; if (!rt) return null;
  const r = await google({ grant_type: "refresh_token", refresh_token: rt }), j = await r.json(); return r.ok ? j.access_token : null;
}
const txt = (v: unknown, n: number) => String(v ?? "").slice(0, n), hora = (v: unknown, n = 0) => { const x = Math.round(Number(v)); return Number.isFinite(x) && x >= 0 && x <= 180 ? x : n; };
const cfgLimpa = (c: any) => ({ conj: txt(c?.conj, 200), par: txt(c?.par, 200), soTrab: !!c?.soTrab, eu: txt(c?.eu, 40), nome: txt(c?.nome, 40), de: /^\d\d:\d\d$/.test(c?.de) ? c.de : "08:00", ate: /^\d\d:\d\d$/.test(c?.ate) ? c.ate : "23:00", vEu: hora(c?.vEu), vPar: hora(c?.vPar), livre: Object.fromEntries(Object.keys(c?.livre ?? {}).filter((k) => DIA.test(k)).slice(-60).map((k) => [k, 1])) });
// a agenda profissional sai daqui sem nomes de clientes, notas, moradas nem títulos de compromissos pessoais
const AULAS = /^(BodyCombat|B'Burnit|B'Race|B'Booty|Burnit|Localizada|Cycling|Circuito|BodyPump|Express Core|Zumba|Pilates|Yoga|Briefing)$/i;
function semNomes(e: any, k: number) {
  if (e.status === "cancelled" || e.eventType === "birthday") return null;
  const t = String(e.summary ?? ""), d = String(e.description ?? ""); if (/Agenda LP · resumo/.test(d) || /Agenda LP · [a-z]+ · desmarcou/.test(d)) return null;
  const a = t.match(/^Aula\s*[–:-]\s*(.*?)\s*$/i);
  const s = /^PT\s*[–:-]/i.test(t) ? "PT – " : /^(reavalia[cç][aã]o|seguimento)/i.test(t) ? "Reavaliação física" : /^(1\.?\s?[ªa]\s*)?avalia[cç][aã]o/i.test(t) ? "1.ª avaliação" : a ? `Aula: ${AULAS.test(a[1]) ? a[1] : "Aula de grupo"}` : /^Sala(\s*[–:-]|\s*$)/i.test(t) ? "Sala – Trabalho" : /^O meu treino\s*$/i.test(t) ? "O meu treino" : /^(Preparar|Montar)\s*[–:-]/i.test(t) ? "Preparar: aula" : /^Bloque/i.test(t) ? "Bloqueado" : "Compromisso";
  return { id: "p" + k, status: "confirmed", summary: s, start: e.start, end: e.end };
}
const poucoJ = (e: any) => ({ id: e.id, status: e.status, summary: e.summary, description: e.description, start: e.start, end: e.end, recurringEventId: e.recurringEventId, attendees: (e.attendees ?? []).map((x: any) => ({ self: !!x.self })) });
const GC = "https://www.googleapis.com/calendar/v3/calendars/";
function corpoPar(b: any) {
  const t = (z: any) => z?.date ? { date: DIA.test(z.date) ? z.date : "", dateTime: null, timeZone: null } : { dateTime: /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(z?.dateTime ?? "") ? z.dateTime : "", timeZone: "Europe/Lisbon", date: null };
  const o: any = { summary: txt(b?.summary, 200), description: txt(b?.description, 2000), start: t(b?.start), end: t(b?.end) };
  if (!o.summary || [o.start, o.end].some((z) => z.date === "" || z.dateTime === "")) return null;
  if (/^(4|5|7)$/.test(b.colorId ?? "")) o.colorId = b.colorId;
  if (Array.isArray(b.recurrence) && /^RRULE:FREQ=WEEKLY;COUNT=(4|8|12)$/.test(b.recurrence[0] ?? "")) o.recurrence = [b.recurrence[0]];
  return o;
}
async function outra(b: any): Promise<Response> {
  if (b.a === "par-entrar") {
    if (!TOK.test(b.convite ?? "")) return erro("convite", 401);
    const r = await tab("rpc/agenda_par_usa", { method: "POST", body: JSON.stringify({ p: await sha(b.convite) }) }), dono = r.ok ? await r.json() : null; if (!dono) return erro("convite", 401);
    const t = segredo(), s = await tab("agenda_par_tok", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify([{ h: await sha(t), owner: dono, tipo: "aparelho", visto: new Date().toISOString() }]) });
    return s.ok ? resp({ t }) : erro("upstream_error", 502);
  }
  if (!TOK.test(b.t ?? "")) return erro("sem_acesso", 401);
  const h = await sha(b.t), ap = await um(`agenda_par_tok?select=owner,visto&tipo=eq.aparelho&h=eq.${h}`); if (!ap) return erro("sem_acesso", 401);
  const cfg = (await um(`agenda_par?select=cfg&owner=eq.${ap.owner}`))?.cfg; if (!cfg) return erro("sem_acesso", 401);
  if (!ap.visto || Date.now() - Date.parse(ap.visto) > 36e5) await tab(`agenda_par_tok?h=eq.${h}`, { method: "PATCH", body: JSON.stringify({ visto: new Date().toISOString() }) });
  const { conj, par, ...resto } = cfg;
  if (b.a === "par-cfg") return resp({ cfg: { ...resto, par: par ? "par" : "" } });
  const at = await acesso(ap.owner); if (!at) return erro("google_desligado", 409);
  const g = (m: string, p: string, c?: unknown) => fetch(GC + p, { method: m, headers: { Authorization: "Bearer " + at, ...(c ? { "Content-Type": "application/json" } : {}) }, body: c ? JSON.stringify(c) : undefined });
  if (b.a === "par-ler") {
    const cal = b.cal === "trabalho" ? "primary" : b.cal === "conj" ? conj : b.cal === "par" ? par : ""; if (!cal || !DIA.test(b.de ?? "") || !DIA.test(b.ate ?? "") || Date.parse(b.ate) - Date.parse(b.de) > 70 * 864e5) return erro("pedido");
    const p = new URLSearchParams({ timeMin: b.de + "T00:00:00Z", timeMax: b.ate + "T00:00:00Z", timeZone: "Europe/Lisbon", singleEvents: "true", orderBy: "startTime", maxResults: "250" });
    if (typeof b.pagina === "string" && b.pagina) p.set("pageToken", b.pagina.slice(0, 500));
    const r = await g("GET", encodeURIComponent(cal) + "/events?" + p); if (!r.ok) { console.error("par-ler", b.cal, r.status); return erro("upstream_error", 502); }
    const j = await r.json(), it = j.items ?? [];
    return resp({ events: b.cal === "trabalho" ? it.map(semNomes).filter(Boolean) : it.map(poucoJ), nextPageToken: j.nextPageToken });
  }
  if (b.a === "par-gravar") {
    const id = String(b.id ?? ""); if (!/^[a-zA-Z0-9_]{5,200}$/.test(id)) return erro("pedido"); const base = encodeURIComponent(conj) + "/events";
    let r: Response; if (b.k === "del") r = await g("DELETE", `${base}/${id}`); else { const c = corpoPar(b.b); if (!c) return erro("pedido"); r = b.k === "cria" ? await g("POST", base, { ...c, id, reminders: { useDefault: false, overrides: [] } }) : await g("PATCH", `${base}/${id}`, c); }
    if (r.ok || b.k === "cria" && r.status === 409 || b.k === "del" && (r.status === 410 || r.status === 404)) return resp({ id }); console.error("par-gravar", b.k, r.status); return erro("upstream_error", 502);
  }
  return erro("pedido");
}

Deno.serve(async (q) => {
  if (q.method === "OPTIONS") return new Response(null, { headers: cab });
  if (q.method !== "POST") return erro("metodo", 405);
  if (+(q.headers.get("content-length") ?? 0) > 14_000_000) return erro("grande", 413);
  let b: any; try { b = await q.json(); } catch { return erro("pedido"); }
  // a outra pessoa do "A dois": entra com o convite e só vê e muda essa parte
  if (["par-entrar", "par-cfg", "par-ler", "par-gravar"].includes(b?.a)) { try { return await outra(b); } catch (e) { console.error("par", String(e)); return erro("upstream_error", 502); } }
  // o resto: tem de ser a conta do Luís, confirmada pelo próprio Supabase
  const u = await fetch(`${URL_SB}/auth/v1/user`, { headers: { apikey: ANON || SRV, Authorization: q.headers.get("authorization") ?? "" } });
  if (!u.ok) return erro("nao_autorizado", 401);
  const eu = await u.json();
  if (String(eu.email).toLowerCase() !== EMAIL || !eu.id) return erro("nao_autorizado", 403);
  const id = eu.id as string, temGoogle = !!(env("GOOGLE_CLIENT_ID") && env("GOOGLE_CLIENT_SECRET"));
  const refresh = async () => { const r = await tab(`agenda_google?select=refresh&owner=eq.${id}`); return r.ok ? (await r.json())[0]?.refresh as string | undefined : undefined; };

  if (b.a === "estado") {
    const r = await tab(`agenda_ia?select=n&owner=eq.${id}&dia=eq.${new Date().toISOString().slice(0, 10)}`);
    return resp({ google: !!(await refresh()), temGoogle, ia: !!env("ANTHROPIC_API_KEY"), usadas: r.ok ? (await r.json())[0]?.n ?? 0 : 0, limite: LIMITE });
  }
  if (b.a === "par-estado") { const r = await tab(`agenda_par_tok?select=criado,visto&tipo=eq.aparelho&owner=eq.${id}&order=criado`); return r.ok ? resp({ aparelhos: await r.json() }) : erro("upstream_error", 502); }
  if (b.a === "par-convite" || b.a === "par-atualiza") {
    const c = cfgLimpa(b.cfg); if (!c.conj || !c.nome || !c.eu) return erro("pedido");
    if (b.a === "par-atualiza") { const r = await tab(`agenda_par?owner=eq.${id}`, { method: "PATCH", body: JSON.stringify({ cfg: c }) }); return r.ok ? resp({ ok: true }) : erro("upstream_error", 502); }
    const r = await tab("agenda_par?on_conflict=owner", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify([{ owner: id, cfg: c }]) }); if (!r.ok) return erro("upstream_error", 502);
    await tab(`agenda_par_tok?owner=eq.${id}&tipo=eq.convite`, { method: "DELETE" }); const t = segredo();
    const s = await tab("agenda_par_tok", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify([{ h: await sha(t), owner: id, tipo: "convite", expira: new Date(Date.now() + 7 * 864e5).toISOString() }]) });
    return s.ok ? resp({ convite: t }) : erro("upstream_error", 502);
  }
  if (b.a === "par-retira") { const r = await tab(`agenda_par_tok?owner=eq.${id}`, { method: "DELETE" }), s = await tab(`agenda_par?owner=eq.${id}`, { method: "DELETE" }); return r.ok && s.ok ? resp({ ok: true }) : erro("upstream_error", 502); }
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
