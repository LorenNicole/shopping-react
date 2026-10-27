type ShirtPreviewProps = {
  hex: string;
  artworkKey: string;
};

export function ShirtPreview({ hex, artworkKey }: ShirtPreviewProps) {
  const ink = inkForShirt(hex);

  return (
    <svg className="shirt-preview" viewBox="0 0 240 260" aria-hidden="true">
      <path
        d="M78 48 L96 28 C108 46 132 46 144 28 L162 48 L214 78 L186 108 L174 98 L174 228 L66 228 L66 98 L54 108 L26 78 Z"
        fill={hex}
        stroke={ink}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M96 32 C108 54 132 54 144 32"
        fill="none"
        stroke={ink}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g
        transform="translate(78 112)"
        fill="none"
        stroke={ink}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Artwork artworkKey={artworkKey} />
      </g>
    </svg>
  );
}

function Artwork({ artworkKey }: { artworkKey: string }) {
  if (artworkKey === "sun") {
    return (
      <>
        <circle cx="42" cy="34" r="14" />
        <line x1="42" y1="6" x2="42" y2="14" />
        <line x1="42" y1="54" x2="42" y2="62" />
        <line x1="14" y1="34" x2="22" y2="34" />
        <line x1="62" y1="34" x2="70" y2="34" />
        <line x1="22" y1="14" x2="28" y2="20" />
        <line x1="56" y1="48" x2="62" y2="54" />
        <line x1="62" y1="14" x2="56" y2="20" />
        <line x1="28" y1="48" x2="22" y2="54" />
      </>
    );
  }

  if (artworkKey === "wave") {
    return (
      <>
        <path d="M4 28 Q 24 10 42 28 T 80 28" />
        <path d="M4 46 Q 24 28 42 46 T 80 46" />
      </>
    );
  }

  return (
    <>
      <polyline points="4,58 26,26 40,42 58,10 80,58" />
      <line x1="4" y1="58" x2="80" y2="58" />
    </>
  );
}

function inkForShirt(hex: string): string {
  const normalized = hex.replace("#", "");
  if (normalized.length !== 6) {
    return "#1b1b1b";
  }

  const red = Number.parseInt(normalized.slice(0, 2), 16);
  const green = Number.parseInt(normalized.slice(2, 4), 16);
  const blue = Number.parseInt(normalized.slice(4, 6), 16);
  const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
  return luminance > 0.62 ? "#1b1b1b" : "#f4f1ea";
}
