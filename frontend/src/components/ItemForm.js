import React from 'react';
import { Trash2, Plus, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader } from './ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import WallForm from './WallForm';

// Opções de material
const MATERIAL_OPTIONS = [
  { value: '', label: 'Selecione o material' },
  { value: 'Papel Text. Linho', label: 'Papel Text. Linho' },
  { value: 'Papel Text. Arenito', label: 'Papel Text. Arenito' },
  { value: 'Papel Liso', label: 'Papel Liso' },
  { value: 'Adesivo Liso', label: 'Adesivo Liso' },
  { value: 'Adesivo Text. Linho', label: 'Adesivo Text. Linho' },
  { value: 'Adesivo Text. Arenito', label: 'Adesivo Text. Arenito' },
];

// ✅ Checkbox com quadrado externo + check branco SVG interno
const CustomCheckbox = ({ id, checked, onChange, label, className = '' }) => (
  <label
    htmlFor={id}
    className={`flex items-start gap-2.5 cursor-pointer select-none group ${className}`}
  >
    <div
      id={id}
      onClick={() => onChange(!checked)}
      className={`
        w-4 h-4 mt-0.5 rounded flex items-center justify-center flex-shrink-0
        border-2 transition-all duration-150
        ${checked
          ? 'bg-primary border-primary'
          : 'bg-white border-input group-hover:border-primary/60'
        }
      `}
    >
      {checked && (
        <svg viewBox="0 0 10 8" className="w-2.5 h-2" fill="none"
          stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="1,4 3.5,6.5 9,1" />
        </svg>
      )}
    </div>
    {label && (
      <span className="text-sm text-foreground font-normal leading-snug">{label}</span>
    )}
  </label>
);

// ✅ Radio button com círculo externo + bolinha interna preenchida
const CustomRadio = ({ value, selected, onChange, label, id }) => (
  <label
    htmlFor={id}
    className="flex items-center gap-2.5 cursor-pointer select-none group"
    onClick={() => onChange(value)}
  >
    <div
      id={id}
      className={`
        w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0
        transition-all duration-150
        ${selected
          ? 'border-primary bg-white'
          : 'border-input bg-white group-hover:border-primary/60'
        }
      `}
    >
      {selected && <div className="w-2 h-2 rounded-full bg-primary" />}
    </div>
    <span className="text-sm font-normal text-foreground">{label}</span>
  </label>
);

// Mensagem de erro inline
const FieldError = ({ message }) =>
  message ? (
    <p className="flex items-center gap-1 text-xs text-destructive mt-1">
      <AlertCircle className="w-3 h-3 flex-shrink-0" />
      {message}
    </p>
  ) : null;

const TYPE_OPTIONS = [
  { value: 'complete', label: 'Item Completo' },
  { value: 'sample', label: 'Amostra' },
  { value: 'sac', label: 'SAC' },
];

export const ItemForm = ({ item, itemNumber, updateItem, deleteItem }) => {
  const [isOpen, setIsOpen] = React.useState(true);
  const [errors, setErrors] = React.useState({});

  const updateItemField = (field, value) => {
    updateItem(item.id, { ...item, [field]: value });
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: null }));
  };

  const addWall = () => {
    if (errors.walls) setErrors(prev => ({ ...prev, walls: null }));
    const newWall = {
      id: Date.now(),
      width: '',
      height: '',
      doors: [],
      windows: [],
      wallpaperOnDoorWindow: false,
      connectionType: item.walls.length > 0 ? 'ceiling' : null,
      customConnectionTop: '',
      customConnectionBottom: '',
    };
    updateItem(item.id, { ...item, walls: [...item.walls, newWall] });
  };

  const updateWall = (wallId, updatedWall) => {
    updateItem(item.id, {
      ...item,
      walls: item.walls.map(w => w.id === wallId ? updatedWall : w),
    });
  };

  const deleteWall = (wallId) => {
    updateItem(item.id, {
      ...item,
      walls: item.walls.filter(w => w.id !== wallId),
    });
  };

  const displayTitle = item.customTitle
    ? `Item ${itemNumber} — ${item.customTitle}`
    : `Item ${itemNumber}`;

  const isComplete = item.type === 'complete';
  const isSample = item.type === 'sample';
  const isSac = item.type === 'sac';
  const sacNeedsWalls = isSac && (
    (item.sacOption === 'reenvio' && item.reenvioType === 'different-measurements') ||
    item.sacOption === 'encaixe'
  );

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className={`border transition-colors ${isOpen ? 'border-primary/30 shadow-sm' : 'border-border'}`}>

        {/* Header — flex com self-center garante alinhamento minimizado e expandido */}
        <CardHeader className="pb-3 pt-3 px-4">
          <div className="flex items-center justify-between min-h-[28px]">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold flex-shrink-0">
                {itemNumber}
              </span>
              <span className="text-sm font-semibold text-foreground truncate">
                {displayTitle}
              </span>
              {item.type && (
                <span className="hidden sm:inline text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-primary/10 text-primary flex-shrink-0">
                  {TYPE_OPTIONS.find(t => t.value === item.type)?.label}
                </span>
              )}
            </div>
            {/* ✅ self-center garante alinhamento quando card está minimizado */}
            <div className="flex items-center gap-1 ml-2 flex-shrink-0 self-center">
              <Button
                variant="ghost" size="sm"
                onClick={() => deleteItem(item.id)}
                className="h-7 w-7 p-0 bg-primary text-white hover:bg-destructive hover:text-white transition-colors rounded"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm"
                  className="h-7 w-7 p-0 bg-primary text-white hover:bg-orange-500 hover:text-white transition-colors rounded">
                  {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </Button>
              </CollapsibleTrigger>
            </div>
          </div>
        </CardHeader>

        <CollapsibleContent>
          <CardContent className="px-4 pb-4 pt-4 space-y-5">

            {/* ── Tipo de Item — pills ── */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Tipo <span className="text-destructive normal-case font-normal tracking-normal">*</span>
              </Label>
              <div className="flex gap-2 flex-wrap">
                {TYPE_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateItemField('type', opt.value)}
                    className={`
                      px-3 py-1.5 rounded-full text-sm font-medium border transition-all duration-150
                      ${item.type === opt.value
                        ? 'bg-primary text-white border-primary shadow-sm'
                        : 'bg-background text-muted-foreground border-input hover:bg-primary hover:text-white hover:border-primary'
                      }
                    `}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <FieldError message={errors.type} />
            </div>

            {/* ── Ambiente (título opcional) ── */}
            <div className="space-y-1.5">
              <Label htmlFor={`customTitle-${item.id}`} className="text-xs text-muted-foreground">
                Ambiente (opcional)
              </Label>
              <Input
                id={`customTitle-${item.id}`}
                placeholder="Ex: Quarto, Sala de Estar, Escritório…"
                value={item.customTitle || ''}
                onChange={(e) => updateItemField('customTitle', e.target.value)}
                className="h-9 text-sm"
              />
            </div>

            {/* ── Referência + Material em grid ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor={`ref-${item.id}`} className="text-xs font-medium">
                  Referência do Modelo
                  {!item.isCustomModel && <span className="text-destructive ml-0.5">*</span>}
                </Label>
                <Input
                  id={`ref-${item.id}`}
                  placeholder="Ex: MOD-001"
                  value={item.modelReference || ''}
                  disabled={item.isCustomModel}
                  onChange={(e) => updateItemField('modelReference', e.target.value)}
                  className={`h-9 text-sm ${item.isCustomModel ? 'opacity-40' : ''} ${errors.modelReference ? 'border-destructive' : ''}`}
                />
                <FieldError message={errors.modelReference} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`material-${item.id}`} className="text-xs font-medium">
                  Material <span className="text-destructive">*</span>
                </Label>
                <select
                  id={`material-${item.id}`}
                  value={item.material || ''}
                  onChange={(e) => updateItemField('material', e.target.value)}
                  className={`
                    w-full h-9 px-3 rounded-md border bg-background text-sm
                    focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1
                    transition-colors cursor-pointer
                    ${errors.material ? 'border-destructive' : 'border-input hover:border-primary/50'}
                    ${!item.material ? 'text-muted-foreground' : 'text-foreground'}
                  `}
                >
                  {MATERIAL_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value} disabled={opt.value === ''}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <FieldError message={errors.material} />
              </div>
            </div>

            {/* ── Modelo personalizado ── */}
            <CustomCheckbox
              id={`custom-model-${item.id}`}
              checked={item.isCustomModel || false}
              onChange={(checked) => {
                updateItem(item.id, {
                  ...item,
                  isCustomModel: checked,
                  modelReference: checked ? '' : item.modelReference,
                });
                setErrors(prev => ({ ...prev, modelReference: null, customModelNotes: null }));
              }}
              label="Modelo personalizado (sem referência cadastrada)"
            />

            {item.isCustomModel && (
              <div className="ml-6 pl-3 border-l-2 border-primary/20 space-y-1.5">
                <Label className="text-xs font-medium">
                  Observações do modelo personalizado <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  placeholder="Descreva o modelo: cores, estampa, referência do cliente…"
                  value={item.customModelNotes || ''}
                  onChange={(e) => updateItemField('customModelNotes', e.target.value)}
                  rows={2}
                  className={`text-sm resize-none ${errors.customModelNotes ? 'border-destructive' : ''}`}
                />
                <FieldError message={errors.customModelNotes} />
              </div>
            )}

            {/* ── Tamanho da Amostra ── */}
            {isSample && (
              <div className="space-y-2 p-3 bg-muted/40 rounded-lg border border-border">
                <Label className="text-xs font-medium">Tamanho da Amostra</Label>
                <div className="flex gap-5">
                  <CustomRadio id={`small-${item.id}`} value="Pequena"
                    selected={(item.sampleSize || 'Grande') === 'Pequena'}
                    onChange={(v) => updateItemField('sampleSize', v)} label="Pequena" />
                  <CustomRadio id={`large-${item.id}`} value="Grande"
                    selected={(item.sampleSize || 'Grande') === 'Grande'}
                    onChange={(v) => updateItemField('sampleSize', v)} label="Grande" />
                </div>
              </div>
            )}

            {/* ── SAC ── */}
            {isSac && (
              <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900 space-y-3">
                <Label className="text-xs font-semibold text-blue-700 dark:text-blue-300 uppercase tracking-wide">
                  Opção SAC
                </Label>
                <div className="flex gap-5">
                  <CustomRadio id={`reenvio-${item.id}`} value="reenvio"
                    selected={item.sacOption === 'reenvio'}
                    onChange={(v) => updateItemField('sacOption', v)} label="Reenvio" />
                  <CustomRadio id={`encaixe-${item.id}`} value="encaixe"
                    selected={item.sacOption === 'encaixe'}
                    onChange={(v) => updateItemField('sacOption', v)} label="Encaixe" />
                </div>

                {item.sacOption === 'reenvio' && (
                  <div className="space-y-2 pt-2 border-t border-blue-100 dark:border-blue-900">
                    <Label className="text-xs text-muted-foreground">Tipo de reenvio</Label>
                    <div className="space-y-2">
                      <CustomRadio id={`exactly-same-${item.id}`} value="exactly-same"
                        selected={item.reenvioType === 'exactly-same'}
                        onChange={(v) => updateItemField('reenvioType', v)}
                        label="Exatamente igual ao pedido anterior" />
                      <CustomRadio id={`different-print-${item.id}`} value="different-print"
                        selected={item.reenvioType === 'different-print'}
                        onChange={(v) => updateItemField('reenvioType', v)}
                        label="Mesmas medidas, estampa diferente" />
                      {/* ✅ Campo obrigatório dentro do container, sem sair dos limites */}
                      {item.reenvioType === 'different-print' && (
                        <div className="space-y-1">
                          <Textarea
                            placeholder="Descreva as alterações de estampa… *"
                            value={item.reenvioChanges || ''}
                            onChange={(e) => {
                              updateItemField('reenvioChanges', e.target.value);
                              if (errors.reenvioChanges) setErrors(prev => ({ ...prev, reenvioChanges: null }));
                            }}
                            rows={2}
                            className={`text-sm resize-none w-full ${errors.reenvioChanges ? 'border-destructive' : 'border-blue-200 dark:border-blue-800'}`}
                          />
                          <FieldError message={errors.reenvioChanges} />
                        </div>
                      )}
                      <CustomRadio id={`different-measurements-${item.id}`} value="different-measurements"
                        selected={item.reenvioType === 'different-measurements'}
                        onChange={(v) => updateItemField('reenvioType', v)}
                        label="Mesma estampa, medidas diferentes" />
                    </div>
                  </div>
                )}

                {item.sacOption === 'encaixe' && (
                  <div className="space-y-3 pt-2 border-t border-blue-100 dark:border-blue-900">
                    <Label className="text-xs text-muted-foreground">Posição do encaixe (selecione uma ou mais)</Label>
                    {/* ✅ Dois grupos independentes com toggle: clique duplo desabilita */}
                    <div className="space-y-2">
                      <div className="space-y-1">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-medium">Horizontal</p>
                        <div className="flex gap-4">
                          {/* Toggle: segundo clique desmarca */}
                          <CustomRadio id={`left-${item.id}`} value="left"
                            selected={item.encaixeH === 'left'}
                            onChange={(v) => updateItemField('encaixeH', item.encaixeH === v ? null : v)}
                            label="← Esquerda" />
                          <CustomRadio id={`right-${item.id}`} value="right"
                            selected={item.encaixeH === 'right'}
                            onChange={(v) => updateItemField('encaixeH', item.encaixeH === v ? null : v)}
                            label="→ Direita" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-medium">Vertical</p>
                        <div className="flex gap-4">
                          <CustomRadio id={`above-${item.id}`} value="above"
                            selected={item.encaixeV === 'above'}
                            onChange={(v) => updateItemField('encaixeV', item.encaixeV === v ? null : v)}
                            label="↑ Acima" />
                          <CustomRadio id={`below-${item.id}`} value="below"
                            selected={item.encaixeV === 'below'}
                            onChange={(v) => updateItemField('encaixeV', item.encaixeV === v ? null : v)}
                            label="↓ Abaixo" />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <CustomCheckbox id={`other-encaixe-${item.id}`}
                          checked={!!item.encaixeOther}
                          onChange={(v) => updateItemField('encaixeOther', v)}
                          label="Outra especificação" />
                        {item.encaixeOther && (
                          <Input className="h-8 text-sm" placeholder="Especifique"
                            value={item.encaixePlacementOther || ''}
                            onChange={(e) => updateItemField('encaixePlacementOther', e.target.value)} />
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── Observações ── */}
            <div className="space-y-2">
              <CustomCheckbox
                id={`observations-${item.id}`}
                checked={item.hasObservations || false}
                onChange={(checked) => updateItemField('hasObservations', checked)}
                label="Adicionar observações ao item"
              />
              {item.hasObservations && (
                <Textarea
                  placeholder="Observações adicionais…"
                  value={item.observations || ''}
                  onChange={(e) => updateItemField('observations', e.target.value)}
                  rows={2}
                  className="text-sm resize-none"
                />
              )}
            </div>

            {/* ── Paredes ── */}
            {(isComplete || sacNeedsWalls) && (
              <div className="space-y-3 pt-3 border-t border-border">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Paredes
                    {isComplete && <span className="text-destructive normal-case tracking-normal font-normal ml-0.5">*</span>}
                  </Label>
                </div>

                <FieldError message={errors.walls} />

                {item.walls.length === 0 ? (
                  <div className={`
                    border-2 border-dashed rounded-lg p-5 text-center transition-colors
                    ${errors.walls ? 'border-destructive/50 bg-destructive/5' : 'border-border hover:border-primary/30'}
                  `}>
                    <p className="text-sm text-muted-foreground mb-3">Nenhuma parede adicionada</p>
                    <Button onClick={addWall} size="sm" className="gap-2">
                      <Plus className="w-3.5 h-3.5" /> Adicionar Parede
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {item.walls.map((wall, index) => (
                      <WallForm
                        key={wall.id}
                        wall={wall}
                        wallNumber={index + 1}
                        isFirstWall={index === 0}
                        previousWallHeight={index > 0 ? item.walls[index - 1].height : null}
                        updateWall={updateWall}
                        deleteWall={deleteWall}
                      />
                    ))}
                    {/* ✅ Botão de adicionar parede ABAIXO das paredes, largura total */}
                    <Button onClick={addWall} size="sm" variant="outline" className="w-full gap-2 h-9">
                      <Plus className="w-3.5 h-3.5" /> Adicionar Parede
                    </Button>
                  </div>
                )}
              </div>
            )}

          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
};

export default ItemForm;
