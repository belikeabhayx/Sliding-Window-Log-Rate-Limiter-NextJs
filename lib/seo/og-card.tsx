import { ImageResponse } from "next/og";

export interface OgCardOptions {
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly pills: readonly string[];
  readonly visualKind: "simulator" | "guide" | "about";
}

export const OG_SIZE = {
  width: 1200,
  height: 630,
};

function SimulatorVisual() {
  const row1 = ["4.6s", "4.1s", "3.5s", "2.8s", "2.1s"];
  const row2 = ["1.4s", "0.7s", "", "", ""];

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "16px",
      }}
    >
      {/* 1. User Node */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <div
          style={{
            width: "64px",
            height: "64px",
            borderRadius: "16px",
            backgroundColor: "#eef2ff",
            border: "2px solid #a5b4fc",
            color: "#4338ca",
            fontSize: "24px",
            fontWeight: 800,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          A
        </div>
        <div
          style={{
            display: "flex",
            fontSize: "14px",
            fontWeight: 700,
            color: "#0f172a",
          }}
        >
          Alice
        </div>
      </div>

      {/* 2. Dashed Connector */}
      <svg width="84" height="32" viewBox="0 0 84 32">
        <line
          x1="4"
          y1="16"
          x2="80"
          y2="16"
          stroke="#cbd5e1"
          strokeWidth="3"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />
        <circle cx="48" cy="16" r="6" fill="#4f46e5" />
      </svg>

      {/* 3. Sliding Window Log Vessel */}
      <div
        style={{
          width: "396px",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#ffffff",
          border: "2px solid #cbd5e1",
          borderRadius: "18px",
          padding: "14px 16px",
          gap: "10px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "12px",
              fontWeight: 700,
              color: "#64748b",
            }}
          >
            -5s (Prune)
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "12px",
              fontWeight: 700,
              color: "#4f46e5",
            }}
          >
            Now
          </div>
        </div>

        {/* Rolling track */}
        <div
          style={{
            width: "100%",
            height: "28px",
            borderRadius: "10px",
            backgroundColor: "#f1f5f9",
            border: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 18px",
          }}
        >
          {[14, 28, 44, 62, 78, 88, 94].map((x) => (
            <div
              key={x}
              style={{
                width: "8px",
                height: "16px",
                borderRadius: "9999px",
                backgroundColor: "#4f46e5",
                display: "flex",
              }}
            />
          ))}
        </div>

        {/* 2x5 Slot Grid */}
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ display: "flex", gap: "8px" }}>
            {row1.map((val, i) => (
              <div
                key={`r1-${i}`}
                style={{
                  flex: 1,
                  height: "30px",
                  borderRadius: "8px",
                  backgroundColor: "#fbbf24",
                  border: "1px solid #f59e0b",
                  color: "#451a03",
                  fontSize: "12px",
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {val}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            {row2.map((val, i) => (
              <div
                key={`r2-${i}`}
                style={{
                  flex: 1,
                  height: "30px",
                  borderRadius: "8px",
                  backgroundColor: val ? "#fbbf24" : "#f1f5f9",
                  border: val ? "1px solid #f59e0b" : "1.5px dashed #cbd5e1",
                  color: "#451a03",
                  fontSize: "12px",
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {val}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Branching Bezier Curves */}
      <svg width="104" height="148" viewBox="0 0 104 148">
        <path
          d="M 2 66 C 40 66, 56 28, 102 28"
          fill="none"
          stroke="#10b981"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M 2 82 C 40 82, 56 120, 102 120"
          fill="none"
          stroke="#f43f5e"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="62" cy="40" r="5.5" fill="#10b981" />
        <circle cx="62" cy="108" r="5.5" fill="#f43f5e" />
      </svg>

      {/* 5. Allowed & Blocked Outcome Cards */}
      <div
        style={{
          width: "196px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "#ffffff",
            border: "1.5px solid #a7f3d0",
            borderRadius: "14px",
            padding: "12px 14px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "8px",
                backgroundColor: "#10b981",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ffffff"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "14px",
                fontWeight: 700,
                color: "#0f172a",
              }}
            >
              Allowed
            </div>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "22px",
              fontWeight: 800,
              color: "#059669",
            }}
          >
            14
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "#ffffff",
            border: "1.5px solid #fecdd3",
            borderRadius: "14px",
            padding: "12px 14px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "8px",
                backgroundColor: "#f43f5e",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ffffff"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "14px",
                fontWeight: 700,
                color: "#0f172a",
              }}
            >
              Blocked
            </div>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "22px",
              fontWeight: 800,
              color: "#e11d48",
            }}
          >
            3
          </div>
        </div>
      </div>
    </div>
  );
}

function GuideVisual() {
  const steps = [
    { num: "01", title: "Prune", formula: "t > now - window" },
    { num: "02", title: "Evaluate", formula: "active + cost <= limit" },
    { num: "03", title: "Record", formula: "append now to log" },
    { num: "04", title: "Retry-After", formula: "target + window - now" },
  ];

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "14px",
      }}
    >
      {steps.map((s) => (
        <div
          key={s.num}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#ffffff",
            border: "1.5px solid #e2e8f0",
            borderRadius: "14px",
            padding: "16px 18px",
            gap: "6px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "13px",
              fontWeight: 800,
              color: "#4f46e5",
            }}
          >
            {s.num}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "18px",
              fontWeight: 700,
              color: "#0f172a",
            }}
          >
            {s.title}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "14px",
              color: "#475569",
              fontWeight: 600,
            }}
          >
            {s.formula}
          </div>
        </div>
      ))}
    </div>
  );
}

function AboutVisual() {
  const cards = [
    {
      tag: "Manifest V3",
      name: "Borderly v2.0.0",
      win: "Chrome Web Store · 100% local inspection",
    },
    {
      tag: "Next.js 16 · WooCommerce",
      name: "Marine Part System",
      win: "TTFB cut from >1.8s to <120ms · 4 locales",
    },
    {
      tag: "Payload CMS 3 · Postgres",
      name: "Province Immigration",
      win: "33 collections · 13 calculators · 159 redirects",
    },
  ];

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        alignItems: "stretch",
        justifyContent: "space-between",
        gap: "16px",
      }}
    >
      {cards.map((c) => (
        <div
          key={c.name}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#ffffff",
            border: "1.5px solid #e2e8f0",
            borderRadius: "14px",
            padding: "16px 18px",
            gap: "8px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "12px",
              fontWeight: 700,
              color: "#4f46e5",
            }}
          >
            {c.tag}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "18px",
              fontWeight: 700,
              color: "#0f172a",
            }}
          >
            {c.name}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "14px",
              color: "#475569",
            }}
          >
            {c.win}
          </div>
        </div>
      ))}
    </div>
  );
}

export function renderOgCard({
  eyebrow,
  title,
  subtitle,
  pills,
  visualKind,
}: OgCardOptions): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundImage:
            "linear-gradient(135deg, #f8fafc 0%, #eef2ff 52%, #f1f5f9 100%)",
          padding: "32px",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#ffffff",
            border: "1.5px solid #e2e8f0",
            borderRadius: "28px",
            boxShadow: "0 24px 60px -18px rgba(15, 23, 42, 0.12)",
            padding: "34px 44px",
          }}
        >
          {/* Row 1: Brand Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "11px",
                  backgroundColor: "#4f46e5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 6h16" />
                  <path d="M4 12h10" />
                  <path d="M4 18h14" />
                  <circle cx="18" cy="12" r="2" />
                </svg>
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: "22px",
                  fontWeight: 700,
                  color: "#0f172a",
                }}
              >
                Rate Limiter Lab
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                backgroundColor: "#eef2ff",
                border: "1px solid #c7d2fe",
                borderRadius: "9999px",
                padding: "7px 16px",
                fontSize: "15px",
                fontWeight: 600,
                color: "#4338ca",
              }}
            >
              <div
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "9999px",
                  backgroundColor: "#10b981",
                  display: "flex",
                }}
              />
              <span>{eyebrow}</span>
            </div>
          </div>

          {/* Row 2: Headline & Subtitle */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: "44px",
                fontWeight: 800,
                lineHeight: 1.12,
                color: "#0f172a",
                letterSpacing: "-0.03em",
              }}
            >
              {title}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "20px",
                lineHeight: 1.38,
                color: "#475569",
              }}
            >
              {subtitle}
            </div>
          </div>

          {/* Row 3: Full-Width Visual Centerpiece */}
          <div
            style={{
              width: "100%",
              display: "flex",
              backgroundColor: "#f8fafc",
              border: "1.5px solid #e2e8f0",
              borderRadius: "20px",
              padding: "20px 26px",
            }}
          >
            {visualKind === "simulator" && <SimulatorVisual />}
            {visualKind === "guide" && <GuideVisual />}
            {visualKind === "about" && <AboutVisual />}
          </div>

          {/* Row 4: Footer Strip */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              {pills.map((pill) => (
                <div
                  key={pill}
                  style={{
                    display: "flex",
                    backgroundColor: "#f1f5f9",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    padding: "6px 12px",
                    fontSize: "14px",
                    fontWeight: 600,
                    color: "#334155",
                  }}
                >
                  {pill}
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                fontSize: "15px",
                fontWeight: 600,
                color: "#4f46e5",
              }}
            >
              Built by Abhay Chauhan · abhxy.com
            </div>
          </div>
        </div>
      </div>
    ),
    OG_SIZE
  );
}
