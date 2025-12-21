import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

// Base Brand Colors
const colors = {
  bgDark: "#0A0B0D",
  bgCard: "#32353D",
  blue: "#0033A0",
  white: "#FFFFFF",
  gray50: "#717886",
  gray60: "#5B616E",
  gray80: "#32353D",
  red: "#EE2737",
  green: "#5BC500",
  yellow: "#FFD700",
  cerulean: "#0090DE",
};

function getRiskColor(level: string): string {
  switch (level) {
    case "critical":
    case "high":
      return colors.red;
    case "medium":
      return colors.yellow;
    default:
      return colors.green;
  }
}

function getRiskLabel(level: string): string {
  switch (level) {
    case "critical":
      return "CRITICAL";
    case "high":
      return "HIGH";
    case "medium":
      return "MEDIUM";
    default:
      return "LOW";
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  // Extract parameters from URL
  const appName = searchParams.get("name") || "Unknown App";
  const origin = searchParams.get("origin") || "";
  const score = parseInt(searchParams.get("score") || "0", 10);
  const level = searchParams.get("level") || "low";
  const failCount = parseInt(searchParams.get("fails") || "0", 10);
  const warnCount = parseInt(searchParams.get("warns") || "0", 10);
  const passCount = parseInt(searchParams.get("passes") || "0", 10);
  const chains = searchParams.get("chains") || "";
  const highRiskCaps = parseInt(searchParams.get("highRiskCaps") || "0", 10);
  const heroUrl = searchParams.get("heroUrl") || "";
  const iconUrl = searchParams.get("iconUrl") || "";
  const logoUrl = new URL("/brand/vigil-logo-5.svg", request.url).toString();

  const riskColor = getRiskColor(level);
  const riskLabel = getRiskLabel(level);

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          backgroundColor: colors.bgDark,
          fontFamily: "system-ui, -apple-system, sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Background gradient overlay */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `radial-gradient(circle at 20% 20%, rgba(0, 144, 222, 0.08) 0%, transparent 50%), 
                         radial-gradient(circle at 80% 80%, rgba(0, 144, 222, 0.05) 0%, transparent 50%)`,
            display: "flex",
          }}
        />

        {/* Main content container */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            flex: 1,
            padding: "40px",
            gap: "40px",
            position: "relative",
            zIndex: 1,
          }}
        >
          {/* Left: Preview Image */}
          <div
            style={{
              width: "400px",
              height: "100%",
              borderRadius: "24px",
              overflow: "hidden",
              backgroundColor: colors.bgCard,
              border: `1px solid ${colors.gray80}`,
              display: "flex",
              flexDirection: "column",
              position: "relative",
            }}
          >
            {/* Hero image area */}
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: heroUrl
                  ? "transparent"
                  : `linear-gradient(135deg, ${colors.gray80} 0%, ${colors.bgDark} 100%)`,
                position: "relative",
              }}
            >
              {heroUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={heroUrl}
                  alt=""
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                <div
                  style={{
                    display: "flex",
                    color: colors.gray60,
                    fontSize: "24px",
                    fontWeight: 500,
                  }}
                >
                  No Preview
                </div>
              )}
            </div>

            {/* App info at bottom */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "16px",
                padding: "20px",
                backgroundColor: "rgba(10, 11, 13, 0.95)",
                borderTop: `1px solid ${colors.gray80}`,
              }}
            >
              {/* Icon */}
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "12px",
                  backgroundColor: colors.gray80,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                {iconUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={iconUrl}
                    alt=""
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "24px",
                      height: "24px",
                      backgroundColor: colors.blue,
                      borderRadius: "4px",
                      display: "flex",
                    }}
                  />
                )}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                <div
                  style={{
                    color: colors.white,
                    fontSize: "18px",
                    fontWeight: 600,
                    display: "flex",
                  }}
                >
                  {appName.length > 24 ? appName.slice(0, 24) + "..." : appName}
                </div>
                <div
                  style={{
                    color: colors.gray50,
                    fontSize: "14px",
                    display: "flex",
                  }}
                >
                  {origin.replace(/^https?:\/\//, "").slice(0, 30)}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Scan Results */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              gap: "24px",
            }}
          >
            {/* Header */}
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    backgroundColor: "rgba(50, 53, 61, 0)",
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={logoUrl}
                    alt=""
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                    }}
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "2px",
                  }}
                >
                  <div
                    style={{
                      color: colors.white,
                      fontSize: "28px",
                      fontWeight: 700,
                      letterSpacing: "-0.02em",
                      display: "flex",
                    }}
                  >
                    Vigil Scan Report
                  </div>
                  <div
                    style={{
                      color: colors.gray50,
                      fontSize: "14px",
                      display: "flex",
                    }}
                  >
                    Mini App Safety Scanner
                  </div>
                </div>
              </div>
            </div>

            {/* Risk Score Card */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                padding: "24px",
                backgroundColor: colors.bgCard,
                borderRadius: "16px",
                border: `1px solid ${colors.gray80}`,
                gap: "16px",
              }}
            >
              {/* Score + Risk */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <div
                    style={{
                      color: colors.gray50,
                      fontSize: "14px",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      display: "flex",
                    }}
                  >
                    Risk Score
                  </div>
                  <div
                    style={{
                      color: colors.white,
                      fontSize: "48px",
                      fontWeight: 700,
                      display: "flex",
                    }}
                  >
                    {score}
                    <span style={{ color: colors.gray60, fontSize: "24px", marginLeft: "4px" }}>/100</span>
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    padding: "12px 24px",
                    backgroundColor: riskColor,
                    borderRadius: "8px",
                    color: colors.white,
                    fontSize: "20px",
                    fontWeight: 700,
                    letterSpacing: "0.02em",
                  }}
                >
                  {riskLabel}
                </div>
              </div>

              {/* Stats row */}
              <div
                style={{
                  display: "flex",
                  gap: "24px",
                  paddingTop: "16px",
                  borderTop: `1px solid ${colors.gray80}`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div
                    style={{
                      width: "12px",
                      height: "12px",
                      borderRadius: "50%",
                      backgroundColor: colors.red,
                      display: "flex",
                    }}
                  />
                  <span style={{ color: colors.white, fontSize: "16px", fontWeight: 600, display: "flex" }}>
                    {failCount} FAIL
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div
                    style={{
                      width: "12px",
                      height: "12px",
                      borderRadius: "50%",
                      backgroundColor: colors.yellow,
                      display: "flex",
                    }}
                  />
                  <span style={{ color: colors.white, fontSize: "16px", fontWeight: 600, display: "flex" }}>
                    {warnCount} WARN
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div
                    style={{
                      width: "12px",
                      height: "12px",
                      borderRadius: "50%",
                      backgroundColor: colors.green,
                      display: "flex",
                    }}
                  />
                  <span style={{ color: colors.white, fontSize: "16px", fontWeight: 600, display: "flex" }}>
                    {passCount} PASS
                  </span>
                </div>
              </div>
            </div>

            {/* Insights row */}
            <div style={{ display: "flex", gap: "16px" }}>
              {/* Chains */}
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  padding: "20px",
                  backgroundColor: colors.bgCard,
                  borderRadius: "12px",
                  border: `1px solid ${colors.gray80}`,
                  gap: "8px",
                }}
              >
                <div
                  style={{
                    color: colors.gray50,
                    fontSize: "12px",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    display: "flex",
                  }}
                >
                  ⛓️ Chains
                </div>
                <div
                  style={{
                    color: colors.white,
                    fontSize: "18px",
                    fontWeight: 600,
                    display: "flex",
                  }}
                >
                  {chains || "None specified"}
                </div>
              </div>

              {/* High-risk permissions */}
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  padding: "20px",
                  backgroundColor: colors.bgCard,
                  borderRadius: "12px",
                  border: `1px solid ${colors.gray80}`,
                  gap: "8px",
                }}
              >
                <div
                  style={{
                    color: colors.gray50,
                    fontSize: "12px",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    display: "flex",
                  }}
                >
                  🔐 High-risk Permissions
                </div>
                <div
                  style={{
                    color: highRiskCaps > 0 ? colors.red : colors.green,
                    fontSize: "18px",
                    fontWeight: 600,
                    display: "flex",
                  }}
                >
                  {highRiskCaps > 0 ? `${highRiskCaps} detected` : "None"}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "auto",
              }}
            >
              <div
                style={{
                  color: colors.gray60,
                  fontSize: "14px",
                  display: "flex",
                }}
              >
                Scanned with Vigil • base.app
              </div>
              <div
                style={{
                  color: colors.cerulean,
                  fontSize: "14px",
                  fontWeight: 600,
                  display: "flex",
                }}
              >
                Scan before you open.
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
