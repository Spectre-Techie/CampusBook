// tests/rls-booking.test.mjs
// Run: node --env-file=.env.local tests/rls-booking.test.mjs
import { createClient } from "@supabase/supabase-js";

const { NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: pub,
        SUPABASE_SECRET_KEY: secret, TEST_LEAD_EMAIL, TEST_LEAD_PASSWORD } = process.env;

const ROOM = "11111111-1111-1111-1111-111111111111";
const CLUB = "22222222-2222-2222-2222-222222222222";
const opts = { auth: { persistSession: false } };
const admin = createClient(url, secret, opts);
const lead = createClient(url, pub, opts);

const day = new Date(Date.now() + 40 * 864e5).toISOString().slice(0, 10);
const start = `${day}T20:00:00+01:00`;
const end = `${day}T21:00:00+01:00`;
const failures = [];
const check = (label, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`);
  if (!ok) failures.push(label);
};

const { data: room, error: roomError } = await admin.from("rooms")
  .select("id, is_active").eq("id", ROOM).maybeSingle();
if (roomError || !room || !room.is_active) {
  console.error("SETUP: room missing or inactive. Run the room insert in the SQL Editor first.");
  process.exit(2);
}

const { error: clubError } = await admin.from("clubs")
  .upsert({ id: CLUB, name: "TEST Club", status: "active" });
if (clubError) {
  console.error("SETUP: could not create test club:", clubError.message);
  process.exit(2);
}

const { data: users, error: usersError } = await admin.auth.admin.listUsers();
if (usersError) throw usersError;
const testUser = users.users.find((u) => u.email === TEST_LEAD_EMAIL);
if (!testUser) {
  console.error(`SETUP: no auth user with email ${TEST_LEAD_EMAIL}`);
  process.exit(2);
}
const leadProfileId = testUser.id;

const { error: linkError } = await admin.from("profiles")
  .update({ club_id: CLUB }).eq("id", leadProfileId);
if (linkError) { console.error("SETUP:", linkError.message); process.exit(2); }

// Assert the link before testing, so a mislinked lead fails loudly.
const { data: linkedProfile } = await admin.from("profiles")
  .select("club_id").eq("id", leadProfileId).single();
if (linkedProfile.club_id !== CLUB) {
  console.error("SETUP: lead is not linked to the test club");
  process.exit(2);
}

const { error: signInError } = await lead.auth.signInWithPassword({
  email: TEST_LEAD_EMAIL, password: TEST_LEAD_PASSWORD,
});
if (signInError) throw signInError;

const request = () => lead.rpc("create_booking_request", {
  p_room_id: ROOM, p_title: "RLS probe", p_purpose: null, p_expected_attendance: 10,
  p_starts_at: start, p_ends_at: end,
});
const setStatus = async (status) =>
  admin.from("clubs").update({ status }).eq("id", CLUB);

const created = [];
try {
  await setStatus("active");
  const active = await request();
  check("active club can request", !active.error, active.error?.code);
  if (active.data) created.push(active.data);

  await setStatus("suspended");
  const { data: s } = await admin.from("clubs").select("status").eq("id", CLUB).single();
  check("club is suspended before request", s?.status === "suspended", s?.status);
  const suspended = await request();
  check("suspended club cannot request",
    !!suspended.error && ["42501", "BK009"].includes(suspended.error.code),
    suspended.error?.code ?? "no error: insert succeeded");
  if (suspended.data) created.push(suspended.data);

  await setStatus("active");
  const { error: approvedError } = await lead.from("bookings").insert({
    room_id: ROOM, club_id: CLUB, requested_by: leadProfileId, title: "RLS direct",
    period: `[${start},${end})`, status: "approved",
  });
  check("lead cannot insert an approved booking directly",
    approvedError?.code === "42501", approvedError?.code ?? "no error");
} finally {
  await setStatus("active");
  for (const id of created) {
    await admin.from("audit_log").delete().eq("booking_id", id);
    await admin.from("bookings").delete().eq("id", id);
  }
}

console.log(failures.length ? `\n${failures.length} FAILED` : "\nALL PASSED");
process.exit(failures.length ? 1 : 0);
