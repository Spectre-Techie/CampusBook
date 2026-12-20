import { ImageResponse } from "next/og";

export const alt =
  "CampusBook — Conflict-free venue booking for student organizations";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F2F0EC",
          padding: "56px 64px",
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          color: "#0F172A",
        }}
      >
        {/* Top brand bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 10,
                backgroundColor: "#166534",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="28"
                height="28"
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
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: "-0.02em",
                color: "#0F172A",
              }}
            >
              CampusBook
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#F8F7F4",
              border: "1px solid #DDD9D0",
              borderRadius: 999,
              padding: "8px 18px",
              fontSize: 16,
              fontWeight: 600,
              color: "#166534",
            }}
          >
            University Co-Curricular Venue System
          </div>
        </div>

        {/* Center 2-column content */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 48,
          }}
        >
          {/* Left headline + description */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 20,
              width: 600,
            }}
          >
            <div
              style={{
                fontSize: 54,
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: "-0.025em",
                color: "#0F172A",
              }}
            >
              Conflict-free venue booking for student organizations
            </div>
            <div
              style={{
                fontSize: 22,
                lineHeight: 1.45,
                color: "#3E4C5E",
              }}
            >
              Self-service venue schedules, database-enforced 15-minute
              transition buffers, and accountable administrator approvals.
            </div>
          </div>

          {/* Right illustrative schedule card */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: 420,
              backgroundColor: "#F8F7F4",
              border: "1px solid #DDD9D0",
              borderRadius: 12,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "16px 20px",
                backgroundColor: "#F2F0EC",
                borderBottom: "1px solid #DDD9D0",
              }}
            >
              <div style={{ fontSize: 18, fontWeight: 700, color: "#0F172A" }}>
                Science Hall 101
              </div>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#166534",
                  backgroundColor: "#DCFCE7",
                  padding: "4px 10px",
                  borderRadius: 999,
                }}
              >
                15m buffer active
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 12,
                padding: 20,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "12px 14px",
                  borderRadius: 8,
                  backgroundColor: "#F2F0EC",
                  border: "1px solid #DDD9D0",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#0F172A" }}>
                    9:00 – 11:00 AM
                  </div>
                  <div style={{ fontSize: 13, color: "#3E4C5E" }}>
                    Blackout (sample)
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#3E4C5E",
                    backgroundColor: "#EAE7E1",
                    padding: "4px 10px",
                    borderRadius: 999,
                  }}
                >
                  Blocked
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "12px 14px",
                  borderRadius: 8,
                  backgroundColor: "#F8F7F4",
                  border: "1px solid #DDD9D0",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#0F172A" }}>
                    11:15 AM – 1:45 PM
                  </div>
                  <div style={{ fontSize: 13, color: "#3E4C5E" }}>
                    Open for requests
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#157E3C",
                    backgroundColor: "#DCFCE7",
                    padding: "4px 10px",
                    borderRadius: 999,
                  }}
                >
                  Available
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "12px 14px",
                  borderRadius: 8,
                  backgroundColor: "#F2F0EC",
                  border: "1px solid #DDD9D0",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#0F172A" }}>
                    2:00 – 4:15 PM
                  </div>
                  <div style={{ fontSize: 13, color: "#3E4C5E" }}>
                    Reserved (sample)
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#B15209",
                    backgroundColor: "#FEF3C7",
                    padding: "4px 10px",
                    borderRadius: 999,
                  }}
                >
                  Booked
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom institutional trust bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #DDD9D0",
            paddingTop: 20,
            fontSize: 16,
            fontWeight: 600,
            color: "#3E4C5E",
          }}
        >
          <div style={{ display: "flex", gap: 32 }}>
            <span>• 15-min transition buffer</span>
            <span>• Zero double-booking exclusion lock</span>
            <span>• Atomic audit trail</span>
          </div>
          <div style={{ color: "#166534" }}>campusbook</div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
