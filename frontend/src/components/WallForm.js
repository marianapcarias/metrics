import React from 'react';
import { Trash2, ChevronDown, ChevronUp, Plus, X, AlertCircle, AlertTriangle } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader } from './ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';

// ─── Shared primitives ────────────────────────────────────────────────────────

const CustomCheckbox = ({ id, checked, onChange, label }) => (
  <label htmlFor={id} className="flex items-center gap-2 cursor-pointer select-none group">
    <div
      id={id}
      onClick={() => onChange(!checked)}
      className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all duration-150
        ${checked ? 'bg-primary border-primary' : 'bg-white border-input group-hover:border-primary/60'}`}
    >
      {checked && (
        <svg viewBox="0 0 10 8" className="w-2.5 h-2" fill="none"
          stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="1,4 3.5,6.5 9,1" />
        </svg>
      )}
    </div>
    {label && <span className="text-sm text-foreground font-normal">{label}</span>}
  </label>
);

// ✅ Radio igual ao ItemForm — círculo externo + bolinha interna
const CustomRadio = ({ value, selected, onChange, label, id }) => (
  <label htmlFor={id} className="flex items-center gap-2.5 cursor-pointer select-none group" onClick={() => onChange(value)}>
    <div id={id} className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-150
      ${selected ? 'border-primary bg-white' : 'border-input bg-white group-hover:border-primary/60'}`}>
      {selected && <div className="w-2 h-2 rounded-full bg-primary" />}
    </div>
    <span className="text-xs font-normal text-foreground">{label}</span>
  </label>
);

// ✅ Input numérico sem setas (spinners)
const NumInput = ({ value, onChange, onBlur, placeholder = '0', className = '', hasError = false }) => (
  <input
    type="text"
    inputMode="numeric"
    pattern="[0-9]*"
    placeholder={placeholder}
    value={value}
    onChange={(e) => {
      // Permite apenas dígitos e ponto decimal
      const v = e.target.value.replace(/[^0-9.]/g, '');
      onChange(v);
    }}
    onBlur={onBlur}
    className={`
      w-full h-8 px-3 rounded-md border bg-background text-sm
      focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1
      transition-colors
      ${hasError ? 'border-destructive' : 'border-input hover:border-primary/40'}
      ${className}
      [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none
    `}
  />
);

const FieldError = ({ message, warning = false }) =>
  message ? (
    <p className={`flex items-center gap-1 text-xs mt-1 ${warning ? 'text-amber-600' : 'text-destructive'}`}>
      {warning ? <AlertTriangle className="w-3 h-3 flex-shrink-0" /> : <AlertCircle className="w-3 h-3 flex-shrink-0" />}
      {message}
    </p>
  ) : null;

// ─── Overlap / out-of-bounds validation ──────────────────────────────────────

const getDoorWarning = (door, wall) => {
  const dw = parseFloat(door.width) || 0;
  const dh = parseFloat(door.height) || 0;
  const dr = parseFloat(door.rightDistance) || 0;
  const ww = parseFloat(wall.width) || 0;
  const wh = parseFloat(wall.height) || 0;
  if (!dw || !dh || !ww || !wh) return null;
  if (dw > ww) return 'Largura da porta excede a largura da parede';
  if (dh > wh) return 'Altura da porta excede a altura da parede';
  if (dr + dw > ww) return 'Porta ultrapassa o limite esquerdo da parede';
  return null;
};

const getWindowWarning = (win, wall) => {
  const ww2 = parseFloat(win.width) || 0;
  const wh2 = parseFloat(win.height) || 0;
  const wf = parseFloat(win.floorHeight) || 0;
  const wr = parseFloat(win.rightDistance) || 0;
  const wallW = parseFloat(wall.width) || 0;
  const wallH = parseFloat(wall.height) || 0;
  if (!ww2 || !wh2 || !wallW || !wallH) return null;
  if (ww2 > wallW) return 'Largura da janela excede a largura da parede';
  if (wh2 + wf > wallH) return 'Janela ultrapassa a altura da parede (altura + dist. piso)';
  if (wr + ww2 > wallW) return 'Janela ultrapassa o limite esquerdo da parede';
  return null;
};

// Checks if two openings overlap on the wall
const checkOverlap = (openings, wall) => {
  const ww = parseFloat(wall.width) || 0;
  const intervals = openings
    .map(o => {
      const ow = parseFloat(o.width) || 0;
      const or_ = parseFloat(o.rightDistance) || 0;
      const left = ww - or_ - ow;
      return { left, right: left + ow };
    })
    .filter(i => i.left >= 0);

  for (let i = 0; i < intervals.length; i++) {
    for (let j = i + 1; j < intervals.length; j++) {
      if (intervals[i].left < intervals[j].right && intervals[j].left < intervals[i].right) {
        return true;
      }
    }
  }
  return false;
};

// ─── Component ────────────────────────────────────────────────────────────────

export const WallForm = ({ wall, wallNumber, isFirstWall, previousWallHeight, updateWall, deleteWall }) => {
  const [isOpen, setIsOpen] = React.useState(true);
  const [wallErrors, setWallErrors] = React.useState({});

  const updateWallField = (field, value) => {
    updateWall(wall.id, { ...wall, [field]: value });
    if (wallErrors[field]) setWallErrors(prev => ({ ...prev, [field]: null }));
  };

  const validateDimension = (field, value) => {
    if (!value || parseFloat(value) <= 0) {
      setWallErrors(prev => ({
        ...prev,
        [field]: `${field === 'width' ? 'Largura' : 'Altura'} é obrigatória`
      }));
    }
  };

  const addDoor = () => {
    if (!wall.width || !wall.height) {
      setWallErrors({ width: !wall.width ? 'Informe antes de adicionar' : null, height: !wall.height ? 'Informe antes de adicionar' : null });
      return;
    }
    updateWall(wall.id, { ...wall, doors: [...(wall.doors || []), { id: Date.now(), width: '', height: '', rightDistance: '' }] });
  };

  const updateDoor = (doorId, field, value) => {
    updateWall(wall.id, { ...wall, doors: wall.doors.map(d => d.id === doorId ? { ...d, [field]: value } : d) });
  };

  const deleteDoor = (doorId) => {
    updateWall(wall.id, { ...wall, doors: wall.doors.filter(d => d.id !== doorId) });
  };

  const addWindow = () => {
    if (!wall.width || !wall.height) {
      setWallErrors({ width: !wall.width ? 'Informe antes de adicionar' : null, height: !wall.height ? 'Informe antes de adicionar' : null });
      return;
    }
    updateWall(wall.id, { ...wall, windows: [...(wall.windows || []), { id: Date.now(), width: '', height: '', floorHeight: '', rightDistance: '' }] });
  };

  const updateWindow = (winId, field, value) => {
    updateWall(wall.id, { ...wall, windows: wall.windows.map(w => w.id === winId ? { ...w, [field]: value } : w) });
  };

  const deleteWindow = (winId) => {
    updateWall(wall.id, { ...wall, windows: wall.windows.filter(w => w.id !== winId) });
  };

  const wallW = parseFloat(wall.width) || 0;
  const wallH = parseFloat(wall.height) || 0;
  const prevH = parseFloat(previousWallHeight) || 0;
  // ✅ Mostra conexão sempre que não for a primeira parede e ambas tiverem medidas
  const showConnectionOptions = !isFirstWall && wallH > 0 && prevH > 0;

  const hasDoors = wall.doors?.length > 0;
  const hasWindows = wall.windows?.length > 0;
  const hasOpenings = hasDoors || hasWindows;

  // ✅ Cálculo de área
  const wallArea = wallW * wallH;
  const doorsArea = (wall.doors || []).reduce((acc, d) => {
    const dw = parseFloat(d.width) || 0;
    const dh = parseFloat(d.height) || 0;
    return acc + dw * dh;
  }, 0);
  const windowsArea = (wall.windows || []).reduce((acc, w) => {
    const ww = parseFloat(w.width) || 0;
    const wh = parseFloat(w.height) || 0;
    return acc + ww * wh;
  }, 0);

  // Desconta abertura apenas se wallpaperOnDoor/Window NÃO estiver habilitado
  const wallpaperOnDoor = wall.wallpaperOnDoor || false;
  const wallpaperOnWindow = wall.wallpaperOnWindow || false;
  const effectiveArea = wallArea
    - (wallpaperOnDoor ? 0 : doorsArea)
    - (wallpaperOnWindow ? 0 : windowsArea);

  // Overlap check para todas as aberturas juntas
  const allOpenings = [...(wall.doors || []), ...(wall.windows || [])];
  const hasOverlap = wallW > 0 && allOpenings.length > 1 && checkOverlap(allOpenings, wall);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="bg-secondary/30 border border-border">
        {/* ── Header ── */}
        <CardHeader className="py-2 px-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-foreground">
              Parede {wallNumber}
              {wallArea > 0 && (
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                  — Área: {(effectiveArea / 10000).toFixed(2)} m²
                </span>
              )}
            </span>
            <div className="flex items-center gap-1">
              {/* ✅ Lixeira: fundo azul stroke branco, hover fundo vermelho */}
              <Button variant="ghost" size="sm" onClick={() => deleteWall(wall.id)}
                className="h-7 w-7 p-0 bg-primary text-white hover:bg-destructive hover:text-white transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
              {/* ✅ Minimizar: fundo azul stroke branco, hover laranja */}
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm"
                  className="h-7 w-7 p-0 bg-primary text-white hover:bg-orange-500 hover:text-white transition-colors">
                  {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </Button>
              </CollapsibleTrigger>
            </div>
          </div>
        </CardHeader>

        <CollapsibleContent>
          <CardContent className="px-3 pb-3 pt-0 space-y-4">

            {/* ── Dimensões ── */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-medium">Largura (cm) <span className="text-destructive">*</span></Label>
                <NumInput value={wall.width} hasError={!!wallErrors.width}
                  onChange={(v) => updateWallField('width', v)}
                  onBlur={(e) => validateDimension('width', e.target.value)} />
                <FieldError message={wallErrors.width} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium">Altura (cm) <span className="text-destructive">*</span></Label>
                <NumInput value={wall.height} hasError={!!wallErrors.height}
                  onChange={(v) => updateWallField('height', v)}
                  onBlur={(e) => validateDimension('height', e.target.value)} />
                <FieldError message={wallErrors.height} />
              </div>
            </div>

            {/* ── Tipo de Conexão ── */}
            {showConnectionOptions && (
              <div className="p-3 bg-primary/5 rounded-lg border border-primary/15 space-y-2">
                <Label className="text-xs font-semibold text-primary">Conexão com Parede Anterior</Label>
                <div className="space-y-2">
                  <CustomRadio id={`ceiling-${wall.id}`} value="ceiling"
                    selected={(wall.connectionType || 'ceiling') === 'ceiling'}
                    onChange={(v) => updateWallField('connectionType', v)}
                    label="Conectar pelo teto (parte superior contínua)" />
                  <CustomRadio id={`floor-${wall.id}`} value="floor"
                    selected={wall.connectionType === 'floor'}
                    onChange={(v) => updateWallField('connectionType', v)}
                    label="Conectar pelo piso (parte inferior contínua)" />
                  <CustomRadio id={`custom-${wall.id}`} value="custom"
                    selected={wall.connectionType === 'custom'}
                    onChange={(v) => updateWallField('connectionType', v)}
                    label="Conexão personalizada" />
                </div>
                {wall.connectionType === 'custom' && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="space-y-1">
                      <Label className="text-xs">Encontro superior (cm)</Label>
                      <NumInput value={wall.customConnectionTop}
                        onChange={(v) => updateWallField('customConnectionTop', v)} />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Encontro inferior (cm)</Label>
                      <NumInput value={wall.customConnectionBottom}
                        onChange={(v) => updateWallField('customConnectionBottom', v)} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── Aviso de sobreposição global ── */}
            {hasOverlap && (
              <div className="flex items-start gap-2 p-2 bg-amber-50 border border-amber-200 rounded-md">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-amber-700">Aberturas se sobrepõem nesta parede. Verifique as posições.</p>
              </div>
            )}

            {/* ── Portas ── */}
            <div className="space-y-2 pt-1 border-t border-border">
              <Label className="text-xs font-semibold" style={{ color: 'hsl(var(--accent, 25 80% 55%))' }}>Portas</Label>
              {(!wall.doors || wall.doors.length === 0) ? (
                <p className="text-xs text-muted-foreground italic">Nenhuma porta adicionada</p>
              ) : (
                <div className="space-y-2">
                  {wall.doors.map((door, doorIndex) => {
                    const warn = getDoorWarning(door, wall);
                    return (
                      <div key={door.id} className="p-3 bg-background rounded-lg border border-border space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-semibold">Porta {doorIndex + 1}</Label>
                          {/* ✅ X: fundo azul stroke branco, hover vermelho */}
                          <Button variant="ghost" size="sm" onClick={() => deleteDoor(door.id)}
                            className="h-6 w-6 p-0 bg-primary text-white hover:bg-destructive hover:text-white transition-colors rounded">
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <Label className="text-xs">Largura (cm)</Label>
                            <NumInput value={door.width} onChange={(v) => updateDoor(door.id, 'width', v)} />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Altura (cm)</Label>
                            <NumInput value={door.height} onChange={(v) => updateDoor(door.id, 'height', v)} />
                          </div>
                          <div className="col-span-2 space-y-1">
                            <Label className="text-xs">Distância da borda direita (cm)</Label>
                            <NumInput value={door.rightDistance} onChange={(v) => updateDoor(door.id, 'rightDistance', v)} />
                          </div>
                        </div>
                        {warn && <FieldError message={warn} warning />}
                      </div>
                    );
                  })}
                </div>
              )}
              {/* ✅ Botão de adicionar ABAIXO, largura total */}
              <Button onClick={addDoor} size="sm" variant="outline" className="w-full gap-1.5 text-xs h-8 mt-1">
                <Plus className="w-3 h-3" /> Adicionar Porta
              </Button>
            </div>

            {/* ── Janelas ── */}
            <div className="space-y-2 pt-1 border-t border-border">
              <Label className="text-xs font-semibold text-primary">Janelas</Label>
              {(!wall.windows || wall.windows.length === 0) ? (
                <p className="text-xs text-muted-foreground italic">Nenhuma janela adicionada</p>
              ) : (
                <div className="space-y-2">
                  {wall.windows.map((win, winIndex) => {
                    const warn = getWindowWarning(win, wall);
                    return (
                      <div key={win.id} className="p-3 bg-background rounded-lg border border-border space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-semibold">Janela {winIndex + 1}</Label>
                          <Button variant="ghost" size="sm" onClick={() => deleteWindow(win.id)}
                            className="h-6 w-6 p-0 bg-primary text-white hover:bg-destructive hover:text-white transition-colors rounded">
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <Label className="text-xs">Largura (cm)</Label>
                            <NumInput value={win.width} onChange={(v) => updateWindow(win.id, 'width', v)} />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Altura (cm)</Label>
                            <NumInput value={win.height} onChange={(v) => updateWindow(win.id, 'height', v)} />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Altura do piso (cm)</Label>
                            <NumInput value={win.floorHeight} onChange={(v) => updateWindow(win.id, 'floorHeight', v)} />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Distância da borda direita (cm)</Label>
                            <NumInput value={win.rightDistance} onChange={(v) => updateWindow(win.id, 'rightDistance', v)} />
                          </div>
                        </div>
                        {warn && <FieldError message={warn} warning />}
                      </div>
                    );
                  })}
                </div>
              )}
              <Button onClick={addWindow} size="sm" variant="outline" className="w-full gap-1.5 text-xs h-8 mt-1">
                <Plus className="w-3 h-3" /> Adicionar Janela
              </Button>
            </div>

            {/* ── Papel de parede em aberturas ── */}
            {hasOpenings && (
              <div className="pt-1 border-t border-border space-y-2">
                <Label className="text-xs font-medium text-foreground block">
                  Aplicar papel de parede sobre abertura?
                </Label>
                <div className="flex gap-4">
                  {hasDoors && (
                    <CustomCheckbox
                      id={`wallpaper-door-${wall.id}`}
                      checked={wallpaperOnDoor}
                      onChange={(v) => updateWallField('wallpaperOnDoor', v)}
                      label="Porta"
                    />
                  )}
                  {hasWindows && (
                    <CustomCheckbox
                      id={`wallpaper-window-${wall.id}`}
                      checked={wallpaperOnWindow}
                      onChange={(v) => updateWallField('wallpaperOnWindow', v)}
                      label="Janela"
                    />
                  )}
                </div>
                {wallArea > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Área efetiva: <span className="font-medium text-foreground">{(effectiveArea / 10000).toFixed(2)} m²</span>
                    {(doorsArea > 0 || windowsArea > 0) && !wallpaperOnDoor && !wallpaperOnWindow && (
                      <span className="text-muted-foreground/70"> (descontando aberturas)</span>
                    )}
                  </p>
                )}
              </div>
            )}

          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
};

export default WallForm;
