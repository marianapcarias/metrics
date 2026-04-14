import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import { Card, CardContent } from './ui/card';

export const WallVisual = ({ wall, previousWall }) => {
  const containerRef = React.useRef(null);
  const [containerW, setContainerW] = React.useState(220);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: wall.uniqueId });

  const style = { transform: CSS.Transform.toString(transform), transition };

  React.useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(([e]) => setContainerW(Math.max(e.contentRect.width - 32, 60)));
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const wallW = parseFloat(wall.width) || 0;
  const wallH = parseFloat(wall.height) || 0;

  // ── Scale ──────────────────────────────────────────────────────────────────
  const MAX_H = 160;
  let scale = 0, dispW = 0, dispH = 0;
  if (wallW > 0 && wallH > 0) {
    scale = Math.min(containerW / wallW, MAX_H / wallH, 1);
    dispW = wallW * scale;
    dispH = wallH * scale;
  }

  // ── Connection alignment ───────────────────────────────────────────────────
  // Calcula offset vertical para alinhar parede atual em relação à anterior
  const prevH = previousWall ? (parseFloat(previousWall.height) || 0) : 0;
  const prevDispH = prevH * scale;
  let offsetY = 0; // positivo = empurra para BAIXO

  if (previousWall && prevH > 0 && wallH > 0) {
    if (wall.connectionType === 'ceiling') {
      // Alinha pelo teto: ambas as paredes começam no mesmo nível (topo)
      offsetY = 0;
    } else if (wall.connectionType === 'floor') {
      // Alinha pelo piso: base da parede atual alinha com base da anterior
      // parede menor precisa ser empurrada para baixo
      offsetY = prevDispH - dispH;
    } else if (wall.connectionType === 'custom') {
      // Encontro superior (cm) = quantos cm abaixo do topo da parede anterior
      const topConn = parseFloat(wall.customConnectionTop) || 0;
      offsetY = topConn * scale;
    }
    // Garante que nunca saia para cima do container
    offsetY = Math.max(0, offsetY);
  }

  // ── Area ──────────────────────────────────────────────────────────────────
  const doorsArea = (wall.doors || []).reduce((a, d) => a + (parseFloat(d.width) || 0) * (parseFloat(d.height) || 0), 0);
  const windowsArea = (wall.windows || []).reduce((a, w) => a + (parseFloat(w.width) || 0) * (parseFloat(w.height) || 0), 0);
  const wallpaperOnDoor = wall.wallpaperOnDoor || false;
  const wallpaperOnWindow = wall.wallpaperOnWindow || false;
  const netArea = (wallW * wallH) - (wallpaperOnDoor ? 0 : doorsArea) - (wallpaperOnWindow ? 0 : windowsArea);

  return (
    <div ref={setNodeRef} style={style} className={isDragging ? 'opacity-50' : ''}>
      <Card className="border border-primary/20 hover:border-primary/40 transition-colors shadow-sm">
        <CardContent className="p-3">

          {/* Header */}
          <div className="flex items-center gap-2 mb-2">
            <div {...attributes} {...listeners}
              className="cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded flex-shrink-0">
              <GripVertical className="w-3.5 h-3.5 text-muted-foreground" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-foreground truncate">{wall.displayName}</p>
              {wallW > 0 && wallH > 0 && (
                <p className="text-[10px] text-muted-foreground">
                  {wallW} × {wallH} cm
                  {netArea > 0 && (
                    <span className="ml-1 font-medium text-primary">
                      · {(netArea / 10000).toFixed(2)} m²
                    </span>
                  )}
                </p>
              )}
            </div>
          </div>

          {/* Visual container */}
          <div
            ref={containerRef}
            className="bg-muted/30 rounded border border-border overflow-hidden flex items-start justify-center"
            style={{ width: '100%', height: `${MAX_H + 32}px` }}
          >
            {wallW > 0 && wallH > 0 ? (
              <div className="flex items-start justify-center w-full h-full px-4 pt-4">
                <div
                  style={{
                    width: `${dispW}px`,
                    height: `${dispH}px`,
                    marginTop: `${Math.max(0, offsetY)}px`,
                    flexShrink: 0,
                  }}
                  className="relative bg-blue-100 border-2 border-blue-400 rounded overflow-hidden"
                >
                  {/* Doors */}
                  {wall.doors?.map((door, di) => {
                    const dw = parseFloat(door.width) || 0;
                    const dh = parseFloat(door.height) || 0;
                    const dr = parseFloat(door.rightDistance) || 0;
                    const dleft = wallW - dr - dw;
                    if (dw <= 0 || dh <= 0) return null;
                    const isOut = dleft < 0 || dw > wallW || dh > wallH || dr + dw > wallW;
                    return (
                      <div key={door.id} style={{
                        width: `${Math.min(dw * scale, dispW)}px`,
                        height: `${Math.min(dh * scale, dispH)}px`,
                        left: `${Math.max(0, dleft * scale)}px`,
                        bottom: 0,
                      }}
                        className={`absolute border-2 rounded flex items-center justify-center overflow-hidden
                          ${isOut ? 'bg-red-100 border-red-400' : 'bg-orange-100 border-orange-400'}`}
                        title={`Porta ${di + 1}`}>
                        <span className="text-[9px] font-medium text-orange-700 leading-tight px-0.5">P{di + 1}</span>
                      </div>
                    );
                  })}

                  {/* Windows */}
                  {wall.windows?.map((win, wi) => {
                    const ww2 = parseFloat(win.width) || 0;
                    const wh2 = parseFloat(win.height) || 0;
                    const wf = parseFloat(win.floorHeight) || 0;
                    const wr = parseFloat(win.rightDistance) || 0;
                    const wleft = wallW - wr - ww2;
                    if (ww2 <= 0 || wh2 <= 0) return null;
                    const isOut = wleft < 0 || ww2 > wallW || wh2 + wf > wallH || wr + ww2 > wallW;
                    return (
                      <div key={win.id} style={{
                        width: `${Math.min(ww2 * scale, dispW)}px`,
                        height: `${Math.min(wh2 * scale, dispH)}px`,
                        left: `${Math.max(0, wleft * scale)}px`,
                        bottom: `${Math.min(wf * scale, dispH - wh2 * scale)}px`,
                      }}
                        className={`absolute border-2 rounded flex items-center justify-center overflow-hidden
                          ${isOut ? 'bg-red-100 border-red-400' : 'bg-cyan-100 border-cyan-400'}`}
                        title={`Janela ${wi + 1}`}>
                        <span className="text-[9px] font-medium text-cyan-700 leading-tight px-0.5">J{wi + 1}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center w-full h-full">
                <p className="text-xs text-muted-foreground">Defina largura e altura</p>
              </div>
            )}
          </div>

          {/* Footer tags */}
          <div className="mt-2 space-y-1">
            {wall.connectionType && !isNaN(prevH) && prevH > 0 && prevH !== wallH && (
              <div className="text-[10px] text-muted-foreground bg-muted px-2 py-1 rounded">
                Conexão: {wall.connectionType === 'ceiling' ? 'Pelo teto' : wall.connectionType === 'floor' ? 'Pelo piso' : 'Personalizada'}
              </div>
            )}
            {(wallpaperOnDoor || wallpaperOnWindow) && (
              <div className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-100">
                ✓ Papel de parede: {[wallpaperOnDoor && 'porta', wallpaperOnWindow && 'janela'].filter(Boolean).join(' e ')}
              </div>
            )}
          </div>

        </CardContent>
      </Card>
    </div>
  );
};

export default WallVisual;
