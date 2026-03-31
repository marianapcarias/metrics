import React from 'react';
import { Trash2, ChevronDown, ChevronUp, Plus, X } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';

export const WallForm = ({ wall, wallNumber, isFirstWall, previousWallHeight, updateWall, deleteWall }) => {
  const [isOpen, setIsOpen] = React.useState(true);

  const updateWallField = (field, value) => {
    updateWall(wall.id, { ...wall, [field]: value });
  };

  const addDoor = () => {
    const newDoor = {
      id: Date.now(),
      width: '',
      height: '',
      rightDistance: ''
    };
    updateWall(wall.id, {
      ...wall,
      doors: [...(wall.doors || []), newDoor]
    });
  };

  const updateDoor = (doorId, field, value) => {
    updateWall(wall.id, {
      ...wall,
      doors: wall.doors.map(door =>
        door.id === doorId ? { ...door, [field]: value } : door
      )
    });
  };

  const deleteDoor = (doorId) => {
    updateWall(wall.id, {
      ...wall,
      doors: wall.doors.filter(door => door.id !== doorId)
    });
  };

  const addWindow = () => {
    const newWindow = {
      id: Date.now(),
      width: '',
      height: '',
      floorHeight: '',
      rightDistance: ''
    };
    updateWall(wall.id, {
      ...wall,
      windows: [...(wall.windows || []), newWindow]
    });
  };

  const updateWindow = (windowId, field, value) => {
    updateWall(wall.id, {
      ...wall,
      windows: wall.windows.map(window =>
        window.id === windowId ? { ...window, [field]: value } : window
      )
    });
  };

  const deleteWindow = (windowId) => {
    updateWall(wall.id, {
      ...wall,
      windows: wall.windows.filter(window => window.id !== windowId)
    });
  };

  const hasDoorsOrWindows = (wall.doors && wall.doors.length > 0) || (wall.windows && wall.windows.length > 0);
  
  // Check if connection options should be shown
  const currentHeight = parseFloat(wall.height) || 0;
  const prevHeight = parseFloat(previousWallHeight) || 0;
  const showConnectionOptions = !isFirstWall && currentHeight > 0 && prevHeight > 0 && currentHeight !== prevHeight;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="bg-secondary/50 border-secondary">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">
              Parede {wallNumber}
            </CardTitle>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => deleteWall(wall.id)}
                className="bg-primary text-white hover:bg-primary/90 hover:text-destructive"

              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                  {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </Button>
              </CollapsibleTrigger>
            </div>
          </div>
        </CardHeader>
        
        <CollapsibleContent>
          <CardContent className="space-y-3 pt-2">
            {/* Wall Dimensions */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">
                  Largura (cm) <span className="text-destructive">*</span>
                </Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={wall.width}
                  onChange={(e) => updateWallField('width', e.target.value)}
                  className="h-9"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">
                  Altura (cm) <span className="text-destructive">*</span>
                </Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={wall.height}
                  onChange={(e) => updateWallField('height', e.target.value)}
                  className="h-9"
                  required
                />
              </div>
            </div>

            {/* Wall Connection Type (only for Wall 2+ with different height) */}
            {showConnectionOptions && (
              <div className="space-y-2 p-3 bg-primary/5 rounded border border-primary/20">
                <Label className="text-xs font-semibold">Tipo de Conexão com a Parede Anterior</Label>
                <RadioGroup
                  value={wall.connectionType || 'ceiling'}
                  onValueChange={(value) => updateWallField('connectionType', value)}
                  className="space-y-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="ceiling" id={`ceiling-${wall.id}`} />
                    <Label htmlFor={`ceiling-${wall.id}`} className="text-xs font-normal cursor-pointer">
                      Conectar pelo teto (parte superior contínua)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="floor" id={`floor-${wall.id}`} />
                    <Label htmlFor={`floor-${wall.id}`} className="text-xs font-normal cursor-pointer">
                      Conectar pelo piso (parte inferior contínua)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="custom" id={`custom-${wall.id}`} />
                    <Label htmlFor={`custom-${wall.id}`} className="text-xs font-normal cursor-pointer">
                      Conexão personalizada
                    </Label>
                  </div>
                </RadioGroup>
                
                {wall.connectionType === 'custom' && (
                  <div className="grid grid-cols-2 gap-3 mt-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Altura do encontro superior (cm)</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={wall.customConnectionTop}
                        onChange={(e) => updateWallField('customConnectionTop', e.target.value)}
                        className="h-8"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Altura do encontro inferior (cm)</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={wall.customConnectionBottom}
                        onChange={(e) => updateWallField('customConnectionBottom', e.target.value)}
                        className="h-8"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Doors Section */}
            <div className="space-y-2 pt-2 border-t border-border">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-accent">Portas</Label>
                <Button
                  onClick={addDoor}
                  size="sm"
                  variant="outline"
                  className="h-7 gap-1.5 text-xs"
                  disabled={!wall.width || !wall.height}
                >
                  <Plus className="w-3 h-3" />
                  Adicionar Porta
                </Button>
              </div>
              
              {(!wall.doors || wall.doors.length === 0) ? (
                <p className="text-xs text-muted-foreground italic">Nenhuma porta adicionada</p>
              ) : (
                <div className="space-y-2">
                  {wall.doors.map((door, doorIndex) => (
                    <div key={door.id} className="space-y-2 p-3 bg-background rounded border border-border">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs font-medium">Porta {doorIndex + 1}</Label>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteDoor(door.id)}
                          className="h-6 w-6 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <Label className="text-xs">Largura (cm)</Label>
                          <Input
                            type="number"
                            placeholder="0"
                            value={door.width}
                            onChange={(e) => updateDoor(door.id, 'width', e.target.value)}
                            className="h-8"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Altura (cm)</Label>
                          <Input
                            type="number"
                            placeholder="0"
                            value={door.height}
                            onChange={(e) => updateDoor(door.id, 'height', e.target.value)}
                            className="h-8"
                          />
                        </div>
                        <div className="col-span-2 space-y-1">
                          <Label className="text-xs">Distância da borda direita (cm)</Label>
                          <Input
                            type="number"
                            placeholder="0"
                            value={door.rightDistance}
                            onChange={(e) => updateDoor(door.id, 'rightDistance', e.target.value)}
                            className="h-8"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Windows Section */}
            <div className="space-y-2 pt-2 border-t border-border">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-primary">Janelas</Label>
                <Button
                  onClick={addWindow}
                  size="sm"
                  variant="outline"
                  className="h-7 gap-1.5 text-xs"
                  disabled={!wall.width || !wall.height}
                >
                  <Plus className="w-3 h-3" />
                  Adicionar Janela
                </Button>
              </div>
              
              {(!wall.windows || wall.windows.length === 0) ? (
                <p className="text-xs text-muted-foreground italic">Nenhuma janela adicionada</p>
              ) : (
                <div className="space-y-2">
                  {wall.windows.map((window, windowIndex) => (
                    <div key={window.id} className="space-y-2 p-3 bg-background rounded border border-border">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs font-medium">Janela {windowIndex + 1}</Label>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteWindow(window.id)}
                          className="h-6 w-6 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <Label className="text-xs">Largura (cm)</Label>
                          <Input
                            type="number"
                            placeholder="0"
                            value={window.width}
                            onChange={(e) => updateWindow(window.id, 'width', e.target.value)}
                            className="h-8"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Altura (cm)</Label>
                          <Input
                            type="number"
                            placeholder="0"
                            value={window.height}
                            onChange={(e) => updateWindow(window.id, 'height', e.target.value)}
                            className="h-8"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Altura do piso (cm)</Label>
                          <Input
                            type="number"
                            placeholder="0"
                            value={window.floorHeight}
                            onChange={(e) => updateWindow(window.id, 'floorHeight', e.target.value)}
                            className="h-8"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Distância da borda direita (cm)</Label>
                          <Input
                            type="number"
                            placeholder="0"
                            value={window.rightDistance}
                            onChange={(e) => updateWindow(window.id, 'rightDistance', e.target.value)}
                            className="h-8"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Wallpaper on Door/Window */}
            {hasDoorsOrWindows && (
              <div className="flex items-center space-x-2 pt-1">
                <Checkbox
                  id={`wallpaper-${wall.id}`}
                  checked={wall.wallpaperOnDoorWindow}
                  onCheckedChange={(checked) => updateWallField('wallpaperOnDoorWindow', checked)}
                />
                <Label htmlFor={`wallpaper-${wall.id}`} className="text-sm font-normal cursor-pointer">
                  Será colocado papel de parede na janela e na porta?
                </Label>
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
};

export default WallForm;