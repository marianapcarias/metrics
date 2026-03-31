import React from 'react';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, rectSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import WallVisual from './WallVisual';
import { AlertCircle } from 'lucide-react';

export const Visualizer = ({ orderData }) => {
  const [wallPositions, setWallPositions] = React.useState([]);
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Extract all walls from all items with item grouping
  const wallsGroupedByItem = React.useMemo(() => {
    const grouped = [];
    orderData.items.forEach((item, itemIndex) => {
      // Include walls from complete items and SAC items with walls
      const shouldShowWalls = item.type === 'complete' || 
        (item.type === 'sac' && ((item.sacOption === 'reenvio' && item.reenvioType === 'different-measurements') || item.sacOption === 'encaixe'));
      
      if (shouldShowWalls && item.walls.length > 0) {
        // Generate display name with custom title if available
        const itemDisplayName = item.customTitle 
          ? `Item ${itemIndex + 1} - ${item.customTitle}` 
          : `Item ${itemIndex + 1}`;
        
        const itemWalls = item.walls.map((wall, wallIndex) => ({
          ...wall,
          uniqueId: `item-${item.id}-wall-${wall.id}`,
          displayName: `${itemDisplayName} - Parede ${wallIndex + 1}`,
          itemNumber: itemIndex + 1,
          wallNumber: wallIndex + 1,
          itemId: item.id,
          wallIndexInItem: wallIndex
        }));
        grouped.push({
          itemId: item.id,
          itemNumber: itemIndex + 1,
          itemType: item.type,
          sacOption: item.sacOption,
          reenvioType: item.reenvioType,
          walls: itemWalls
        });
      }
    });
    return grouped;
  }, [orderData.items]);

  // Flatten for display
  const allWalls = React.useMemo(() => {
    return wallsGroupedByItem.flatMap(group => group.walls);
  }, [wallsGroupedByItem]);

  // Initialize positions when walls change
  React.useEffect(() => {
    if (wallPositions.length === 0 && allWalls.length > 0) {
      setWallPositions(allWalls.map(w => w.uniqueId));
    } else if (wallPositions.length !== allWalls.length) {
      const newIds = allWalls.map(w => w.uniqueId);
      setWallPositions(newIds);
    }
  }, [allWalls, wallPositions.length]);

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setWallPositions((items) => {
        const oldIndex = items.indexOf(active.id);
        const newIndex = items.indexOf(over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const orderedWalls = wallPositions
    .map(id => allWalls.find(w => w.uniqueId === id))
    .filter(Boolean);

  const hasWalls = allWalls.length > 0;

  // Helper to get previous wall in the same item
  const getPreviousWallInItem = (wall) => {
    if (wall.wallIndexInItem === 0) return null;
    
    const itemGroup = wallsGroupedByItem.find(g => g.itemId === wall.itemId);
    if (!itemGroup) return null;
    
    return itemGroup.walls[wall.wallIndexInItem - 1];
  };

  return (
    <div className="h-full flex flex-col" id="visualizer-content">
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-4">
        <h2 className="text-lg font-semibold text-foreground mb-1">Visualização</h2>
        <p className="text-sm text-muted-foreground">
          {hasWalls ? `${allWalls.length} parede(s) • Arraste para reorganizar` : 'Adicione paredes para visualizar'}
        </p>
      </div>

      {/* Visualizer Area */}
      <div className="flex-1 overflow-auto custom-scrollbar p-6">
        {!hasWalls ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center space-y-3 max-w-md">
              <div className="w-16 h-16 mx-auto bg-muted-foreground/10 rounded-full flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-base font-medium text-foreground mb-1">Nenhuma parede para visualizar</h3>
                <p className="text-sm text-muted-foreground">
                  Adicione itens completos com paredes no formulário à esquerda para visualizá-los aqui.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={wallPositions} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {orderedWalls.map((wall) => {
                  // Get previous wall from the same item only
                  const previousWall = getPreviousWallInItem(wall);
                  return (
                    <WallVisual 
                      key={wall.uniqueId} 
                      wall={wall}
                      previousWall={previousWall}
                    />
                  );
                })}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
};

export default Visualizer;