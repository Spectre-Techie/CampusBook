// Run: node --env-file=.env.local tests/cancel-booking.test.mjs
// Setup and teardown use the secret key. Every cancel assertion uses the
// lead's own session, so RLS and the time rule are genuinely exercised.
import { createClient } from "@supabase/supabase-js";

const { NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: pub,
        SUPABASE_SECRET_KEY: secret, TEST_LEAD_EMAIL, TEST_LEAD_PASSWORD } = process.env;

const ROOM = "11111111-1111-1111-1111-111111111111";
const CLUB = "22222222-2222-2222-2222-222222222222";
const OTHER_CLUB = "33333333-3333-3333-3333-333333333333";
const opts = { auth: { persistSession: false } };
const admin = createClient(url, secret, opts);
const lead = createClient(url, pub, opts);

const failures = [];
const check = (label, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`);
  if (!ok) failures.push(label);
};

// Campus-local timestamps (Africa/Lagos, +01:00)
const soon = new Date(Date.now() + 30 * 60_000).toISOString(); // inside the one-hour window
const later = new Date(Date.now() + 3 * 864e5).toISOString();  // well outside it

// ---- Setup (secret key) ----
const { data: users, error: uErr } = await admin.auth.admin.listUsers();
if (uErr) throw uErr;
const leadUser = users.users.find((u) => u.email === TEST_LEAD_EMAIL);
if (!leadUser) { console.error("SETUP: test lead not found"); process.exit(2); }

await admin.from("clubs").upsert([
  { id: CLUB, name: "TEST Club", status: "active" },
  { id: OTHER_CLUB, name: "TEST Other", status: "active" },
]);
await admin.from("profiles").update({ club_id: CLUB }).eq("id", leadUser.id);

// Clear any previous run's rows, scoped to this test's titles only.
const { data: stale } = await admin.from("bookings").select("id").like("title", "CXL %");
const staleIds = (stale ?? []).map((r) => r.id);
if (staleIds.length) await admin.from("audit_log").delete().in("booking_id", staleIds);
await admin.from("bookings").delete().like("title", "CXL %");

// Seed one booking owned by OTHER_CLUB, to test cross-club refusal.
const { data: other, error: otherErr } = await admin.from("bookings").insert({
  room_id: ROOM, club_id: OTHER_CLUB, requested_by: leadUser.id,
  title: "CXL foreign", period: `[${later},${new Date(new Date(later).getTime() + 3600e3).toISOString()})`,
  status: "pending",
}).select("id").single();
if (otherErr) { console.error("SETUP:", otherErr.message); process.exit(2); }

const { error: signErr } = await lead.auth.signInWithPassword({
  email: TEST_LEAD_EMAIL, password: TEST_LEAD_PASSWORD,
});
if (signErr) throw signErr;

const cancel = (id, reason = null) =>
  lead.rpc("cancel_booking_request", { p_booking_id: id, p_reason: reason });

// Lead's own bookings, created as the lead through the real function.
const mk = async (title, from, to) => {
  const { data, error } = await lead.rpc("create_booking_request", {
    p_room_id: ROOM, p_title: title, p_purpose: null, p_expected_attendance: 10,
    p_starts_at: from, p_ends_at: to,
  });
  if (error) throw new Error(`SETUP create ${title}: ${error.message}`);
  return data;
};

const laterEnd = new Date(new Date(later).getTime() + 3600e3).toISOString();
const ownLater = await mk("CXL own later", later, laterEnd);
const ownSoon = await mk("CXL own soon", soon,
  new Date(new Date(soon).getTime() + 3600e3).toISOString());

// ---- Assertions ----
const r1 = await cancel(ownLater, "Venue no longer needed");
check("own pending booking, outside window, can be cancelled", !r1.error, r1.error?.code);

const { data: row1 } = await admin.from("bookings").select("status, decision_reason").eq("id", ownLater).single();
check("cancelled status and reason stored", row1?.status === "cancelled" && row1?.decision_reason === "Venue no longer needed", row1?.status);

const { data: aud } = await admin.from("audit_log")
  .select("action").eq("booking_id", ownLater);
const counts = Object.fromEntries(
  ["created", "cancelled"].map((k) => [k, (aud ?? []).filter((a) => a.action === k).length])
);
check("audit: exactly one created and one cancelled row",
  counts.created === 1 && counts.cancelled === 1, JSON.stringify(counts));

const r2 = await cancel(ownSoon);
check("inside the one-hour window is refused (BK012)", r2.error?.code === "BK012", r2.error?.code ?? "accepted");

const r3 = await cancel(other.id);
check("another club's booking is not visible, so not found (BK010)",
  r3.error?.code === "BK010", r3.error?.code ?? "accepted");

const { data: foreign } = await admin.from("bookings").select("status").eq("id", other.id).single();
check("another club's booking is unchanged", foreign?.status === "pending", foreign?.status);

const r4 = await cancel(ownLater);
check("cancelling an already-cancelled booking is refused (BK011)",
  r4.error?.code === "BK011", r4.error?.code ?? "accepted");

const { data: freed, error: freeErr } = await lead.rpc("create_booking_request", {
  p_room_id: ROOM, p_title: "CXL reuse slot", p_purpose: null, p_expected_attendance: 10,
  p_starts_at: later, p_ends_at: laterEnd,
});
check("cancelled slot is reusable", !freeErr && !!freed, freeErr?.code ?? "accepted");

const approvedId = await mk("CXL approved then freed", later, laterEnd);
await admin.from("bookings").update({ status: "approved", decided_at: new Date().toISOString() })
  .eq("id", approvedId);
const freedApproved = await cancel(approvedId);
check("approved booking can be cancelled", !freedApproved.error, freedApproved.error?.code);
const rebook = await lead.rpc("create_booking_request", {
  p_room_id: ROOM, p_title: "CXL rebook freed", p_purpose: null, p_expected_attendance: 10,
  p_starts_at: later, p_ends_at: laterEnd,
});
check("slot and buffer of a cancelled approved booking are reusable",
  !rebook.error, rebook.error?.code ?? "accepted");

// ---- Cleanup (secret key, scoped to CXL titles) ----
const { data: mine } = await admin.from("bookings").select("id").like("title", "CXL %");
const ids = (mine ?? []).map((r) => r.id);
if (ids.length) await admin.from("audit_log").delete().in("booking_id", ids);
await admin.from("bookings").delete().in("id", ids);
await admin.from("clubs").delete().eq("id", OTHER_CLUB);

console.log(failures.length ? `\n${failures.length} FAILED` : "\nALL PASSED");
process.exit(failures.length ? 1 : 0);
