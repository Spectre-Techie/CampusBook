// Run: node --env-file=.env.local tests/booking-rules.test.mjs
// Setup/teardown use the secret key. Every booking assertion uses the lead's
// own session, so RLS and the database rules are genuinely exercised.
import { createClient } from "@supabase/supabase-js";

const { NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: pub,
        SUPABASE_SECRET_KEY: secret, TEST_LEAD_EMAIL, TEST_LEAD_PASSWORD } = process.env;

const ROOM = "11111111-1111-1111-1111-111111111111";
const CLUB = "22222222-2222-2222-2222-222222222222";
const opts = { auth: { persistSession: false } };
const admin = createClient(url, secret, opts);
const lead = createClient(url, pub, opts);

// Campus-local date 40 days out; all times are Africa/Lagos (+01:00).
const day = new Date(Date.now() + 40 * 864e5).toISOString().slice(0, 10);
const at = (hhmm) => `${day}T${hhmm}:00+01:00`;

const failures = [];
const check = (label, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`);
  if (!ok) failures.push(label);
};

const cleanupTestRows = async () => {
  const { data: brtBookings } = await admin
    .from("bookings")
    .select("id")
    .like("title", "BRT %");
  const brtIds = (brtBookings ?? []).map((b) => b.id);
  if (brtIds.length > 0) {
    await admin.from("audit_log").delete().in("booking_id", brtIds);
    await admin.from("bookings").delete().in("id", brtIds);
  }
  await admin.from("blackout_windows").delete().eq("room_id", ROOM).eq("label", "BRT lecture");
};

// ---- Setup (secret key) ----
const { data: users, error: uErr } = await admin.auth.admin.listUsers();
if (uErr) throw uErr;
const leadUser = users.users.find((u) => u.email === TEST_LEAD_EMAIL);
if (!leadUser) { console.error("SETUP: test lead not found"); process.exit(2); }

const { data: room } = await admin.from("rooms").select("id, is_active").eq("id", ROOM).maybeSingle();
if (!room?.is_active) { console.error("SETUP: test room missing or inactive"); process.exit(2); }

await admin.from("clubs").upsert({ id: CLUB, name: "TEST Club", status: "active" });
await admin.from("profiles").update({ club_id: CLUB }).eq("id", leadUser.id);
await cleanupTestRows();

const { error: blackoutErr } = await admin.from("blackout_windows").insert({
  room_id: ROOM, label: "BRT lecture",
  period: `[${at("09:00")},${at("11:00")})`,
});
if (blackoutErr) {
  console.error("SETUP: blackout insert failed:", blackoutErr.code, blackoutErr.message);
  process.exit(2);
}

const { error: signErr } = await lead.auth.signInWithPassword({
  email: TEST_LEAD_EMAIL, password: TEST_LEAD_PASSWORD,
});
if (signErr) throw signErr;

const request = (title, from, to, attendance = 40) =>
  lead.rpc("create_booking_request", {
    p_room_id: ROOM, p_title: title, p_purpose: null,
    p_expected_attendance: attendance, p_starts_at: at(from), p_ends_at: at(to),
  });

const approve = async (title) =>
  admin.from("bookings").update({ status: "approved", decided_at: new Date().toISOString() })
    .eq("title", title);

try {
  // ---- Buffer rules (overlap means a gap under 15 minutes) ----
  const a = await request("BRT A", "14:00", "16:00");
  check("A: 14:00-16:00 accepted", !a.error, a.error?.code);
  await approve("BRT A");

  const b = await request("BRT overlap", "16:10", "17:00");
  check("16:10 start inside A's buffer is refused", b.error?.code === "BK003", b.error?.code ?? "accepted");

  const c = await request("BRT B", "16:15", "17:00");
  check("16:15 start, exactly 15 min after A, is accepted", !c.error, c.error?.code);
  await approve("BRT B");

  const d = await request("BRT before A", "12:00", "13:50");
  check("ends 13:50, 10 min before A, is refused", d.error?.code === "BK003", d.error?.code ?? "accepted");

  const e = await request("BRT C", "12:00", "13:45");
  check("ends 13:45, exactly 15 min before A, is accepted", !e.error, e.error?.code);

  // ---- Blackout buffer (blackout 09:00-11:00, footprint to 11:15) ----
  const f = await request("BRT blackout", "11:10", "12:00");
  check("11:10 start inside blackout buffer is refused", f.error?.code === "BK007", f.error?.code ?? "accepted");

  const g = await request("BRT D", "11:15", "12:00");
  check("11:15 start, exactly after blackout buffer, is accepted", !g.error, g.error?.code);

  // ---- Business rules ----
  check("20-minute booking refused (BK004)",
    (await request("BRT short", "18:00", "18:20")).error?.code === "BK004");
  check("attendance above capacity refused (BK002)",
    (await request("BRT big", "18:00", "19:00", 60)).error?.code === "BK002");

  // ---- Read model returns times and labels, never titles ----
  const { data: busy, error: busyErr } = await lead.rpc("room_busy_periods",
    { p_room_id: ROOM, p_day: day });
  check("busy periods return bookings and blackout",
    !busyErr && busy.length >= 3, busyErr?.code ?? `${busy?.length ?? 0} rows`);
  check("busy periods expose no titles",
    !busy?.some((row) => "title" in row));
} finally {
  // ---- Cleanup (secret key, scoped strictly to BRT % rows) ----
  await cleanupTestRows();
}

console.log(failures.length ? `\n${failures.length} FAILED` : "\nALL PASSED");
process.exit(failures.length ? 1 : 0);
