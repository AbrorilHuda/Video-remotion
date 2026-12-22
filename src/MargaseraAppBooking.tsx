import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const WIDTH = 1080;
const HEIGHT = 1920;
const FPS = 30;
const DURATION_IN_FRAMES = 480;

const COLORS = {
  bg: "#ffffff",
  bgSoft: "#f8fbff",
  glowLight: "#e0f2fe",
  glowMid: "#dbeafe",
  primary: "#0066cc",
  primaryDark: "#0052a3",
  secondary: "#0284c7",
  skySoft: "#eff6ff",
  text: "#0f172a",
  textMuted: "#475569",
  textSubtle: "#64748b",
  border: "#e2e8f0",
  borderBlue: "#bfdbfe",
  onlineGreen: "#10b981",
} as const;

const FONT_FAMILY =
  '"Inter", "Liberation Sans", "DejaVu Sans", "Noto Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const SAAS_SHADOW =
  "0 28px 70px rgba(15, 23, 42, 0.08), 0 8px 24px rgba(0, 102, 204, 0.08)";

const CARD_SHADOW_ACTIVE =
  "0 20px 44px rgba(0, 102, 204, 0.24), 0 6px 16px rgba(0, 102, 204, 0.14)";

const LightBackdrop: React.FC<{ frame: number }> = ({ frame }) => {
  const glowX = interpolate(frame, [0, DURATION_IN_FRAMES], [28, 72], clamp);
  const glowY = interpolate(frame, [0, DURATION_IN_FRAMES], [26, 44], clamp);
  const glowX2 = interpolate(frame, [0, DURATION_IN_FRAMES], [78, 22], clamp);
  const glowY2 = interpolate(frame, [0, DURATION_IN_FRAMES], [76, 62], clamp);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${glowX}% ${glowY}%, ${COLORS.glowLight} 0%, rgba(224, 242, 254, 0) 56%), radial-gradient(circle at ${glowX2}% ${glowY2}%, ${COLORS.glowMid} 0%, rgba(219, 234, 254, 0) 52%), linear-gradient(180deg, #ffffff 0%, ${COLORS.bgSoft} 100%)`,
        }}
      />
      {/* Ultra-subtle dot grid for modern SaaS app feel */}
      <AbsoluteFill
        style={{
          opacity: 0.42,
          backgroundImage:
            "radial-gradient(rgba(2, 132, 199, 0.14) 1.5px, transparent 1.5px)",
          backgroundSize: "48px 48px",
        }}
      />
    </AbsoluteFill>
  );
};

interface GrabLogoRevealProps {
  frame: number;
  width: number;
  glowSize?: number;
  liftProgress?: number;
  maxLiftY?: number;
  bounceProgress?: number;
}

const GrabLogoReveal: React.FC<GrabLogoRevealProps> = ({
  frame,
  width,
  glowSize = 620,
  liftProgress = 0,
  maxLiftY = 0,
  bounceProgress = 0,
}) => {
  const { fps } = useVideoConfig();

  const revealSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.9 },
  });

  const wipePercent = interpolate(revealSpring, [0, 1], [100, 0], clamp);
  const scale =
    interpolate(revealSpring, [0, 1], [0.88, 1]) * (1 + bounceProgress * 0.045);
  const opacity = interpolate(frame, [0, 12], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const glowScale = interpolate(frame, [0, 50], [0.58, 1.18], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const glowOpacity = interpolate(frame, [0, 18, 80], [0, 0.92, 0.72], clamp);

  const translateY = interpolate(liftProgress, [0, 1], [0, -maxLiftY]);

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `translateY(${translateY}px)`,
      }}
    >
      {/* Expanding soft blue radial glow behind logo */}
      <div
        style={{
          position: "absolute",
          width: glowSize,
          height: glowSize * 0.72,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(186, 230, 253, 0.95) 0%, rgba(219, 234, 254, 0.55) 42%, rgba(255, 255, 255, 0) 72%)",
          transform: `scale(${glowScale})`,
          opacity: glowOpacity,
          pointerEvents: "none",
        }}
      />

      {/* Crisp clip-path reveal + scale-up */}
      <div
        style={{
          position: "relative",
          transform: `scale(${scale})`,
          opacity,
          clipPath: `inset(0 ${wipePercent}% 0 0)`,
        }}
      >
        <Img
          src={staticFile("assets/logo-margasera.png")}
          style={{
            width,
            height: "auto",
            display: "block",
          }}
        />
      </div>
    </div>
  );
};

const CursorIcon: React.FC<{
  x: number;
  y: number;
  pressed?: boolean;
  opacity?: number;
}> = ({ x, y, pressed = false, opacity = 1 }) => {
  const scale = pressed ? 0.84 : 1;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-8px, -6px) scale(${scale})`,
        transformOrigin: "8px 6px",
        opacity,
        pointerEvents: "none",
        filter: "drop-shadow(0 10px 18px rgba(15, 23, 42, 0.28))",
        zIndex: 50,
      }}
    >
      <svg width="64" height="64" viewBox="0 0 36 36" fill="none">
        <path
          d="M7 4L28 16.5L18.2 19.3L14.5 29.5L7 4Z"
          fill="#0f172a"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

const StepIcon: React.FC<{
  name: "camera" | "calendar" | "user" | "shield";
  color: string;
  size?: number;
}> = ({ name, color, size = 34 }) => {
  if (name === "camera") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path
          d="M4 8.5C4 7.4 4.9 6.5 6 6.5H8.2L9.5 4.5H14.5L15.8 6.5H18C19.1 6.5 20 7.4 20 8.5V17.5C20 18.6 19.1 19.5 18 19.5H6C4.9 19.5 4 18.6 4 17.5V8.5Z"
          stroke={color}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="13" r="3.2" stroke={color} strokeWidth="2" />
      </svg>
    );
  }
  if (name === "calendar") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect
          x="4"
          y="6"
          width="16"
          height="14"
          rx="2.5"
          stroke={color}
          strokeWidth="2"
        />
        <path
          d="M4 10H20M8 4V7.5M16 4V7.5"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (name === "user") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="8.5" r="3.5" stroke={color} strokeWidth="2" />
        <path
          d="M5 19.5C5.6 16 8.4 14 12 14C15.6 14 18.4 16 19 19.5"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 3.5L19 6.5V11.8C19 16.2 16 19.3 12 20.5C8 19.3 5 16.2 5 11.8V6.5L12 3.5Z"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M9 12L11.2 14.2L15.2 10"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/* ---------------- SCENE 1: HOOK (0–90) ---------------- */

const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = 90;

  const sceneFadeOut = interpolate(frame, [duration - 10, duration], [1, 0], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });

  // Phrase 1: "Booking fotografer" (0..26)
  const p1Exit = interpolate(frame, [22, 28], [1, 0], clamp);
  const p1W1 = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.75 },
  });
  const p1W2 = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.75 },
  });

  // Phrase 2: "masih ribet chat?" (26..52)
  const p2Visible = frame >= 24 && frame <= 54;
  const p2Exit = interpolate(frame, [46, 52], [1, 0], clamp);
  const p2W1 = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: { damping: 14, stiffness: 160, mass: 0.72 },
  });
  const p2W2 = spring({
    frame: Math.max(0, frame - 31),
    fps,
    config: { damping: 14, stiffness: 160, mass: 0.72 },
  });
  const p2W3 = spring({
    frame: Math.max(0, frame - 36),
    fps,
    config: { damping: 13, stiffness: 165, mass: 0.7 },
  });

  // Phrase 3: "Sekarang cukup di" + Logo Margasera (50..90)
  const p3Frame = Math.max(0, frame - 50);
  const p3TextSpring = spring({
    frame: p3Frame,
    fps,
    config: { damping: 16, stiffness: 130, mass: 0.85 },
  });
  const ringProgress = interpolate(p3Frame, [0, 34], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        opacity: sceneFadeOut,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_FAMILY,
        padding: "0 80px",
      }}
    >
      {/* Phrase 1 */}
      {frame < 29 && (
        <div
          style={{
            position: "absolute",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 8,
            opacity: p1Exit,
          }}
        >
          <div
            style={{
              fontSize: 108,
              fontWeight: 800,
              color: COLORS.text,
              letterSpacing: "-0.035em",
              lineHeight: 1.04,
              transform: `translateY(${interpolate(p1W1, [0, 1], [48, 0])}px) scale(${interpolate(p1W1, [0, 1], [0.88, 1])})`,
              opacity: p1W1,
            }}
          >
            Booking
          </div>
          <div
            style={{
              fontSize: 108,
              fontWeight: 800,
              color: COLORS.primary,
              letterSpacing: "-0.035em",
              lineHeight: 1.04,
              transform: `translateY(${interpolate(p1W2, [0, 1], [48, 0])}px) scale(${interpolate(p1W2, [0, 1], [0.88, 1])})`,
              opacity: p1W2,
            }}
          >
            fotografer
          </div>
        </div>
      )}

      {/* Phrase 2 */}
      {p2Visible && (
        <div
          style={{
            position: "absolute",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 10,
            opacity: p2Exit,
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 24,
              alignItems: "baseline",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                fontSize: 98,
                fontWeight: 800,
                color: COLORS.text,
                letterSpacing: "-0.035em",
                transform: `translateY(${interpolate(p2W1, [0, 1], [46, 0])}px)`,
                opacity: p2W1,
              }}
            >
              masih
            </span>
            <span
              style={{
                fontSize: 98,
                fontWeight: 800,
                color: COLORS.secondary,
                letterSpacing: "-0.035em",
                transform: `translateY(${interpolate(p2W2, [0, 1], [46, 0])}px) scale(${interpolate(p2W2, [0, 1], [0.86, 1])})`,
                opacity: p2W2,
              }}
            >
              ribet
            </span>
          </div>
          <div
            style={{
              fontSize: 112,
              fontWeight: 800,
              color: COLORS.text,
              letterSpacing: "-0.035em",
              lineHeight: 1.04,
              transform: `translateY(${interpolate(p2W3, [0, 1], [46, 0])}px) scale(${interpolate(p2W3, [0, 1], [0.84, 1])})`,
              opacity: p2W3,
            }}
          >
            chat?
          </div>
        </div>
      )}

      {/* Phrase 3: "Sekarang cukup di" + Logo Margasera */}
      {frame >= 49 && (
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
          }}
        >
          {/* Expanding clean ring accent */}
          <div
            style={{
              position: "absolute",
              width: 560,
              height: 560,
              borderRadius: "50%",
              border: "2.5px solid rgba(0, 102, 204, 0.2)",
              transform: `scale(${interpolate(ringProgress, [0, 1], [0.5, 1.35])})`,
              opacity: interpolate(ringProgress, [0, 0.35, 1], [0, 0.8, 0]),
              pointerEvents: "none",
            }}
          />

          <div
            style={{
              position: "relative",
              zIndex: 2,
              fontSize: 54,
              fontWeight: 700,
              color: "#334155",
              letterSpacing: "-0.02em",
              marginBottom: 42,
              transform: `translateY(${interpolate(p3TextSpring, [0, 1], [26, 0])}px)`,
              opacity: p3TextSpring,
            }}
          >
            Sekarang cukup di
          </div>

          <GrabLogoReveal frame={p3Frame} width={590} glowSize={720} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ---------------- SCENE 2: UI MOCKUP APP (90–180) ---------------- */

const PhoneMockupScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = 90;

  const sceneOpacity =
    interpolate(frame, [0, 8], [0, 1], clamp) *
    interpolate(frame, [duration - 10, duration], [1, 0], {
      ...clamp,
      easing: Easing.in(Easing.cubic),
    });

  const phoneSpring = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 112, mass: 0.95 },
  });
  const phoneY = interpolate(phoneSpring, [0, 1], [520, 0]);
  const phoneRotate = interpolate(phoneSpring, [0, 1], [-2.4, 0]);

  // Smooth auto-scroll inside the phone screen (starting cleanly below Chrome bar y=108)
  const phoneInnerWidth = 516;
  const screenshotFullHeight = Math.round(phoneInnerWidth * (1024 / 454)); // ~1164px
  const chromeOffsetPx = Math.round(screenshotFullHeight * (108 / 1024)); // ~123px
  const scrollOffset = interpolate(frame, [10, 84], [0, 118], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const topPillSpring = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 130, mass: 0.85 },
  });

  const leftTagSpring = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 14, stiffness: 135, mass: 0.85 },
  });
  const rightTagSpring = spring({
    frame: Math.max(0, frame - 28),
    fps,
    config: { damping: 14, stiffness: 135, mass: 0.85 },
  });

  return (
    <AbsoluteFill
      style={{
        opacity: sceneOpacity,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Subtle eyebrow pill above phone */}
      <div
        style={{
          position: "absolute",
          top: 170,
          padding: "16px 34px",
          borderRadius: 999,
          backgroundColor: COLORS.skySoft,
          border: `1.5px solid ${COLORS.borderBlue}`,
          display: "flex",
          alignItems: "center",
          gap: 12,
          boxShadow: "0 12px 28px rgba(0, 102, 204, 0.1)",
          opacity: topPillSpring,
          transform: `translateY(${interpolate(topPillSpring, [0, 1], [-22, 0])}px)`,
        }}
      >
        <div
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            backgroundColor: COLORS.primary,
          }}
        />
        <span
          style={{
            fontSize: 28,
            fontWeight: 700,
            color: COLORS.primary,
            letterSpacing: "0.02em",
          }}
        >
          margasera.id/booking
        </span>
      </div>

      {/* Modern Smartphone Mockup */}
      <div
        style={{
          position: "relative",
          marginTop: 70,
          width: phoneInnerWidth + 32,
          height: 1096,
          borderRadius: 68,
          background: "linear-gradient(155deg, #1e293b 0%, #0f172a 100%)",
          padding: 16,
          boxSizing: "border-box",
          boxShadow:
            "0 44px 100px rgba(15, 23, 42, 0.24), 0 12px 30px rgba(0, 102, 204, 0.14), inset 0 0 0 2px rgba(255, 255, 255, 0.16)",
          transform: `translateY(${phoneY}px) rotate(${phoneRotate}deg)`,
        }}
      >
        {/* Dynamic island pill */}
        <div
          style={{
            position: "absolute",
            top: 28,
            left: "50%",
            transform: "translateX(-50%)",
            width: 126,
            height: 30,
            borderRadius: 999,
            backgroundColor: "#020617",
            zIndex: 20,
          }}
        />

        {/* Screen viewport */}
        <div
          style={{
            width: phoneInnerWidth,
            height: 1064,
            borderRadius: 52,
            backgroundColor: "#ffffff",
            overflow: "hidden",
            position: "relative",
          }}
        >
          {/* Clean minimal browser header */}
          <div
            style={{
              height: 98,
              paddingTop: 42,
              paddingLeft: 28,
              paddingRight: 28,
              backgroundColor: "#ffffff",
              borderBottom: "1px solid #e2e8f0",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              zIndex: 10,
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 22px",
                borderRadius: 999,
                backgroundColor: "#f1f5f9",
                fontSize: 20,
                fontWeight: 600,
                color: COLORS.textMuted,
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <rect
                  x="5"
                  y="11"
                  width="14"
                  height="9"
                  rx="2"
                  stroke="#0066cc"
                  strokeWidth="2.4"
                />
                <path
                  d="M8 11V8C8 5.8 9.8 4 12 4C14.2 4 16 5.8 16 8V11"
                  stroke="#0066cc"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
              margasera.id/booking
            </div>
          </div>

          {/* Scrolling real screenshot content */}
          <div
            style={{
              position: "relative",
              width: "100%",
              height: 966,
              overflow: "hidden",
            }}
          >
            <Img
              src={staticFile("assets/booking-ui.jpg")}
              style={{
                position: "absolute",
                top: -(chromeOffsetPx + scrollOffset),
                left: 0,
                width: phoneInnerWidth,
                height: screenshotFullHeight,
                display: "block",
              }}
            />
          </div>
        </div>
      </div>

      {/* Left floating callout: "Satu link" */}
      <div
        style={{
          position: "absolute",
          left: 44,
          top: 660,
          padding: "26px 32px",
          borderRadius: 28,
          backgroundColor: "rgba(255, 255, 255, 0.96)",
          border: `1.5px solid ${COLORS.border}`,
          boxShadow: SAAS_SHADOW,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          transform: `translateX(${interpolate(leftTagSpring, [0, 1], [-80, 0])}px) scale(${interpolate(leftTagSpring, [0, 1], [0.88, 1])})`,
          opacity: leftTagSpring,
        }}
      >
        <div
          style={{
            width: 38,
            height: 6,
            borderRadius: 999,
            backgroundColor: COLORS.primary,
            marginBottom: 14,
          }}
        />
        <span
          style={{
            fontSize: 42,
            fontWeight: 800,
            color: COLORS.text,
            lineHeight: 1.08,
            letterSpacing: "-0.025em",
          }}
        >
          Satu
          <br />
          link
        </span>
      </div>

      {/* Right floating callout: "Langsung beres" */}
      <div
        style={{
          position: "absolute",
          right: 40,
          top: 1090,
          padding: "26px 30px",
          borderRadius: 28,
          backgroundColor: COLORS.primary,
          boxShadow: CARD_SHADOW_ACTIVE,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          transform: `translateX(${interpolate(rightTagSpring, [0, 1], [80, 0])}px) scale(${interpolate(rightTagSpring, [0, 1], [0.88, 1])})`,
          opacity: rightTagSpring,
        }}
      >
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: "50%",
            backgroundColor: "rgba(255, 255, 255, 0.22)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 14,
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 12.5L9.8 17.2L19 8"
              stroke="#ffffff"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <span
          style={{
            fontSize: 38,
            fontWeight: 800,
            color: "#ffffff",
            lineHeight: 1.08,
            letterSpacing: "-0.025em",
          }}
        >
          Langsung
          <br />
          beres
        </span>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- SCENE 3: 4-STEP FLOW (180–300) ---------------- */

const BookingStepsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = 120;

  const sceneOpacity =
    interpolate(frame, [0, 8], [0, 1], clamp) *
    interpolate(frame, [duration - 10, duration], [1, 0], {
      ...clamp,
      easing: Easing.in(Easing.cubic),
    });

  // Active step progression across the 120 frames
  const activeIndex = frame < 28 ? 0 : frame < 52 ? 1 : frame < 76 ? 2 : 3;
  const percentText = (activeIndex + 1) * 25;

  const headerSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 125, mass: 0.9 },
  });
  const stepperSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 16, stiffness: 118, mass: 0.92 },
  });
  const categoryCardSpring = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 16, stiffness: 118, mass: 0.92 },
  });
  const badgeSpring = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 15, stiffness: 120, mass: 0.85 },
  });

  const steps: {
    label: string;
    sub: string;
    icon: "camera" | "calendar" | "user" | "shield";
  }[] = [
    { label: "1. Paket", sub: "Pilih layanan", icon: "camera" },
    { label: "2. Jadwal", sub: "Tanggal & jam", icon: "calendar" },
    { label: "3. Kontak", sub: "Data pemesan", icon: "user" },
    { label: "4. Review", sub: "Konfirmasi", icon: "shield" },
  ];

  // Cursor animation clicking "Akad Nikah" (f=28..38) then "Pre-Wedding" (f=66..76)
  const cursorOpacity = interpolate(frame, [16, 22, 92, 102], [0, 1, 1, 0], clamp);

  let cursorX = 820;
  let cursorY = 1480;
  if (frame < 30) {
    const t = interpolate(frame, [16, 30], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    });
    cursorX = interpolate(t, [0, 1], [820, 315]);
    cursorY = interpolate(t, [0, 1], [1480, 1264]);
  } else if (frame < 52) {
    cursorX = 315;
    cursorY = 1264;
  } else if (frame < 68) {
    const t = interpolate(frame, [52, 68], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    cursorX = interpolate(t, [0, 1], [315, 765]);
    cursorY = 1264;
  } else {
    cursorX = 765;
    cursorY = 1264;
  }

  const clickAkad = frame >= 31 && frame <= 38;
  const clickPrewed = frame >= 69 && frame <= 76;
  const selectedService: "akad" | "prewed" = frame >= 71 ? "prewed" : "akad";

  const akadScale = clickAkad
    ? interpolate(frame, [31, 34, 38], [1, 0.93, 1], clamp)
    : 1;
  const prewedScale = clickPrewed
    ? interpolate(frame, [69, 72, 76], [1, 0.93, 1], clamp)
    : 1;

  const akadRipple = interpolate(frame, [31, 48], [0, 1], clamp);
  const prewedRipple = interpolate(frame, [69, 86], [0, 1], clamp);

  const aiSpin = interpolate(frame, [0, duration], [0, 240]);

  return (
    <AbsoluteFill
      style={{
        opacity: sceneOpacity,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_FAMILY,
        padding: "110px 68px",
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Header */}
        <div
          style={{
            textAlign: "center",
            marginBottom: 56,
            opacity: headerSpring,
            transform: `translateY(${interpolate(headerSpring, [0, 1], [28, 0])}px)`,
          }}
        >
          <div
            style={{
              fontSize: 26,
              fontWeight: 700,
              color: COLORS.primary,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              marginBottom: 18,
            }}
          >
            Alur Pemesanan Mudah
          </div>
          <h2
            style={{
              margin: 0,
              fontSize: 78,
              fontWeight: 800,
              color: COLORS.text,
              letterSpacing: "-0.03em",
              lineHeight: 1.08,
            }}
          >
            4 Langkah Selesai
          </h2>
        </div>

        {/* Main 4-Step Progress Card matching margasera.id/booking */}
        <div
          style={{
            width: "100%",
            backgroundColor: "#ffffff",
            borderRadius: 40,
            border: `1.5px solid ${COLORS.border}`,
            boxShadow: SAAS_SHADOW,
            padding: "42px 40px 46px 40px",
            boxSizing: "border-box",
            opacity: stepperSpring,
            transform: `translateY(${interpolate(stepperSpring, [0, 1], [44, 0])}px)`,
          }}
        >
          {/* Top badge + percent row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 28,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 26px",
                borderRadius: 999,
                backgroundColor: COLORS.skySoft,
                border: `1px solid ${COLORS.borderBlue}`,
              }}
            >
              <div
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: "50%",
                  backgroundColor: COLORS.primary,
                }}
              />
              <span
                style={{
                  fontSize: 26,
                  fontWeight: 700,
                  color: COLORS.primary,
                }}
              >
                Langkah {activeIndex + 1} dari 4
              </span>
            </div>
            <span
              style={{
                fontSize: 26,
                fontWeight: 600,
                color: COLORS.textSubtle,
              }}
            >
              {percentText}% Selesai
            </span>
          </div>

          {/* Segmented progress bar */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 12,
              marginBottom: 34,
            }}
          >
            {steps.map((s, idx) => {
              const filled = idx <= activeIndex;
              return (
                <div
                  key={s.label}
                  style={{
                    height: 9,
                    borderRadius: 999,
                    backgroundColor: filled ? COLORS.primary : "#e2e8f0",
                  }}
                />
              );
            })}
          </div>

          {/* 4 Step Cards with focus/blur depth */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: 20,
            }}
          >
            {steps.map((step, idx) => {
              const isActive = idx === activeIndex;
              const isDone = idx < activeIndex;
              const cardScale = isActive ? 1.03 : 0.98;
              const blurPx = isActive ? 0 : isDone ? 0.6 : 1.6;
              const cardOpacity = isActive ? 1 : isDone ? 0.82 : 0.56;

              return (
                <div
                  key={step.label}
                  style={{
                    padding: "28px 26px",
                    borderRadius: 28,
                    backgroundColor: isActive
                      ? COLORS.primary
                      : isDone
                        ? COLORS.skySoft
                        : "#f8fafc",
                    border: isActive
                      ? `2px solid ${COLORS.primary}`
                      : isDone
                        ? `1.5px solid ${COLORS.borderBlue}`
                        : `1.5px solid ${COLORS.border}`,
                    boxShadow: isActive ? CARD_SHADOW_ACTIVE : "none",
                    transform: `scale(${cardScale})`,
                    opacity: cardOpacity,
                    filter: blurPx > 0 ? `blur(${blurPx}px)` : "none",
                    display: "flex",
                    alignItems: "center",
                    gap: 18,
                  }}
                >
                  <div
                    style={{
                      width: 62,
                      height: 62,
                      borderRadius: 20,
                      backgroundColor: isActive
                        ? "rgba(255, 255, 255, 0.2)"
                        : isDone
                          ? "#ffffff"
                          : "#e2e8f0",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <StepIcon
                      name={step.icon}
                      color={isActive ? "#ffffff" : COLORS.primary}
                      size={32}
                    />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <span
                      style={{
                        fontSize: 32,
                        fontWeight: 800,
                        color: isActive ? "#ffffff" : COLORS.text,
                        lineHeight: 1.15,
                      }}
                    >
                      {step.label}
                    </span>
                    <span
                      style={{
                        marginTop: 4,
                        fontSize: 22,
                        fontWeight: 500,
                        color: isActive
                          ? "rgba(255, 255, 255, 0.85)"
                          : COLORS.textSubtle,
                      }}
                    >
                      {step.sub}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Category Selection Card */}
        <div
          style={{
            marginTop: 40,
            width: "100%",
            backgroundColor: "#ffffff",
            borderRadius: 36,
            border: `1.5px solid ${COLORS.border}`,
            boxShadow: SAAS_SHADOW,
            padding: "36px 40px 42px 40px",
            boxSizing: "border-box",
            opacity: categoryCardSpring,
            transform: `translateY(${interpolate(categoryCardSpring, [0, 1], [44, 0])}px)`,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 24,
            }}
          >
            <StepIcon name="camera" color={COLORS.primary} size={28} />
            <span
              style={{
                fontSize: 24,
                fontWeight: 700,
                color: COLORS.textMuted,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}
            >
              1. Kategori Layanan:
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 22,
            }}
          >
            {/* Akad Nikah button */}
            <div
              style={{
                position: "relative",
                overflow: "hidden",
                padding: "32px 24px",
                borderRadius: 24,
                textAlign: "center",
                fontSize: 34,
                fontWeight: 700,
                color:
                  selectedService === "akad" ? "#ffffff" : COLORS.primary,
                backgroundColor:
                  selectedService === "akad" ? COLORS.primary : COLORS.skySoft,
                border: `2px solid ${COLORS.primary}`,
                boxShadow:
                  selectedService === "akad" ? CARD_SHADOW_ACTIVE : "none",
                transform: `scale(${akadScale})`,
              }}
            >
              {frame >= 31 && frame <= 48 && (
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    width: 240,
                    height: 240,
                    borderRadius: "50%",
                    backgroundColor: "rgba(255, 255, 255, 0.35)",
                    transform: `translate(-50%, -50%) scale(${interpolate(akadRipple, [0, 1], [0.2, 2.2])})`,
                    opacity: interpolate(akadRipple, [0, 1], [0.9, 0]),
                    pointerEvents: "none",
                  }}
                />
              )}
              <span style={{ position: "relative" }}>Akad Nikah</span>
            </div>

            {/* Pre-Wedding button */}
            <div
              style={{
                position: "relative",
                overflow: "hidden",
                padding: "32px 24px",
                borderRadius: 24,
                textAlign: "center",
                fontSize: 34,
                fontWeight: 700,
                color:
                  selectedService === "prewed" ? "#ffffff" : COLORS.textMuted,
                backgroundColor:
                  selectedService === "prewed" ? COLORS.primary : "#f8fafc",
                border:
                  selectedService === "prewed"
                    ? `2px solid ${COLORS.primary}`
                    : `2px solid ${COLORS.border}`,
                boxShadow:
                  selectedService === "prewed" ? CARD_SHADOW_ACTIVE : "none",
                transform: `scale(${prewedScale})`,
              }}
            >
              {frame >= 69 && frame <= 86 && (
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    width: 240,
                    height: 240,
                    borderRadius: "50%",
                    backgroundColor: "rgba(255, 255, 255, 0.35)",
                    transform: `translate(-50%, -50%) scale(${interpolate(prewedRipple, [0, 1], [0.2, 2.2])})`,
                    opacity: interpolate(prewedRipple, [0, 1], [0.9, 0]),
                    pointerEvents: "none",
                  }}
                />
              )}
              <span style={{ position: "relative" }}>Pre-Wedding</span>
            </div>
          </div>
        </div>

        {/* Floating Sera AI Badge */}
        <div
          style={{
            marginTop: 58,
            padding: "22px 38px 22px 24px",
            borderRadius: 999,
            backgroundColor: "#ffffff",
            border: `1.5px solid ${COLORS.borderBlue}`,
            boxShadow:
              "0 20px 50px rgba(0, 102, 204, 0.14), 0 4px 12px rgba(15, 23, 42, 0.06)",
            display: "inline-flex",
            alignItems: "center",
            gap: 20,
            opacity: badgeSpring,
            transform: `translateY(${interpolate(badgeSpring, [0, 1], [28, 0])}px) scale(${interpolate(badgeSpring, [0, 1], [0.92, 1])})`,
          }}
        >
          <div style={{ position: "relative", width: 58, height: 58 }}>
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: "50%",
                backgroundColor: COLORS.skySoft,
                border: `1.5px solid ${COLORS.borderBlue}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `rotate(${aiSpin}deg)`,
              }}
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <circle
                  cx="12"
                  cy="12"
                  r="8"
                  stroke={COLORS.primary}
                  strokeWidth="2"
                />
                <path
                  d="M12 4L14.5 9.5M20 12L14.5 14.5M12 20L9.5 14.5M4 12L9.5 9.5"
                  stroke={COLORS.secondary}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div
              style={{
                position: "absolute",
                top: -2,
                right: -2,
                width: 16,
                height: 16,
                borderRadius: "50%",
                backgroundColor: COLORS.onlineGreen,
                border: "3px solid #ffffff",
              }}
            />
          </div>
          <span
            style={{
              fontSize: 29,
              fontWeight: 700,
              color: COLORS.text,
              letterSpacing: "-0.01em",
            }}
          >
            Didampingi{" "}
            <span style={{ color: COLORS.primary }}>Sera AI</span>
            <span style={{ color: COLORS.textSubtle, fontWeight: 500 }}>
              {" "}
              • Konsultan Studio
            </span>
          </span>
        </div>
      </div>

      {/* Animated Cursor */}
      <CursorIcon
        x={cursorX}
        y={cursorY}
        pressed={clickAkad || clickPrewed}
        opacity={cursorOpacity}
      />
    </AbsoluteFill>
  );
};

/* ---------------- SCENE 4: CTA WIPE (300–360) ---------------- */

const CtaWipeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Fast wipe-in background to solid Margasera blue (#0066cc)
  const bgWipe = interpolate(frame, [0, 8], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const buttonSpring = spring({
    frame: Math.max(0, frame - 5),
    fps,
    config: { damping: 14, stiffness: 135, mass: 0.85 },
  });

  // Cursor moves to click pill button at f=32..38
  const cursorMove = interpolate(frame, [14, 31], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const cursorX = interpolate(cursorMove, [0, 1], [940, 810]);
  const cursorY = interpolate(cursorMove, [0, 1], [1260, 965]);
  const cursorOpacity = interpolate(frame, [14, 19, 41, 46], [0, 1, 1, 0], clamp);
  const isPressed = frame >= 32 && frame <= 38;

  const buttonPressScale = isPressed
    ? interpolate(frame, [32, 35, 38], [1, 0.94, 1], clamp)
    : 1;

  // White circle behind the arrow expands into a full-screen white wipe!
  const wipeScale = interpolate(frame, [38, 58], [1, 48], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });

  const labelFade = interpolate(frame, [38, 44], [1, 0], clamp);

  return (
    <AbsoluteFill
      style={{
        fontFamily: FONT_FAMILY,
        overflow: "hidden",
      }}
    >
      {/* Solid Margasera Blue background wiping up */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 48%, #0284c7 0%, ${COLORS.primary} 56%, ${COLORS.primaryDark} 100%)`,
          clipPath: `inset(${interpolate(bgWipe, [0, 1], [100, 0])}% 0 0 0)`,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {/* Subtle rings behind button */}
        <div
          style={{
            position: "absolute",
            width: 860,
            height: 860,
            borderRadius: "50%",
            border: "2px solid rgba(255, 255, 255, 0.14)",
            transform: `scale(${interpolate(buttonSpring, [0, 1], [0.7, 1])})`,
            opacity: labelFade,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 1120,
            height: 1120,
            borderRadius: "50%",
            border: "1.5px solid rgba(255, 255, 255, 0.08)",
            transform: `scale(${interpolate(buttonSpring, [0, 1], [0.65, 1])})`,
            opacity: labelFade,
          }}
        />

        {/* White Pill Button */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: 28,
            padding: "26px 26px 26px 56px",
            borderRadius: 999,
            transform: `scale(${interpolate(buttonSpring, [0, 1], [0.78, 1]) * buttonPressScale})`,
            opacity: buttonSpring,
          }}
        >
          {/* Pill surface fades cleanly as the circular arrow wipe takes over */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 999,
              backgroundColor: "#ffffff",
              boxShadow:
                "0 30px 80px rgba(15, 23, 42, 0.28), 0 0 0 14px rgba(255, 255, 255, 0.12)",
              opacity: labelFade,
              pointerEvents: "none",
            }}
          />

          <span
            style={{
              position: "relative",
              fontSize: 48,
              fontWeight: 800,
              color: COLORS.primary,
              letterSpacing: "-0.025em",
              whiteSpace: "nowrap",
              opacity: labelFade,
            }}
          >
            Booking di margasera.id
          </span>

          {/* Arrow circle that expands into the full-screen white transition */}
          <div
            style={{
              position: "relative",
              width: 92,
              height: 92,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Expanding pure white wipe circle anchored right at the arrow */}
            {frame >= 37 && (
              <div
                style={{
                  position: "absolute",
                  width: 92,
                  height: 92,
                  borderRadius: "50%",
                  backgroundColor: "#ffffff",
                  transform: `scale(${wipeScale})`,
                  zIndex: 40,
                }}
              />
            )}

            <div
              style={{
                width: 92,
                height: 92,
                borderRadius: "50%",
                backgroundColor: COLORS.primary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: labelFade,
              }}
            >
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 12H19M13 6L19 12L13 18"
                  stroke="#ffffff"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </AbsoluteFill>

      {/* Cursor clicking button */}
      <CursorIcon
        x={cursorX}
        y={cursorY}
        pressed={isPressed}
        opacity={cursorOpacity}
      />
    </AbsoluteFill>
  );
};

/* ---------------- SCENE 5: OUTRO (360–480) ---------------- */

const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Subtle settle bounce after Grab logo reveal (f=28..44)
  const bounceProgress =
    frame >= 24 && frame <= 46
      ? Math.sin(((frame - 24) / 22) * Math.PI) * 0.75
      : 0;

  // Lift logo slightly upward as tagline enters (f=36..60)
  const liftSpring = spring({
    frame: Math.max(0, frame - 34),
    fps,
    config: { damping: 16, stiffness: 105, mass: 0.95 },
  });

  const taglineSpring = spring({
    frame: Math.max(0, frame - 42),
    fps,
    config: { damping: 15, stiffness: 120, mass: 0.9 },
  });

  const lineProgress = interpolate(frame, [52, 74], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const subSpring = spring({
    frame: Math.max(0, frame - 58),
    fps,
    config: { damping: 16, stiffness: 118, mass: 0.9 },
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_FAMILY,
        padding: "0 80px",
      }}
    >
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          width: "100%",
        }}
      >
        <GrabLogoReveal
          frame={frame}
          width={620}
          glowSize={780}
          liftProgress={liftSpring}
          maxLiftY={72}
          bounceProgress={bounceProgress}
        />

        {/* Tagline entering right beneath lifted logo */}
        <div
          style={{
            position: "absolute",
            top: 196,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div
            style={{
              fontSize: 78,
              fontWeight: 800,
              color: COLORS.text,
              letterSpacing: "-0.03em",
              lineHeight: 1.12,
              opacity: taglineSpring,
              transform: `translateY(${interpolate(taglineSpring, [0, 1], [34, 0])}px)`,
            }}
          >
            Booking Cepat.
            <br />
            <span style={{ color: COLORS.primary }}>Jadwal Jelas.</span>
          </div>

          <div
            style={{
              width: `${interpolate(lineProgress, [0, 1], [0, 160])}px`,
              height: 4,
              borderRadius: 999,
              margin: "42px 0",
              background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`,
              opacity: lineProgress,
            }}
          />

          <div
            style={{
              padding: "20px 42px",
              borderRadius: 999,
              backgroundColor: COLORS.skySoft,
              border: `1.5px solid ${COLORS.borderBlue}`,
              boxShadow: "0 14px 34px rgba(0, 102, 204, 0.08)",
              fontSize: 34,
              fontWeight: 700,
              color: COLORS.textMuted,
              letterSpacing: "-0.01em",
              opacity: subSpring,
              transform: `translateY(${interpolate(subSpring, [0, 1], [24, 0])}px)`,
            }}
          >
            Buka di browser{" "}
            <span style={{ color: COLORS.primary }}>• margasera.id</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MargaseraAppBookingContent: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill>
      <LightBackdrop frame={frame} />

      <Sequence durationInFrames={90}>
        <HookScene />
      </Sequence>

      <Sequence from={90} durationInFrames={90}>
        <PhoneMockupScene />
      </Sequence>

      <Sequence from={180} durationInFrames={120}>
        <BookingStepsScene />
      </Sequence>

      <Sequence from={300} durationInFrames={60}>
        <CtaWipeScene />
      </Sequence>

      <Sequence from={360} durationInFrames={120}>
        <OutroScene />
      </Sequence>
    </AbsoluteFill>
  );
};

export const MargaseraAppBooking: React.FC = () => {
  return (
    <Composition
      id="MargaseraAppBooking"
      component={MargaseraAppBookingContent}
      durationInFrames={DURATION_IN_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
