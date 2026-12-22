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
const DURATION_IN_FRAMES = 450;

const COLORS = {
  bg: "#0f172a",
  bgDeep: "#080d1a",
  surface: "rgba(30, 41, 59, 0.68)",
  surfaceHighlight: "rgba(23, 37, 68, 0.88)",
  border: "rgba(148, 163, 184, 0.22)",
  borderAccent: "rgba(226, 198, 148, 0.55)",
  primary: "#2b7de0",
  primaryBright: "#60a5fa",
  accent: "#e2c694",
  text: "#f8fafc",
  textMuted: "#cbd5e1",
  textSubtle: "#94a3b8",
  logoPlate: "rgba(255, 255, 255, 0.96)",
} as const;

const FONT_FAMILY =
  '"Inter", "Liberation Sans", "DejaVu Sans", "Noto Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

const SERIF_FALLBACK =
  '"Liberation Serif", "DejaVu Serif", "Noto Serif", Georgia, "Times New Roman", serif';

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const getSceneOpacity = (
  localFrame: number,
  duration: number,
  fadeInFrames = 10,
  fadeOutFrames = 10,
  skipFadeOut = false,
): number => {
  const fadeIn =
    fadeInFrames > 0
      ? interpolate(localFrame, [0, fadeInFrames], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.cubic),
        })
      : 1;
  const fadeOut =
    skipFadeOut || fadeOutFrames <= 0
      ? 1
      : interpolate(localFrame, [duration - fadeOutFrames, duration], [1, 0], {
          ...clamp,
          easing: Easing.in(Easing.cubic),
        });
  return fadeIn * fadeOut;
};

const LogoBadge: React.FC<{
  width: number;
  scale?: number;
  opacity?: number;
  translateY?: number;
}> = ({ width, scale = 1, opacity = 1, translateY = 0 }) => {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "30px 52px",
        borderRadius: 32,
        backgroundColor: COLORS.logoPlate,
        border: "1.5px solid rgba(226, 198, 148, 0.5)",
        boxShadow:
          "0 24px 60px rgba(2, 6, 23, 0.55), 0 0 0 8px rgba(255, 255, 255, 0.04)",
        transform: `translateY(${translateY}px) scale(${scale})`,
        opacity,
      }}
    >
      <Img
        src={staticFile("assets/logo-margasera.png")}
        style={{
          width,
          height: "auto",
          display: "block",
          objectFit: "contain",
        }}
      />
    </div>
  );
};

const EditorialFrame: React.FC<{ frame: number }> = ({ frame }) => {
  const driftX1 = interpolate(frame, [0, DURATION_IN_FRAMES], [22, 76], clamp);
  const driftY1 = interpolate(frame, [0, DURATION_IN_FRAMES], [18, 42], clamp);
  const driftX2 = interpolate(frame, [0, DURATION_IN_FRAMES], [82, 24], clamp);
  const driftY2 = interpolate(frame, [0, DURATION_IN_FRAMES], [82, 60], clamp);

  const cornerOpacity = interpolate(frame, [0, 24], [0, 0.34], clamp);
  const progressPct = interpolate(
    frame,
    [0, DURATION_IN_FRAMES],
    [0, 100],
    clamp,
  );

  const cornerSize = 44;
  const cornerInset = 56;
  const cornerBorder = `2px solid ${COLORS.accent}`;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        overflow: "hidden",
      }}
    >
      {/* Layered subtle dark gradient */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${driftX1}% ${driftY1}%, rgba(43, 125, 224, 0.24) 0%, rgba(15, 23, 42, 0) 52%), radial-gradient(circle at ${driftX2}% ${driftY2}%, rgba(226, 198, 148, 0.12) 0%, rgba(15, 23, 42, 0) 48%), linear-gradient(175deg, #101b33 0%, ${COLORS.bg} 48%, ${COLORS.bgDeep} 100%)`,
        }}
      />

      {/* Subtle architectural vertical grid hairlines */}
      <AbsoluteFill
        style={{
          opacity: 0.055,
          backgroundImage:
            "linear-gradient(to right, rgba(248, 250, 252, 0.8) 1px, transparent 1px), linear-gradient(to bottom, rgba(248, 250, 252, 0.8) 1px, transparent 1px)",
          backgroundSize: "180px 180px",
        }}
      />

      {/* Subtle viewfinder corner hairlines */}
      <div
        style={{
          position: "absolute",
          top: cornerInset,
          left: cornerInset,
          width: cornerSize,
          height: cornerSize,
          borderTop: cornerBorder,
          borderLeft: cornerBorder,
          opacity: cornerOpacity,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: cornerInset,
          right: cornerInset,
          width: cornerSize,
          height: cornerSize,
          borderTop: cornerBorder,
          borderRight: cornerBorder,
          opacity: cornerOpacity,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: cornerInset + 16,
          left: cornerInset,
          width: cornerSize,
          height: cornerSize,
          borderBottom: cornerBorder,
          borderLeft: cornerBorder,
          opacity: cornerOpacity,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: cornerInset + 16,
          right: cornerInset,
          width: cornerSize,
          height: cornerSize,
          borderBottom: cornerBorder,
          borderRight: cornerBorder,
          opacity: cornerOpacity,
        }}
      />

      {/* Bottom ambient vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0, 0, 0, 0) 58%, rgba(2, 6, 23, 0.52) 100%)",
        }}
      />

      {/* Subtle progress bar */}
      <div
        style={{
          position: "absolute",
          left: cornerInset,
          right: cornerInset,
          bottom: 44,
          height: 3,
          borderRadius: 999,
          backgroundColor: "rgba(148, 163, 184, 0.18)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${progressPct}%`,
            borderRadius: 999,
            background: `linear-gradient(90deg, ${COLORS.primaryBright}, ${COLORS.accent})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = 90;

  const sceneOpacity = getSceneOpacity(frame, duration, 0, 12);
  const driftZoom = interpolate(frame, [0, duration], [1, 1.035], clamp);

  const logoSpring = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 120, mass: 0.9 },
  });
  const logoOpacity = interpolate(frame, [0, 16], [0, 1], clamp);
  const logoScale = interpolate(logoSpring, [0, 1], [0.88, 1]);
  const logoY = interpolate(logoSpring, [0, 1], [-28, 0]);

  const ruleProgress = interpolate(frame, [14, 40], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const headlineSpring = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 17, stiffness: 105, mass: 1 },
  });
  const headlineScale = interpolate(headlineSpring, [0, 1], [0.9, 1]);
  const headlineOpacity = interpolate(frame, [10, 28], [0, 1], clamp);
  const headlineY = interpolate(headlineSpring, [0, 1], [34, 0]);

  const subOpacity = interpolate(frame, [28, 48], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const subY = interpolate(frame, [28, 52], [22, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        opacity: sceneOpacity,
        justifyContent: "center",
        alignItems: "center",
        padding: "120px 88px",
        fontFamily: FONT_FAMILY,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          transform: `scale(${driftZoom})`,
          width: "100%",
        }}
      >
        <div style={{ marginBottom: 72 }}>
          <LogoBadge
            width={450}
            scale={logoScale}
            opacity={logoOpacity}
            translateY={logoY}
          />
        </div>

        <div
          style={{
            width: `${interpolate(ruleProgress, [0, 1], [0, 180])}px`,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${COLORS.accent}, transparent)`,
            marginBottom: 48,
            opacity: ruleProgress,
          }}
        />

        <div
          style={{
            color: COLORS.accent,
            fontSize: 26,
            fontWeight: 600,
            letterSpacing: "0.28em",
            textTransform: "uppercase",
            marginBottom: 30,
            opacity: headlineOpacity,
          }}
        >
          Margasera Photography
        </div>

        <h1
          style={{
            margin: 0,
            color: COLORS.text,
            fontSize: 88,
            fontWeight: 800,
            lineHeight: 1.12,
            letterSpacing: "-0.025em",
            maxWidth: 900,
            transform: `translateY(${headlineY}px) scale(${headlineScale})`,
            opacity: headlineOpacity,
            textShadow: "0 16px 48px rgba(2, 6, 23, 0.55)",
          }}
        >
          Moment Satu Hari
          <br />
          Untuk Selamanya
        </h1>

        <p
          style={{
            margin: "48px 0 0 0",
            color: COLORS.textMuted,
            fontFamily: SERIF_FALLBACK,
            fontStyle: "italic",
            fontSize: 40,
            lineHeight: 1.45,
            maxWidth: 820,
            opacity: subOpacity,
            transform: `translateY(${subY}px)`,
          }}
        >
          Every frame tells a story that outlasts time.
        </p>
      </div>
    </AbsoluteFill>
  );
};

const CredibilityScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = 120;

  const sceneOpacity = getSceneOpacity(frame, duration, 10, 12);

  const kickerOpacity = interpolate(frame, [2, 18], [0, 1], clamp);
  const kickerY = interpolate(frame, [2, 18], [16, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const stat1Spring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 16, stiffness: 120, mass: 0.9 },
  });
  const stat1Count = Math.round(
    interpolate(frame, [6, 38], [0, 500], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }),
  );

  const dividerProgress = interpolate(frame, [20, 44], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const stat2Spring = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: { damping: 16, stiffness: 120, mass: 0.9 },
  });
  const stat2Count = Math.round(
    interpolate(frame, [24, 48], [0, 5], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }),
  );

  const servicesSpring = spring({
    frame: Math.max(0, frame - 48),
    fps,
    config: { damping: 18, stiffness: 110, mass: 0.95 },
  });

  const services = ["Wedding", "Pre-Wedding", "Engagement", "Wisuda"];

  return (
    <AbsoluteFill
      style={{
        opacity: sceneOpacity,
        justifyContent: "center",
        alignItems: "center",
        padding: "120px 80px",
        fontFamily: FONT_FAMILY,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          width: "100%",
        }}
      >
        <div
          style={{
            color: COLORS.accent,
            fontSize: 28,
            fontWeight: 600,
            letterSpacing: "0.26em",
            textTransform: "uppercase",
            marginBottom: 60,
            opacity: kickerOpacity,
            transform: `translateY(${kickerY}px)`,
          }}
        >
          Kepercayaan & Layanan
        </div>

        {/* Metric 1 */}
        <div
          style={{
            transform: `translateY(${interpolate(stat1Spring, [0, 1], [44, 0])}px) scale(${interpolate(stat1Spring, [0, 1], [0.88, 1])})`,
            opacity: stat1Spring,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              fontSize: 164,
              fontWeight: 800,
              lineHeight: 0.98,
              letterSpacing: "-0.04em",
              color: COLORS.text,
              textShadow: "0 12px 44px rgba(43, 125, 224, 0.32)",
            }}
          >
            {stat1Count}
            <span style={{ color: COLORS.primaryBright }}>+</span>
          </div>
          <div
            style={{
              marginTop: 20,
              fontSize: 50,
              fontWeight: 600,
              color: COLORS.textMuted,
              letterSpacing: "-0.01em",
            }}
          >
            Pasangan & Klien
          </div>
        </div>

        {/* Divider */}
        <div
          style={{
            width: `${interpolate(dividerProgress, [0, 1], [0, 420])}px`,
            height: 2,
            margin: "68px 0",
            background: `linear-gradient(90deg, transparent, ${COLORS.borderAccent}, transparent)`,
            opacity: dividerProgress,
          }}
        />

        {/* Metric 2 */}
        <div
          style={{
            transform: `translateY(${interpolate(stat2Spring, [0, 1], [44, 0])}px) scale(${interpolate(stat2Spring, [0, 1], [0.88, 1])})`,
            opacity: stat2Spring,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              fontSize: 164,
              fontWeight: 800,
              lineHeight: 0.98,
              letterSpacing: "-0.04em",
              color: COLORS.text,
              textShadow: "0 12px 44px rgba(226, 198, 148, 0.22)",
            }}
          >
            {stat2Count}
            <span style={{ color: COLORS.accent }}>+</span>
          </div>
          <div
            style={{
              marginTop: 20,
              fontSize: 50,
              fontWeight: 600,
              color: COLORS.textMuted,
              letterSpacing: "-0.01em",
            }}
          >
            Tahun Berkarya
          </div>
        </div>

        {/* Services Tags */}
        <div
          style={{
            marginTop: 92,
            padding: "30px 44px",
            borderRadius: 999,
            backgroundColor: "rgba(30, 41, 59, 0.72)",
            border: `1.5px solid ${COLORS.borderAccent}`,
            boxShadow: "0 20px 50px rgba(2, 6, 23, 0.45)",
            opacity: servicesSpring,
            transform: `translateY(${interpolate(servicesSpring, [0, 1], [32, 0])}px) scale(${interpolate(servicesSpring, [0, 1], [0.94, 1])})`,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
            maxWidth: 940,
          }}
        >
          {services.map((service, index) => (
            <React.Fragment key={service}>
              <span
                style={{
                  fontSize: 32,
                  fontWeight: 600,
                  color: COLORS.text,
                  letterSpacing: "0.02em",
                  whiteSpace: "nowrap",
                }}
              >
                {service}
              </span>
              {index < services.length - 1 && (
                <span
                  style={{
                    color: COLORS.accent,
                    fontSize: 28,
                    fontWeight: 700,
                  }}
                >
                  •
                </span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

interface PackageCardProps {
  title: string;
  price: string;
  details: string;
  featured?: boolean;
  progress: number;
  tag?: string;
}

const PackageCard: React.FC<PackageCardProps> = ({
  title,
  price,
  details,
  featured = false,
  progress,
  tag,
}) => {
  const translateY = interpolate(progress, [0, 1], [86, 0]);
  const scale = interpolate(progress, [0, 1], [0.95, 1]);

  return (
    <div
      style={{
        width: "100%",
        padding: featured ? "54px 56px" : "48px 56px",
        borderRadius: 36,
        background: featured
          ? `linear-gradient(145deg, rgba(29, 78, 216, 0.28) 0%, ${COLORS.surfaceHighlight} 58%, rgba(15, 23, 42, 0.94) 100%)`
          : COLORS.surface,
        border: featured
          ? `2px solid ${COLORS.accent}`
          : `1.5px solid ${COLORS.border}`,
        boxShadow: featured
          ? "0 30px 70px rgba(2, 6, 23, 0.62), 0 0 60px rgba(43, 125, 224, 0.2)"
          : "0 24px 54px rgba(2, 6, 23, 0.45)",
        transform: `translateY(${translateY}px) scale(${scale})`,
        opacity: progress,
        textAlign: "left",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          marginBottom: 18,
        }}
      >
        <div
          style={{
            fontSize: 40,
            fontWeight: 700,
            color: featured ? COLORS.accent : COLORS.textMuted,
            letterSpacing: "-0.01em",
          }}
        >
          {title}
        </div>
        {tag && (
          <div
            style={{
              padding: "10px 24px",
              borderRadius: 999,
              backgroundColor: "rgba(226, 198, 148, 0.16)",
              border: `1px solid ${COLORS.borderAccent}`,
              color: COLORS.accent,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            {tag}
          </div>
        )}
      </div>

      <div
        style={{
          fontSize: 78,
          fontWeight: 800,
          color: COLORS.text,
          letterSpacing: "-0.03em",
          lineHeight: 1.08,
        }}
      >
        {price}
      </div>

      <div
        style={{
          height: 1.5,
          width: "100%",
          margin: "34px 0 30px 0",
          background: featured
            ? `linear-gradient(90deg, ${COLORS.borderAccent}, rgba(148, 163, 184, 0.12))`
            : "linear-gradient(90deg, rgba(148, 163, 184, 0.35), rgba(148, 163, 184, 0.08))",
        }}
      />

      <div
        style={{
          fontSize: 36,
          fontWeight: 500,
          color: featured ? COLORS.text : COLORS.textMuted,
          lineHeight: 1.4,
          letterSpacing: "0.01em",
        }}
      >
        {details}
      </div>
    </div>
  );
};

const PricingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = 120;

  const sceneOpacity = getSceneOpacity(frame, duration, 10, 12);
  const driftZoom = interpolate(frame, [0, duration], [1, 1.022], clamp);

  const headerOpacity = interpolate(frame, [2, 20], [0, 1], clamp);
  const headerY = interpolate(frame, [2, 20], [20, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const card1Spring = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 17, stiffness: 105, mass: 1 },
  });

  const card2Spring = spring({
    frame: Math.max(0, frame - 36),
    fps,
    config: { damping: 17, stiffness: 105, mass: 1 },
  });

  return (
    <AbsoluteFill
      style={{
        opacity: sceneOpacity,
        justifyContent: "center",
        alignItems: "center",
        padding: "120px 80px",
        fontFamily: FONT_FAMILY,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: "100%",
          transform: `scale(${driftZoom})`,
        }}
      >
        <div
          style={{
            textAlign: "center",
            marginBottom: 68,
            opacity: headerOpacity,
            transform: `translateY(${headerY}px)`,
          }}
        >
          <div
            style={{
              color: COLORS.accent,
              fontSize: 28,
              fontWeight: 600,
              letterSpacing: "0.26em",
              textTransform: "uppercase",
              marginBottom: 22,
            }}
          >
            Pilihan Paket
          </div>
          <h2
            style={{
              margin: 0,
              color: COLORS.text,
              fontSize: 72,
              fontWeight: 800,
              letterSpacing: "-0.025em",
              lineHeight: 1.12,
            }}
          >
            Dokumentasi Terbaik
            <br />
            Untuk Hari Anda
          </h2>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 44,
            width: "100%",
          }}
        >
          <PackageCard
            title="Paket Standart"
            price="Rp 1.000.000"
            details="6 Jam | 1 Fotografer | Unlimited Foto"
            progress={card1Spring}
          />
          <PackageCard
            title="Paket Premium"
            price="Rp 1.650.000"
            details="7 Jam | Foto + Video Cinematic"
            featured
            tag="Foto & Video"
            progress={card2Spring}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const CtaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = 120;

  const sceneOpacity = getSceneOpacity(frame, duration, 10, 0, true);

  const logoSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 18, stiffness: 115, mass: 0.9 },
  });

  const domainSpring = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 16, stiffness: 105, mass: 1 },
  });

  const subOpacity = interpolate(frame, [34, 52], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const subY = interpolate(frame, [34, 54], [24, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const ruleProgress = interpolate(frame, [44, 68], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const locationOpacity = interpolate(frame, [52, 72], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const locationY = interpolate(frame, [52, 72], [20, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const gentlePulse =
    frame > 36
      ? 1 + Math.sin(((frame - 36) / fps) * Math.PI * 1.4) * 0.018
      : 1;

  return (
    <AbsoluteFill
      style={{
        opacity: sceneOpacity,
        justifyContent: "center",
        alignItems: "center",
        padding: "120px 80px",
        fontFamily: FONT_FAMILY,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          width: "100%",
        }}
      >
        <div style={{ marginBottom: 80 }}>
          <LogoBadge
            width={480}
            scale={interpolate(logoSpring, [0, 1], [0.88, 1])}
            opacity={logoSpring}
            translateY={interpolate(logoSpring, [0, 1], [-24, 0])}
          />
        </div>

        {/* Highlighted domain button block */}
        <div
          style={{
            padding: "32px 68px",
            borderRadius: 999,
            background: `linear-gradient(135deg, ${COLORS.primary} 0%, #1d4ed8 100%)`,
            border: "1.5px solid rgba(147, 197, 253, 0.55)",
            boxShadow:
              "0 24px 64px rgba(29, 78, 216, 0.48), 0 0 0 10px rgba(59, 130, 246, 0.14)",
            transform: `translateY(${interpolate(domainSpring, [0, 1], [32, 0])}px) scale(${interpolate(domainSpring, [0, 1], [0.9, 1]) * gentlePulse})`,
            opacity: domainSpring,
          }}
        >
          <div
            style={{
              fontSize: 82,
              fontWeight: 800,
              color: COLORS.text,
              letterSpacing: "-0.025em",
              lineHeight: 1.05,
            }}
          >
            margasera.id
          </div>
        </div>

        <p
          style={{
            margin: "56px 0 0 0",
            fontSize: 44,
            fontWeight: 600,
            color: COLORS.text,
            lineHeight: 1.35,
            maxWidth: 820,
            opacity: subOpacity,
            transform: `translateY(${subY}px)`,
          }}
        >
          Cek Kalender Tanggal
          <br />
          &amp; Booking Online
        </p>

        <div
          style={{
            width: `${interpolate(ruleProgress, [0, 1], [0, 220])}px`,
            height: 2,
            margin: "52px 0",
            background: `linear-gradient(90deg, transparent, ${COLORS.accent}, transparent)`,
            opacity: ruleProgress,
          }}
        />

        <div
          style={{
            fontSize: 34,
            fontWeight: 500,
            color: COLORS.accent,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            opacity: locationOpacity,
            transform: `translateY(${locationY}px)`,
            lineHeight: 1.5,
          }}
        >
          Pamekasan, Madura & Surabaya
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MargaseraPromoContent: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill>
      <EditorialFrame frame={frame} />

      <Sequence durationInFrames={90}>
        <HookScene />
      </Sequence>

      <Sequence from={90} durationInFrames={120}>
        <CredibilityScene />
      </Sequence>

      <Sequence from={210} durationInFrames={120}>
        <PricingScene />
      </Sequence>

      <Sequence from={330} durationInFrames={120}>
        <CtaScene />
      </Sequence>
    </AbsoluteFill>
  );
};

export const MargaseraPromo: React.FC = () => {
  return (
    <Composition
      id="MargaseraPromo"
      component={MargaseraPromoContent}
      durationInFrames={DURATION_IN_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
