import { ImageResponse } from "next/og";
import { NextResponse, type NextRequest } from "next/server";
import {
  generatePassQrDataUrl,
  getPassReferenceCode,
  getVerificationUrl,
} from "@/lib/bookings/pass";
import { createClient } from "@/lib/supabase/server";
import { formatCampusDateTime, formatCampusTime } from "@/lib/time/campus";

type JoinedRoom = {
  name: string;
  location: string | null;
  capacity: number;
};

type JoinedClub = {
  name: string;
  faculty_or_department: string | null;
};

type RawBookingForPass = {
  id: string;
  title: string;
  status: string;
  expected_attendance: number | null;
  period: string;
  decided_at: string | null;
  rooms: JoinedRoom | JoinedRoom[] | null;
  clubs: JoinedClub | JoinedClub[] | null;
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function unwrapOne<T>(val: T | T[] | null): T | null {
  if (!val) return null;
  return Array.isArray(val) ? (val[0] ?? null) : val;
}

function parsePgRange(
  range: string
): { startsAt: string; endsAt: string } | null {
  const cleaned = range.trim().replace(/^[\[(]/, "").replace(/[\])]$/, "");
  const parts = cleaned.split(",");
  if (parts.length !== 2) return null;
  const startsAt = parts[0].trim().replace(/^"|"$/g, "");
  const endsAt = parts[1].trim().replace(/^"|"$/g, "");
  return startsAt && endsAt ? { startsAt, endsAt } : null;
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  if (!UUID_PATTERN.test(id)) {
    return NextResponse.json({ error: "Invalid booking ID" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, title, status, expected_attendance, period, decided_at, rooms(name, location, capacity), clubs(name, faculty_or_department)"
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const booking = data as RawBookingForPass;
  if (booking.status !== "approved") {
    return NextResponse.json(
      { error: "Venue passes are issued only for approved bookings" },
      { status: 403 }
    );
  }

  const room = unwrapOne(booking.rooms);
  const club = unwrapOne(booking.clubs);
  const parsed = parsePgRange(booking.period);
  const refCode = getPassReferenceCode(booking.id);
  const verificationUrl = getVerificationUrl(
    booking.id,
    process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin
  );
  const qrDataUrl = await generatePassQrDataUrl(verificationUrl);

  const timeWindowLabel = parsed
    ? `${formatCampusDateTime(parsed.startsAt)} – ${formatCampusTime(parsed.endsAt)}`
    : booking.period;
  const approvedLabel = booking.decided_at
    ? formatCampusDateTime(booking.decided_at)
    : "Confirmed";
  const venueLabel = room
    ? room.location
      ? `${room.name} · ${room.location}`
      : room.name
    : "Campus Venue";
  const orgLine = club?.faculty_or_department
    ? `${club.name} · ${club.faculty_or_department}`
    : (club?.name ?? "Registered Student Organization");
  const attendanceLabel = booking.expected_attendance
    ? room?.capacity
      ? `${booking.expected_attendance} guests (Max ${room.capacity})`
      : `${booking.expected_attendance} guests`
    : "—";

  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: "#F2F0EC",
          padding: 36,
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          color: "#0F172A",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#F8F7F4",
            border: "2px solid #DDD9D0",
            borderRadius: 16,
            overflow: "hidden",
          }}
        >
          {/* Top Forest Green Institutional Header Band */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: "#166534",
              color: "#FFFFFF",
              padding: "24px 36px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 8,
                  backgroundColor: "#14532D",
                  border: "1px solid rgba(255,255,255,0.25)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 32 32"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect
                    x="6"
                    y="8"
                    width="20"
                    height="18"
                    rx="3"
                    stroke="#FFFFFF"
                    strokeWidth="2.2"
                  />
                  <path
                    d="M11 5.5V10M21 5.5V10M6 13H26"
                    stroke="#FFFFFF"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M11.8 19.3L14.7 22.2L20.6 16.3"
                    stroke="#FFFFFF"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: "0.12em",
                    color: "#DCFCE7",
                  }}
                >
                  CAMPUSBOOK · OFFICIAL VENUE BOOKING PERMIT
                </div>
                <div style={{ fontSize: 22, fontWeight: 700 }}>
                  Authorized Campus Facility Pass
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  backgroundColor: "#DCFCE7",
                  color: "#14532D",
                  fontSize: 14,
                  fontWeight: 700,
                  padding: "6px 14px",
                  borderRadius: 999,
                  letterSpacing: "0.06em",
                }}
              >
                APPROVED
              </div>
              <div
                style={{
                  backgroundColor: "#14532D",
                  color: "#FFFFFF",
                  fontSize: 16,
                  fontWeight: 700,
                  padding: "6px 14px",
                  borderRadius: 8,
                  letterSpacing: "0.04em",
                }}
              >
                {refCode}
              </div>
            </div>
          </div>

          {/* Main Body + QR Verification Stub */}
          <div style={{ display: "flex", flex: 1 }}>
            {/* Left Main Particulars */}
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: "32px 36px",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#166534",
                    letterSpacing: "0.08em",
                  }}
                >
                  EVENT TITLE
                </div>
                <div
                  style={{
                    fontSize: 36,
                    fontWeight: 700,
                    lineHeight: 1.15,
                    color: "#0F172A",
                  }}
                >
                  {booking.title}
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: 20,
                    color: "#3E4C5E",
                    marginTop: 4,
                  }}
                >
                  {orgLine}
                </div>
              </div>

              {/* Structured Details Grid */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 20,
                  borderTop: "1px solid #DDD9D0",
                  paddingTop: 24,
                }}
              >
                <div style={{ display: "flex", gap: 32 }}>
                  <div
                    style={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      gap: 4,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#3E4C5E",
                        letterSpacing: "0.06em",
                      }}
                    >
                      VENUE &amp; LOCATION
                    </div>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 700,
                        color: "#0F172A",
                      }}
                    >
                      {venueLabel}
                    </div>
                  </div>

                  <div
                    style={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      gap: 4,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#3E4C5E",
                        letterSpacing: "0.06em",
                      }}
                    >
                      AUTHORIZED TIME (CAMPUS TIME)
                    </div>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 700,
                        color: "#166534",
                      }}
                    >
                      {timeWindowLabel}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 32 }}>
                  <div
                    style={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      gap: 4,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#3E4C5E",
                        letterSpacing: "0.06em",
                      }}
                    >
                      APPROVED ATTENDANCE
                    </div>
                    <div
                      style={{
                        fontSize: 18,
                        fontWeight: 600,
                        color: "#0F172A",
                      }}
                    >
                      {attendanceLabel}
                    </div>
                  </div>

                  <div
                    style={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      gap: 4,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#3E4C5E",
                        letterSpacing: "0.06em",
                      }}
                    >
                      APPROVED ON
                    </div>
                    <div
                      style={{
                        fontSize: 18,
                        fontWeight: 600,
                        color: "#0F172A",
                      }}
                    >
                      {approvedLabel}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right QR Verification Stub */}
            <div
              style={{
                width: 320,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 14,
                backgroundColor: "#F2F0EC",
                borderLeft: "2px dashed #C8C3B9",
                padding: 28,
              }}
            >
              <div
                style={{
                  backgroundColor: "#FFFFFF",
                  padding: 12,
                  borderRadius: 12,
                  border: "1px solid #DDD9D0",
                  display: "flex",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrDataUrl}
                  alt="Permit verification QR code"
                  width={208}
                  height={208}
                />
              </div>
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  color: "#0F172A",
                  textAlign: "center",
                }}
              >
                Scan to verify live status
              </div>
              <div
                style={{
                  fontSize: 13,
                  color: "#3E4C5E",
                  textAlign: "center",
                  lineHeight: 1.4,
                }}
              >
                Security personnel may scan this code to confirm live approval
                status.
              </div>
            </div>
          </div>

          {/* Footer Notice */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: "1px solid #DDD9D0",
              backgroundColor: "#EAE7E1",
              padding: "14px 36px",
              fontSize: 13,
              color: "#3E4C5E",
            }}
          >
            <span>
              Valid only for the venue and time window stated above. Includes a
              15-minute setup/cleanup gap afterward.
            </span>
            <span style={{ fontWeight: 700, color: "#0F172A" }}>{refCode}</span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 680,
    }
  );

  const pngBuffer = await image.arrayBuffer();
  return new NextResponse(pngBuffer, {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Content-Length": String(pngBuffer.byteLength),
      "Content-Disposition": `attachment; filename="CampusBook-Pass-${refCode}.png"`,
      "Cache-Control": "private, no-store",
    },
  });
}
