import { useMemo } from 'react';

const randomBetween = (min, max) => min + Math.random() * (max - min);

const MatrixBackground = ({
  className = '',
  density = 'normal',
  glow = true,
  accent = 'cyan',
  intensity = 'medium'
}) => {
  const config = useMemo(() => {
    if (intensity === 'high') {
      return {
        columnCount: density === 'dense' ? 30 : 20,
        fontSize: 'text-[12px] sm:text-[13px]',
        layerOpacity: 'opacity-[0.34]',
        gridOpacity: 'opacity-55',
        vignette: 'bg-[radial-gradient(circle_at_center,transparent_58%,rgba(3,7,18,0.18)_100%)]',
        wash: 'bg-[linear-gradient(180deg,rgba(4,8,18,0.02),rgba(4,8,18,0.24))]'
      };
    }

    return {
      columnCount: density === 'dense' ? 22 : 14,
      fontSize: 'text-[10px]',
      layerOpacity: 'opacity-[0.16]',
      gridOpacity: 'opacity-35',
      vignette: 'bg-[radial-gradient(circle_at_center,transparent_52%,rgba(3,7,18,0.32)_100%)]',
      wash: 'bg-[linear-gradient(180deg,rgba(4,8,18,0.08),rgba(4,8,18,0.78))]'
    };
  }, [density, intensity]);

  const columns = useMemo(
    () =>
      Array.from({ length: config.columnCount }).map((_, index) => ({
        id: `${density}-${index}`,
        left: `${(index / config.columnCount) * 100}%`,
        delay: `${randomBetween(0, 6).toFixed(2)}s`,
        duration: `${randomBetween(6, 12).toFixed(2)}s`,
        opacity: randomBetween(0.45, 0.95).toFixed(2),
        drift: `${randomBetween(-12, 12).toFixed(2)}px`,
        blur: `${randomBetween(0, 0.9).toFixed(2)}px`,
        text:
          Math.random() > 0.5
            ? '01001101 10100110 1101 0010 0111 10110010'
            : 'LEXA CHAT AI SESSION MODE CLOUD MEMORY 1010'
      })),
    [config.columnCount, density]
  );

  const accentClass =
    accent === 'green'
      ? 'text-neon-green/75'
      : accent === 'mixed'
        ? 'text-electric-cyan/80'
        : 'text-electric-cyan/75';

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(0,229,255,0.16),transparent_28%),radial-gradient(circle_at_top_right,rgba(139,92,246,0.16),transparent_24%),radial-gradient(circle_at_bottom,rgba(34,197,94,0.1),transparent_28%)]" />
      <div className={`absolute inset-0 bg-[linear-gradient(rgba(0,229,255,0.22)_1px,transparent_1px),linear-gradient(90deg,rgba(0,229,255,0.16)_1px,transparent_1px)] bg-[size:32px_32px] ${config.gridOpacity}`} />
      <div className={`absolute inset-0 ${config.wash}`} />
      <div className="absolute inset-0 bg-[repeating-linear-gradient(180deg,rgba(0,229,255,0.06)_0px,rgba(0,229,255,0.06)_1px,transparent_1px,transparent_4px)] opacity-55" />

      {glow && (
        <>
          <div className="absolute -top-20 left-[8%] h-64 w-64 rounded-full bg-electric-cyan/20 blur-[120px] animate-pulse-slow" />
          <div className="absolute top-[22%] right-[10%] h-72 w-72 rounded-full bg-neon-purple/18 blur-[140px] animate-pulse-slow" />
          <div className="absolute bottom-[-8%] left-[36%] h-64 w-64 rounded-full bg-neon-green/12 blur-[130px] animate-pulse-slow" />
        </>
      )}

      <div className={`absolute inset-0 mix-blend-screen ${config.layerOpacity}`}>
        {columns.map((column) => (
          <div
            key={column.id}
            className={`absolute top-[-24%] font-mono uppercase tracking-[0.34em] whitespace-nowrap [writing-mode:vertical-rl] drop-shadow-[0_0_8px_rgba(0,229,255,0.45)] ${config.fontSize} ${accentClass} animate-matrix-fall`}
            style={{
              left: column.left,
              opacity: column.opacity,
              animationDelay: column.delay,
              animationDuration: column.duration,
              filter: `blur(${column.blur})`,
              transform: `translateX(${column.drift})`
            }}
          >
            {column.text}
          </div>
        ))}
      </div>

      <div className="absolute inset-y-0 left-[8%] w-px bg-gradient-to-b from-transparent via-electric-cyan/50 to-transparent opacity-70" />
      <div className="absolute inset-y-0 right-[11%] w-px bg-gradient-to-b from-transparent via-neon-purple/45 to-transparent opacity-70" />
      <div className={`absolute inset-0 ${config.vignette}`} />
    </div>
  );
};

export default MatrixBackground;
