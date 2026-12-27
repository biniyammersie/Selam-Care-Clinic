import { useMemo } from 'react';

/**
 * Deterministic, crisp SVG QR-style matrix for patient/ticket identification.
 */
export default function QRCodeBadge({ value = 'PAT-1001', size = 84, label }) {
  const cells = useMemo(() => {
    const grid = 15;
    const matrix = [];
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const isFinder = (r, c) => {
      const topLeft = r < 4 && c < 4;
      const topRight = r < 4 && c >= grid - 4;
      const bottomLeft = r >= grid - 4 && c < 4;
      return topLeft || topRight || bottomLeft;
    };

    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        if (isFinder(r, c)) {
          const border =
            r === 0 ||
            r === 3 ||
            r === grid - 1 ||
            r === grid - 4 ||
            c === 0 ||
            c === 3 ||
            c === grid - 1 ||
            c === grid - 4;
          const center =
            (r >= 1 && r <= 2 && c >= 1 && c <= 2) ||
            (r >= 1 && r <= 2 && c >= grid - 3 && c <= grid - 2) ||
            (r >= grid - 3 && r <= grid - 2 && c >= 1 && c <= 2);
          if (border || center) matrix.push({ r, c });
        } else {
          const seed = Math.abs(Math.imul(hash ^ (r * 31 + c * 17), 2654435761));
          if (seed % 11 < 5) matrix.push({ r, c });
        }
      }
    }
    return matrix;
  }, [value]);

  return (
    <div className="inline-flex flex-col items-center gap-1.5 p-2.5 bg-white border border-[#E2E8E5] rounded-xl">
      <svg
        width={size}
        height={size}
        viewBox="0 0 15 15"
        className="block"
        aria-label={`QR code for ${value}`}
      >
        <rect width="15" height="15" fill="#FFFFFF" />
        {cells.map((cell, idx) => (
          <rect
            key={idx}
            x={cell.c}
            y={cell.r}
            width="1"
            height="1"
            fill="#123B35"
          />
        ))}
      </svg>
      {label !== false && (
        <span className="text-[10px] font-mono font-semibold text-[#253342] tracking-wide">
          {label || value}
        </span>
      )}
    </div>
  );
}
