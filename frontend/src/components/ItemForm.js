import React from 'react';
import { Trash2, Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Checkbox } from './ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import WallForm from './WallForm';

export const ItemForm = ({ item, itemNumber, updateItem, deleteItem }) => {
  const [isOpen, setIsOpen] = React.useState(true);

  const updateItemField = (field, value) => {
    updateItem(item.id, { ...item, [field]: value });
  };

  const addWall = () => {
    const newWall = {
      id: Date.now(),
      width: '',
      height: '',
      doors: [],
      windows: [],
      wallpaperOnDoorWindow: false,
      // Connection type only for walls after the first one
      connectionType: item.walls.length > 0 ? 'ceiling' : null,
      customConnectionTop: '',
      customConnectionBottom: ''
    };
    updateItem(item.id, {
      ...item,
      walls: [...item.walls, newWall]
    });
  };

  const updateWall = (wallId, updatedWall) => {
    updateItem(item.id, {
      ...item,
      walls: item.walls.map(wall => 
        wall.id === wallId ? updatedWall : wall
      )
    });
  };

  const deleteWall = (wallId) => {
    updateItem(item.id, {
      ...item,
      walls: item.walls.filter(wall => wall.id !== wallId)
    });
  };

  // Generate display title with custom title if available
  const displayTitle = item.customTitle 
    ? `Item ${itemNumber} - ${item.customTitle}` 
    : `Item ${itemNumber}`;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-2 border-primary/20">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold">
                {itemNumber}
              </span>
              {displayTitle}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => deleteItem(item.id)}
                className="text-white hover:text-destructive hover:bg-destructive/10 h-8 w-8 p-0"

              >
                <Trash2 className="w-4 h-4" />
              </Button>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </Button>
              </CollapsibleTrigger>
            </div>
          </div>
        </CardHeader>
        
        <CollapsibleContent>
          <CardContent className="space-y-4 pt-0">
            {/* Custom Title Field */}
            <div className="space-y-2">
              <Label htmlFor={`customTitle-${item.id}`}>Título Personalizado (Opcional)</Label>
              <Input
                id={`customTitle-${item.id}`}
                placeholder="Ex: Quarto Menina, Sala de Estar, Escritório"
                value={item.customTitle || ''}
                onChange={(e) => updateItemField('customTitle', e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Este título aparecerá junto com "Item {itemNumber}" no visualizador e no PDF
              </p>
            </div>

            {/* Item Type */}
            <div className="space-y-2">
              <Label>Tipo de Item</Label>
              <RadioGroup 
                value={item.type} 
                onValueChange={(value) => updateItemField('type', value)}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="complete" id={`complete-${item.id}`} />
                  <Label htmlFor={`complete-${item.id}`} className="font-normal cursor-pointer">
                    Item Completo (com paredes)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="sample" id={`sample-${item.id}`} />
                  <Label htmlFor={`sample-${item.id}`} className="font-normal cursor-pointer">
                    Amostra
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="sac" id={`sac-${item.id}`} />
                  <Label htmlFor={`sac-${item.id}`} className="font-normal cursor-pointer">
                    SAC
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Common Fields */}
            <div className="space-y-3">
              <div className="space-y-2">
                <Label>Referência do Modelo</Label>
                <Input
                  placeholder="Ex: MOD-001"
                  value={item.modelReference}
                  onChange={(e) => updateItemField('modelReference', e.target.value)}
                />
              </div>
              
              {/* Custom Model Checkbox */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id={`custom-model-${item.id}`}
                  checked={item.isCustomModel || false}
                  onCheckedChange={(checked) => updateItemField('isCustomModel', checked)}
                />
                <Label htmlFor={`custom-model-${item.id}`} className="text-sm font-normal cursor-pointer">
                  Esse modelo é personalizado?
                </Label>
              </div>
              
              {item.isCustomModel && (
                <div className="space-y-2">
                  <Label>Observações do modelo personalizado</Label>
                  <Textarea
                    placeholder="Descreva as personalizações do modelo"
                    value={item.customModelNotes || ''}
                    onChange={(e) => updateItemField('customModelNotes', e.target.value)}
                    rows={3}
                  />
                </div>
              )}
              
              <div className="space-y-2">
                <Label>Material</Label>
                <Input
                  placeholder="Ex: Vinílico"
                  value={item.material}
                  onChange={(e) => updateItemField('material', e.target.value)}
                />
              </div>
            </div>

            {/* Sample Size */}
            {item.type === 'sample' && (
              <div className="space-y-2">
                <Label>Tamanho da Amostra</Label>
                <RadioGroup 
                  value={item.sampleSize || 'grande'} 
                  onValueChange={(value) => updateItemField('sampleSize', value)}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="grande" id={`grande-${item.id}`} />
                    <Label htmlFor={`grande-${item.id}`} className="font-normal cursor-pointer">
                      Grande
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="pequeno" id={`pequeno-${item.id}`} />
                    <Label htmlFor={`pequeno-${item.id}`} className="font-normal cursor-pointer">
                      Pequeno
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            )}

            {/* SAC Options */}
            {item.type === 'sac' && (
              <div className="space-y-4 p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <div className="space-y-2">
                  <Label>Opção SAC</Label>
                  <RadioGroup 
                    value={item.sacOption || 'reenvio'} 
                    onValueChange={(value) => updateItemField('sacOption', value)}
                    className="flex gap-4"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="reenvio" id={`reenvio-${item.id}`} />
                      <Label htmlFor={`reenvio-${item.id}`} className="font-normal cursor-pointer">
                        Reenvio
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="encaixe" id={`encaixe-${item.id}`} />
                      <Label htmlFor={`encaixe-${item.id}`} className="font-normal cursor-pointer">
                        Encaixe
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Reenvio Options */}
                {item.sacOption === 'reenvio' && (
                  <div className="space-y-3 p-3 bg-white dark:bg-gray-900/50 rounded border border-gray-200 dark:border-gray-700">
                    <Label>Tipo de Reenvio</Label>
                    <RadioGroup 
                      value={item.reenvioType || 'exactly-same'} 
                      onValueChange={(value) => updateItemField('reenvioType', value)}
                      className="space-y-2"
                    >
                      <div className="flex items-start space-x-2">
                        <RadioGroupItem value="exactly-same" id={`exactly-same-${item.id}`} className="mt-1" />
                        <Label htmlFor={`exactly-same-${item.id}`} className="font-normal cursor-pointer text-sm">
                          Reenvio exatamente igual ao pedido anterior
                        </Label>
                      </div>
                      <div className="flex items-start space-x-2">
                        <RadioGroupItem value="different-print" id={`different-print-${item.id}`} className="mt-1" />
                        <Label htmlFor={`different-print-${item.id}`} className="font-normal cursor-pointer text-sm">
                          Mesmas medidas do pedido anterior, com estampa/design diferente
                        </Label>
                      </div>
                      {item.reenvioType === 'different-print' && (
                        <div className="ml-6 mt-2">
                          <Input
                            placeholder="Descreva as alterações"
                            value={item.reenvioChanges || ''}
                            onChange={(e) => updateItemField('reenvioChanges', e.target.value)}
                          />
                        </div>
                      )}
                      <div className="flex items-start space-x-2">
                        <RadioGroupItem value="different-measurements" id={`different-measurements-${item.id}`} className="mt-1" />
                        <Label htmlFor={`different-measurements-${item.id}`} className="font-normal cursor-pointer text-sm">
                          Mesma estampa/design do pedido anterior, mas com medidas diferentes
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                )}

                {/* Encaixe Options */}
                {item.sacOption === 'encaixe' && (
                  <div className="space-y-3 p-3 bg-white dark:bg-gray-900/50 rounded border border-gray-200 dark:border-gray-700">
                    <Label>Onde será feito esse encaixe?</Label>
                    <RadioGroup 
                      value={item.encaixePlacement || 'left'} 
                      onValueChange={(value) => updateItemField('encaixePlacement', value)}
                      className="space-y-2"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="left" id={`left-${item.id}`} />
                        <Label htmlFor={`left-${item.id}`} className="font-normal cursor-pointer text-sm">
                          Lado esquerdo do pedido anterior
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="right" id={`right-${item.id}`} />
                        <Label htmlFor={`right-${item.id}`} className="font-normal cursor-pointer text-sm">
                          Lado direito do pedido anterior
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="above" id={`above-${item.id}`} />
                        <Label htmlFor={`above-${item.id}`} className="font-normal cursor-pointer text-sm">
                          Acima do pedido anterior
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="below" id={`below-${item.id}`} />
                        <Label htmlFor={`below-${item.id}`} className="font-normal cursor-pointer text-sm">
                          Abaixo do pedido anterior
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="other" id={`other-${item.id}`} />
                        <Label htmlFor={`other-${item.id}`} className="font-normal cursor-pointer text-sm">
                          Outro
                        </Label>
                      </div>
                    </RadioGroup>
                    {item.encaixePlacement === 'other' && (
                      <div className="mt-2">
                        <Input
                          placeholder="Especifique onde será feito o encaixe"
                          value={item.encaixePlacementOther || ''}
                          onChange={(e) => updateItemField('encaixePlacementOther', e.target.value)}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Walls Section for SAC - MOVED BEFORE OBSERVATIONS */}
            {item.type === 'sac' && ((item.sacOption === 'reenvio' && item.reenvioType === 'different-measurements') || item.sacOption === 'encaixe') && (
              <div className="space-y-3 pt-2 border-t border-border">
                <Label className="text-base">Paredes</Label>

                {item.walls.length === 0 ? (
                  <div className="border border-dashed border-border rounded p-4 text-center">
                    <p className="text-sm text-muted-foreground mb-3">Nenhuma parede adicionada</p>
                    <Button onClick={addWall} size="sm" variant="outline" className="gap-2">
                      <Plus className="w-3.5 h-3.5" />
                      Adicionar Parede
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
                    <Button onClick={addWall} size="sm" variant="outline" className="gap-2 w-full">
                      <Plus className="w-3.5 h-3.5" />
                      Adicionar Outra Parede
                    </Button>
                  </div>
                )}
              </div>
            )}
            
            {/* Observations Checkbox and Field */}
            <div className="space-y-3 pt-2 border-t border-border">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id={`observations-${item.id}`}
                  checked={item.hasObservations || false}
                  onCheckedChange={(checked) => updateItemField('hasObservations', checked)}
                />
                <Label htmlFor={`observations-${item.id}`} className="text-sm font-normal cursor-pointer">
                  Adicionar observações?
                </Label>
              </div>
              
              {item.hasObservations && (
                <div className="space-y-2">
                  <Label>Observações</Label>
                  <Textarea
                    placeholder="Adicione observações sobre este item"
                    value={item.observations || ''}
                    onChange={(e) => updateItemField('observations', e.target.value)}
                    rows={3}
                  />
                </div>
              )}
            </div>

            {/* Walls Section */}
            {item.type === 'complete' && (
              <div className="space-y-3 pt-2 border-t border-border">
                <Label className="text-base">Paredes</Label>

                {item.walls.length === 0 ? (
                  <div className="border border-dashed border-border rounded p-4 text-center">
                    <p className="text-sm text-muted-foreground mb-3">Nenhuma parede adicionada</p>
                    <Button onClick={addWall} size="sm" variant="outline" className="gap-2">
                      <Plus className="w-3.5 h-3.5" />
                      Adicionar Parede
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
                    <Button onClick={addWall} size="sm" variant="outline" className="gap-2 w-full">
                      <Plus className="w-3.5 h-3.5" />
                      Adicionar Outra Parede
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