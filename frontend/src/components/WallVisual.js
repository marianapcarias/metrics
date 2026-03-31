import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import { Card, CardContent } from './ui/card';

export const WallVisual = ({ wall, previousWall }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: wall.uniqueId });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const width = parseFloat(wall.width) || 0;
  const height = parseFloat(wall.height) || 0;

  // Calculate proportional dimensions for display
  const maxDisplayWidth = 280;
  const maxDisplayHeight = 200;
  
  let displayWidth = width;
  let displayHeight = height;
  
  if (width > 0 && height > 0) {
    const scale = Math.min(maxDisplayWidth / width, maxDisplayHeight / height, 1);
    displayWidth = width * scale;
    displayHeight = height * scale;
  }

  const scale = width > 0 ? displayWidth / width : 0;

  // Calculate wall offset based on connection type with previous wall
  let wallOffsetY = 0;
  let showConnectionIndicator = false;
  
  if (previousWall && wall.connectionType) {
    const prevHeight = parseFloat(previousWall.height) || 0;
    const currentHeight = parseFloat(wall.height) || 0;
    
    // Only show connection if heights are different
    if (prevHeight > 0 && currentHeight > 0 && prevHeight !== currentHeight) {
      showConnectionIndicator = true;
      
      // Use the same scale for both walls for proper comparison
      const heightDiff = prevHeight - currentHeight;
      const displayHeightDiff = heightDiff * scale;

      if (wall.connectionType === 'ceiling') {
        // Align at top (ceiling), show difference at bottom
        wallOffsetY = 0;
      } else if (wall.connectionType === 'floor') {
        // Align at bottom (floor), show difference at top
        wallOffsetY = 0;
      } else if (wall.connectionType === 'custom') {
        // Custom connection with specific heights
        const topConnection = parseFloat(wall.customConnectionTop) || 0;
        wallOffsetY = topConnection * scale;
      }
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={isDragging ? 'opacity-50' : ''}
    >
      <Card className="border-2 border-primary/30 hover:border-primary/50 transition-colors">
        <CardContent className="p-4">
          {/* Header with drag handle */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div
                {...attributes}
                {...listeners}
                className="cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded transition-colors"
              >
                <GripVertical className="w-4 h-4 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  {wall.displayName}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {width} × {height} cm
                </p>
              </div>
            </div>
          </div>

          {/* Wall Visual */}
          <div className="bg-background rounded border border-border p-4 flex items-center justify-center" style={{ minHeight: '220px' }}>
            {width > 0 && height > 0 ? (
              <div className="relative flex items-center justify-center">
                {/* Wall Rectangle */}
                <div
                  style={{
                    width: `${displayWidth}px`,
                    height: `${displayHeight}px`,
                    marginTop: `${wallOffsetY}px`
                  }}
                  className="relative bg-[hsl(var(--wall-bg))] border-2 border-[hsl(var(--wall-border))] rounded"
                >
                  {/* Doors */}
                  {wall.doors && wall.doors.map((door, doorIndex) => {
                    const doorWidth = parseFloat(door.width) || 0;
                    const doorHeight = parseFloat(door.height) || 0;
                    const doorRightDistance = parseFloat(door.rightDistance) || 0;
                    
                    // Calculate from right edge: left = wallWidth - rightDistance - doorWidth
                    const doorLeftPosition = width - doorRightDistance - doorWidth;

                    return doorWidth > 0 && doorHeight > 0 && doorLeftPosition >= 0 ? (
                      <div
                        key={door.id}
                        style={{
                          width: `${doorWidth * scale}px`,
                          height: `${doorHeight * scale}px`,
                          left: `${doorLeftPosition * scale}px`,
                          bottom: 0,
                        }}
                        className="absolute bg-[hsl(var(--door-bg))] border-2 border-[hsl(var(--door-border))] rounded flex items-center justify-center"
                        title={`Porta ${doorIndex + 1}`}
                      >
                        <span className="text-[10px] font-medium text-[hsl(var(--door-border))]">Porta {doorIndex + 1}</span>
                      </div>
                    ) : null;
                  })}

                  {/* Windows */}
                  {wall.windows && wall.windows.map((window, windowIndex) => {
                    const windowWidth = parseFloat(window.width) || 0;
                    const windowHeight = parseFloat(window.height) || 0;
                    const windowFloorHeight = parseFloat(window.floorHeight) || 0;
                    const windowRightDistance = parseFloat(window.rightDistance) || 0;
                    
                    // Calculate from right edge: left = wallWidth - rightDistance - windowWidth
                    const windowLeftPosition = width - windowRightDistance - windowWidth;

                    return windowWidth > 0 && windowHeight > 0 && windowLeftPosition >= 0 ? (
                      <div
                        key={window.id}
                        style={{
                          width: `${windowWidth * scale}px`,
                          height: `${windowHeight * scale}px`,
                          left: `${windowLeftPosition * scale}px`,
                          bottom: `${windowFloorHeight * scale}px`,
                        }}
                        className="absolute bg-[hsl(var(--window-bg))] border-2 border-[hsl(var(--window-border))] rounded flex items-center justify-center"
                        title={`Janela ${windowIndex + 1}`}
                      >
                        <span className="text-[10px] font-medium text-[hsl(var(--window-border))]">Janela {windowIndex + 1}</span>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-xs text-muted-foreground">Defina largura e altura</p>
              </div>
            )}
          </div>

          {/* Additional Info */}
          <div className="mt-3 space-y-1">
            {showConnectionIndicator && wall.connectionType && wall.wallNumber > 1 && (
              <div className="text-xs text-muted-foreground bg-muted px-2 py-1.5 rounded">
                Conexão: {wall.connectionType === 'ceiling' ? 'Pelo teto' : wall.connectionType === 'floor' ? 'Pelo piso' : 'Personalizada'}
              </div>
            )}
            {wall.wallpaperOnDoorWindow && ((wall.doors && wall.doors.length > 0) || (wall.windows && wall.windows.length > 0)) && (
              <div className="text-xs text-muted-foreground bg-muted px-2 py-1.5 rounded">
                ✓ Papel de parede em porta/janela
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default WallVisual;