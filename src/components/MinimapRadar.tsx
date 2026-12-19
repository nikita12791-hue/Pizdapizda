import { useEffect, useRef } from 'react';

interface MinimapRadarProps {
  playerX: number;
  playerZ: number;
  playerYaw: number;
  carX: number;
  carZ: number;
  heliX?: number;
  heliZ?: number;
  planeX?: number;
  planeZ?: number;
  nastyaX: number;
  nastyaZ: number;
  shipX: number;
  shipZ: number;
  questTarget: [number, number] | null;
  zoneName: string;
}

export function MinimapRadar({
  playerX,
  playerZ,
  playerYaw,
  carX,
  carZ,
  heliX = 41.8,
  heliZ = -80,
  planeX = -358,
  planeZ = -250,
  nastyaX,
  nastyaZ,
  shipX,
  shipZ,
  questTarget,
  zoneName,
}: MinimapRadarProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 180;
    const half = size * 0.5;
    const scale = 1.05; // ~85m radar radius

    ctx.clearRect(0, 0, size, size);

    // Clip circular GTA radar
    ctx.save();
    ctx.beginPath();
    ctx.arc(half, half, half - 2, 0, Math.PI * 2);
    ctx.clip();

    // Base dark urban ground
    ctx.fillStyle = '#111c2b';
    ctx.fillRect(0, 0, size, size);

    const toRadar = (wx: number, wz: number): [number, number] => {
      const dx = wx - playerX;
      const dz = wz - playerZ;
      const cos = Math.cos(playerYaw);
      const sin = Math.sin(playerYaw);
      const right = dx * cos - dz * sin;
      const ahead = -dx * sin - dz * cos;
      return [half + right * scale, half - ahead * scale];
    };

    const drawWorldPoly = (pts: [number, number][], fill: string) => {
      ctx.beginPath();
      pts.forEach(([wx, wz], idx) => {
        const [rx, ry] = toRadar(wx, wz);
        if (idx === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      });
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    };

    // Frozen Dnieper River (east of embankment x=34 to far left bank x=340)
    drawWorldPoly(
      [
        [34, -410],
        [340, -410],
        [340, 590],
        [34, 590],
      ],
      '#183c61',
    );

    // Waterfront River Port Pier (x: 33.6..46, z: -28..-8)
    drawWorldPoly(
      [
        [33.6, -28],
        [46.2, -28],
        [46.2, -8],
        [33.6, -8],
      ],
      '#28384d',
    );

    // River Cruise Ship "Каштан" (live coordinates!)
    drawWorldPoly(
      [
        [shipX - 5.2, shipZ - 10],
        [shipX + 5.2, shipZ - 10],
        [shipX + 5.2, shipZ + 10],
        [shipX - 5.2, shipZ + 10],
      ],
      '#cbd5e1',
    );

    // Trukhaniv Island (x: 148..224, z: -55..145)
    drawWorldPoly(
      [
        [148, -55],
        [224, -55],
        [224, 145],
        [148, 145],
      ],
      '#1b382a',
    );

    // Hydropark Island (x: 148..224, z: 176..256)
    drawWorldPoly(
      [
        [148, 176],
        [224, 176],
        [224, 256],
        [148, 256],
      ],
      '#1a3a2f',
    );

    // Lavra & Motherland Hill Plateau (x: 48..96, z: -364..-274)
    drawWorldPoly(
      [
        [48, -364],
        [96, -364],
        [96, -274],
        [48, -274],
      ],
      '#233b2e',
    );

    // Shevchenko Park & KNU Plateau (x: -270..-180, z: 42..98)
    drawWorldPoly(
      [
        [-270, 42],
        [-180, 42],
        [-180, 98],
        [-270, 98],
      ],
      '#1b3829',
    );

    // Elite JK «Поділ Sky Residence» Courtyard (x: -44..22, z: 326..408)
    drawWorldPoly(
      [
        [-44, 326],
        [22, 326],
        [22, 408],
        [-44, 408],
      ],
      '#263144',
    );

    // Outskirts JK «Київські Пагорби» (x: -222..-40, z: 440..575)
    drawWorldPoly(
      [
        [-222, 440],
        [-40, 440],
        [-40, 575],
        [-222, 575],
      ],
      '#1f2d45',
    );

    // Volodymyrska Hill & Khreshchatyi Park Terrace (west of x=-18, south to -120)
    drawWorldPoly(
      [
        [-150, -120],
        [-18, -120],
        [-18, 48],
        [-150, 48],
      ],
      '#1b3328',
    );

    // New Kyiv Districts: VDNG, Vokzalna, Zoo, Helipad, Zhuliany & Boryspil Airports
    drawWorldPoly([[-220, -395], [-135, -395], [-135, -315], [-220, -315]], '#1d364a');
    drawWorldPoly([[-260, -210], [-186, -210], [-186, -142], [-260, -142]], '#2b3248');
    drawWorldPoly([[-258, 200], [-186, 200], [-186, 280], [-258, 280]], '#1d3b2b');
    drawWorldPoly([[33.4, -86], [48, -86], [48, -74], [33.4, -74]], '#28384d');
    drawWorldPoly([[-395, -395], [-265, -395], [-265, -145], [-395, -145]], '#202b3d');
    drawWorldPoly([[-370, -380], [-346, -380], [-346, -155], [-370, -155]], '#475569');
    drawWorldPoly([[274, 55], [405, 55], [405, 320], [274, 320]], '#202b3d');
    drawWorldPoly([[348, 70], [372, 70], [372, 295], [348, 295]], '#475569');

    // Street Network
    ctx.strokeStyle = '#3c4c63';
    ctx.lineCap = 'round';
    const drawRoad = (x1: number, z1: number, x2: number, z2: number, width: number) => {
      const [ax, ay] = toRadar(x1, z1);
      const [bx, by] = toRadar(x2, z2);
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    };

    // N-S streets (extended south to Olimpiyskiy -390 & north to Elite JK 330)
    drawRoad(-2, -148, -2, 326, 10);
    drawRoad(27.5, -390, 27.5, 330, 9);
    drawRoad(-42, -320, -42, -148, 8);
    drawRoad(-26, 50, -26, 308, 8);
    drawRoad(-48, 84, -48, 308, 8);
    drawRoad(-70, 88, -70, 290, 8);

    // E-W cross streets
    drawRoad(-46, -320, 32, -320, 8);
    drawRoad(-46, -246, 32, -246, 8);
    drawRoad(-46, -152, 32, -152, 8);
    drawRoad(-8, -112, 32, -112, 8);
    drawRoad(-16, -48, 32, -48, 8);
    drawRoad(-32, 54, 32, 54, 8);
    drawRoad(-74, 88, 32, 88, 9);
    drawRoad(-74, 124, 32, 124, 8);
    drawRoad(-74, 160, 32, 160, 8);
    drawRoad(-74, 198, 32, 198, 12);
    drawRoad(-74, 244, 32, 244, 9);
    drawRoad(-74, 288, 32, 288, 9);
    drawRoad(-44, 324, 32, 324, 9);
    // Connecting avenues to VDNG, Vokzalna, Zoo & Outskirts JK «Київські Пагорби»
    drawRoad(-225, -345, -42, -345, 7);
    drawRoad(-225, -175, -42, -175, 7);
    drawRoad(-225, 244, -74, 244, 7);
    drawRoad(-48, 308, -48, 446, 8);
    drawRoad(-214, 446, 27.5, 446, 9);
    drawRoad(-152, 355, -152, 446, 7);
    drawRoad(-11, 408, -11, 446, 7);

    // Venetian Bridge & Hydropark -> Boryspil Airport Causeway
    ctx.strokeStyle = '#60a5fa';
    drawRoad(184, 145, 184, 176, 5);
    drawRoad(224, 186, 294, 186, 5);

    // Ice Race Track oval on Frozen Dnieper (center 92, 140)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const [ix, iy] = toRadar(92 + Math.cos(a) * 21, 140 + Math.sin(a) * 55);
      if (i === 0) ctx.moveTo(ix, iy);
      else ctx.lineTo(ix, iy);
    }
    ctx.closePath();
    ctx.stroke();

    // Andriivskyi Descent (x: -32..-96, z = 68), Upper Kyiv Promenade (-96..-174, z = 68) & Alley of Heroes (x: -36..-92, z = -205)
    ctx.strokeStyle = '#94a3b8';
    drawRoad(-32, 68, -96, 68, 7);
    drawRoad(-96, 68, -174, 68, 7);
    ctx.strokeStyle = '#b45309';
    drawRoad(-36, -205, -92, -205, 7);

    // Glass Bridge on Volodymyrska Hill -> Khreshchatyi Park (x=-74.5, z=-21..-63)
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 4;
    const [gb1x, gb1y] = toRadar(-74.5, -21);
    const [gb2x, gb2y] = toRadar(-74.5, -63);
    ctx.beginPath();
    ctx.moveTo(gb1x, gb1y);
    ctx.lineTo(gb2x, gb2y);
    ctx.stroke();

    // Pedestrian Bridge across the Dnieper (x: 33..149, z = 5)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    const [b1x, b1y] = toRadar(33, 5);
    const [b2x, b2y] = toRadar(149, 5);
    ctx.beginPath();
    ctx.moveTo(b1x, b1y);
    ctx.lineTo(b2x, b2y);
    ctx.stroke();

    // Trukhaniv Island Park & Bike Loop Roads
    ctx.strokeStyle = '#3c4c63';
    drawRoad(149, 5, 190, 5, 4);
    drawRoad(158, -34, 158, 116, 4);
    drawRoad(210, -34, 210, 116, 4);
    drawRoad(158, -34, 210, -34, 4);
    drawRoad(158, 116, 210, 116, 4);

    // Funicular diagonal line
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    const [f1x, f1y] = toRadar(-14, -4);
    const [f2x, f2y] = toRadar(-76, -4);
    ctx.beginPath();
    ctx.moveTo(f1x, f1y);
    ctx.lineTo(f2x, f2y);
    ctx.stroke();

    // Landmark Badges
    const drawBadge = (wx: number, wz: number, text: string, bg: string, fg = '#fff') => {
      const [rx, ry] = toRadar(wx, wz);
      // Clamp slightly inside edge if offscreen so player still sees direction
      const dx = rx - half;
      const dy = ry - half;
      const dist = Math.hypot(dx, dy);
      const maxR = half - 11;
      const cx = dist > maxR ? half + (dx / dist) * maxR : rx;
      const cy = dist > maxR ? half + (dy / dist) * maxR : ry;

      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0b1322';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = fg;
      ctx.font = 'bold 9.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, cx, cy + 0.5);
    };

    drawBadge(6, 14.5, 'М', '#059669');
    drawBadge(4.5, -18, 'Я', '#d97706', '#0f172a');
    drawBadge(40, -18, 'Рв', '#0284c7');
    drawBadge(12, 41.5, 'Пм', '#64748b');
    drawBadge(13.5, -76, 'Ас', '#ef4444');
    drawBadge(-74.5, -42, 'См', '#0ea5e9');
    drawBadge(-89, -86, 'Ар', '#64748b');
    drawBadge(12.4, 185.0, 'М', '#0284c7');
    drawBadge(13.5, 105.5, '$', '#16a34a');
    drawBadge(8.4, 136, 'F', '#0ea5e9');
    drawBadge(-14.5, 226, 'К', '#d97706', '#0f172a');
    drawBadge(13.5, 266, 'Мз', '#4f46e5');
    drawBadge(-14.5, 266, 'Кв', '#0284c7');
    drawBadge(-37, 266, 'Кн', '#9333ea');
    drawBadge(34, 5, 'Мс', '#0ea5e9');
    drawBadge(182, 14, 'Тр', '#15803d');
    drawBadge(144, 42, 'Р', '#0284c7');
    drawBadge(165, 56, 'С', '#ea580c');
    drawBadge(153, 88, 'Вж', '#b45309');
    drawBadge(196, -10, 'Чн', '#0891b2');
    drawBadge(6, -166, 'М', '#eab308', '#0f172a');
    drawBadge(-8, -210, 'Мд', '#ca8a04', '#0f172a');
    drawBadge(-88, -205, 'Аг', '#991b1b');
    drawBadge(-94, 68, 'Ац', '#0d9488');
    drawBadge(16, -226, 'Ор', '#10b981');
    drawBadge(-37, 219, 'Пл', '#6366f1');
    // Extended Maidan, Upper Kyiv & Trukhaniv badges
    drawBadge(15.8, -180.5, 'Гп', '#2563eb');
    drawBadge(-8, -237, 'Ук', '#eab308', '#0f172a');
    drawBadge(-23, -178, 'Гл', '#06b6d4', '#0f172a');
    drawBadge(-8, -191.5, 'Гл', '#06b6d4', '#0f172a');
    drawBadge(-136, 68, 'Сф', '#10b981');
    drawBadge(-172, 68, 'Зв', '#d97706', '#0f172a');
    drawBadge(-58, 53, 'ЗР', '#b45309');
    drawBadge(-107.5, 7.5, 'Мх', '#38bdf8', '#0f172a');
    drawBadge(40.8, -54.0, 'ЗК', '#eab308', '#0f172a');
    drawBadge(130, 26, 'Хк', '#0284c7');
    drawBadge(203, 96, 'Трп', '#e11d48');
    drawBadge(180, 34, 'Хс', '#0ea5e9');
    drawBadge(190, -13, 'Лб', '#ca8a04', '#0f172a');
    // Grand Expansion Badges
    drawBadge(13, -244, 'Пр', '#e11d48');
    drawBadge(-8, -280, 'Бс', '#4f46e5');
    drawBadge(-9, -345, 'Ол', '#0284c7');
    drawBadge(64, -304, 'Лв', '#d97706', '#0f172a');
    drawBadge(80, -338, 'БМ', '#94a3b8', '#0f172a');
    drawBadge(-214, 68, 'КН', '#991b1b');
    drawBadge(163, 224, 'М', '#0ea5e9');
    drawBadge(196, 206, 'Кч', '#0d9488');
    drawBadge(74, 112, 'Лт', '#06b6d4', '#0f172a');
    drawBadge(8.5, 305, 'Тн', '#0284c7');
    drawBadge(-11, 350, 'ЖК', '#eab308', '#0f172a');
    // 4 Bus Stop badges
    drawBadge(33.2, -4.0, 'A', '#0284c7');
    drawBadge(22.1, 74.0, 'A', '#0284c7');
    drawBadge(22.1, 214.0, 'A', '#0284c7');
    drawBadge(22.1, -158.0, 'A', '#0284c7');
    drawBadge(41.8, -80.0, 'H', '#0ea5e9');
    drawBadge(-188, -356, 'ВД', '#8b5cf6');
    drawBadge(-124, -326, 'М', '#8b5cf6');
    drawBadge(-222, -175, 'ЖД', '#ec4899');
    drawBadge(-198, -175, 'М', '#ec4899');
    drawBadge(-222, 240, 'Зо', '#10b981');
    drawBadge(-196, 240, 'М', '#10b981');
    drawBadge(-138, 495, 'Пг', '#f59e0b', '#0f172a');
    drawBadge(-144, 502, 'B1', '#64748b');
    drawBadge(-175, 355, 'ТВ', '#f43f5e');
    drawBadge(-288, -270, 'IEV', '#0ea5e9');
    drawBadge(-259, -238, 'М', '#0ea5e9');
    drawBadge(294, 186, 'KBP', '#0ea5e9');
    drawBadge(262, 232.6, 'М', '#38bdf8', '#0f172a');
    drawBadge(-76, -96.5, 'Трл', '#10b981');
    drawBadge(-74.5, 22, 'Лж', '#38bdf8', '#0f172a');

    // Car Blip
    const [cx, cy] = toRadar(carX, carZ);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(cx - 4.5, cy - 4.5, 9, 9);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - 4.5, cy - 4.5, 9, 9);

    // Helicopter Blip
    const [hx, hy] = toRadar(heliX, heliZ);
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.arc(hx, hy, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 7px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('H', hx, hy + 0.4);

    // Live Passenger Airliner Blip (clamped to rim)
    {
      const [axRaw, ayRaw] = toRadar(planeX, planeZ);
      const dx = axRaw - half;
      const dy = ayRaw - half;
      const d = Math.hypot(dx, dy);
      const maxR = half - 10;
      const ax = d > maxR ? half + (dx / d) * maxR : axRaw;
      const ay = d > maxR ? half + (dy / d) * maxR : ayRaw;
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(ax, ay, 5.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0b1322';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#0b1322';
      ctx.font = 'bold 7.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✈', ax, ay + 0.4);
    }

    // Nastya Blip
    const [nx, ny] = toRadar(nastyaX, nastyaZ);
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(nx, ny, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff1f2';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Active Quest Target (clamped to radar rim if far)
    if (questTarget) {
      const [qx, qy] = toRadar(questTarget[0], questTarget[1]);
      const dx = qx - half;
      const dy = qy - half;
      const d = Math.hypot(dx, dy);
      const maxR = half - 10;
      const tx = d > maxR ? half + (dx / d) * maxR : qx;
      const ty = d > maxR ? half + (dy / d) * maxR : qy;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(tx, ty, 7.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(tx, ty, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center Player Direction Arrow (always pointing UP on rotating radar)
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(half, half - 8);
    ctx.lineTo(half + 6, half + 6);
    ctx.lineTo(half, half + 2.5);
    ctx.lineTo(half - 6, half + 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0b1322';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // North indicator on rim
    const [northX, northY] = toRadar(playerX, playerZ - 80);
    const ndx = northX - half;
    const ndy = northY - half;
    const nd = Math.max(1, Math.hypot(ndx, ndy));
    const nEdgeX = half + (ndx / nd) * (half - 10);
    const nEdgeY = half + (ndy / nd) * (half - 10);
    ctx.fillStyle = '#0b1322';
    ctx.beginPath();
    ctx.arc(nEdgeX, nEdgeY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 9px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', nEdgeX, nEdgeY + 0.5);

    ctx.restore();
  }, [playerX, playerZ, playerYaw, carX, carZ, heliX, heliZ, planeX, planeZ, nastyaX, nastyaZ, shipX, shipZ, questTarget]);

  return (
    <div className="pointer-events-none flex flex-col items-end gap-1">
      <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full border-2 border-white/25 bg-[#09121e] shadow-2xl overflow-hidden">
        <canvas
          ref={canvasRef}
          width={180}
          height={180}
          className="w-full h-full block"
        />
      </div>
      <span className="text-[11px] font-medium text-slate-200 bg-[#0b1322]/85 border border-white/15 rounded-lg px-2 py-0.5 max-w-[160px] truncate">
        {zoneName}
      </span>
    </div>
  );
}
