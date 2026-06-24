export default function SwirlBackground({ color1, color2, color3 }: {
  color1: string;
  color2: string;
  color3: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <style>{`
          @keyframes spin-slow { from { transform-origin: 50% 50%; transform: rotate(0deg); } to { transform: rotate(360deg); } }
          @keyframes spin-rev  { from { transform-origin: 50% 50%; transform: rotate(0deg); } to { transform: rotate(-360deg); } }
          @keyframes spin-drift { 0%,100% { transform-origin: 40% 60%; transform: rotate(0deg) scale(1); } 50% { transform: rotate(180deg) scale(1.08); } }
          .sw1 { animation: spin-slow 28s linear infinite; transform-origin: 50% 50%; }
          .sw2 { animation: spin-rev  38s linear infinite; transform-origin: 50% 50%; }
          .sw3 { animation: spin-drift 22s ease-in-out infinite; transform-origin: 50% 50%; }
          .sw4 { animation: spin-slow 45s linear infinite; transform-origin: 50% 50%; }
          .sw5 { animation: spin-rev  32s linear infinite; transform-origin: 50% 50%; }
        `}</style>
      </defs>

      {/* Large outer swirl */}
      <g className="sw1">
        <path
          d="M960,540 C960,200 1400,200 1400,540 C1400,880 960,880 960,540 Z"
          fill="none"
          stroke={color1}
          strokeWidth="80"
          strokeOpacity="0.12"
        />
        <path
          d="M960,540 C960,160 1500,160 1500,540 C1500,920 960,920 960,540 Z"
          fill="none"
          stroke={color1}
          strokeWidth="40"
          strokeOpacity="0.08"
        />
      </g>

      {/* Medium swirl reverse */}
      <g className="sw2">
        <path
          d="M960,540 C700,300 700,780 960,540 C1220,300 1220,780 960,540 Z"
          fill="none"
          stroke={color2}
          strokeWidth="60"
          strokeOpacity="0.1"
        />
        <ellipse cx="960" cy="540" rx="380" ry="240"
          fill="none"
          stroke={color2}
          strokeWidth="30"
          strokeOpacity="0.08"
        />
      </g>

      {/* Drifting swirl */}
      <g className="sw3">
        <path
          d="M960,540 Q1200,200 960,100 Q720,0 480,200 Q240,400 480,540 Q720,680 960,540 Z"
          fill="none"
          stroke={color3}
          strokeWidth="50"
          strokeOpacity="0.09"
        />
      </g>

      {/* Top-left decorative curl */}
      <g className="sw4" style={{ transformOrigin: "200px 200px" }}>
        <path
          d="M200,200 C200,100 350,100 350,200 C350,300 200,300 200,200 Z"
          fill="none"
          stroke={color1}
          strokeWidth="40"
          strokeOpacity="0.13"
        />
        <path
          d="M200,200 C150,80 400,80 400,200 C400,320 150,320 200,200 Z"
          fill="none"
          stroke={color2}
          strokeWidth="20"
          strokeOpacity="0.09"
        />
      </g>

      {/* Bottom-right decorative curl */}
      <g className="sw5" style={{ transformOrigin: "1720px 880px" }}>
        <path
          d="M1720,880 C1720,780 1870,780 1870,880 C1870,980 1720,980 1720,880 Z"
          fill="none"
          stroke={color3}
          strokeWidth="40"
          strokeOpacity="0.13"
        />
        <path
          d="M1720,880 C1670,760 1920,760 1920,880 C1920,1000 1670,1000 1720,880 Z"
          fill="none"
          stroke={color1}
          strokeWidth="20"
          strokeOpacity="0.08"
        />
      </g>

      {/* Thin accent rings */}
      <g className="sw2">
        <ellipse cx="960" cy="540" rx="500" ry="300"
          fill="none" stroke={color2} strokeWidth="12" strokeOpacity="0.06"
          strokeDasharray="40 20"
        />
        <ellipse cx="960" cy="540" rx="420" ry="200"
          fill="none" stroke={color3} strokeWidth="8" strokeOpacity="0.05"
          strokeDasharray="20 40"
        />
      </g>
    </svg>
  );
}
