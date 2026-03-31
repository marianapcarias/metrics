import React from 'react';
import { Plus } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import ItemForm from './ItemForm';

export const OrderForm = ({ orderData, setOrderData }) => {
  const updateOrderField = (field, value) => {
    setOrderData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addItem = () => {
    const newItem = {
      id: Date.now(),
      type: 'complete',
      customTitle: '',
      modelReference: '',
      material: '',
      walls: [],
      isCustomModel: false,
      customModelNotes: '',
      hasObservations: false,
      observations: '',
      // SAC fields
      sacOption: 'reenvio',
      reenvioType: 'exactly-same',
      reenvioChanges: '',
      encaixePlacement: 'left',
      encaixePlacementOther: ''
    };
    setOrderData(prev => ({
      ...prev,
      items: [...prev.items, newItem]
    }));
  };

  const updateItem = (itemId, updatedItem) => {
    setOrderData(prev => ({
      ...prev,
      items: prev.items.map(item => 
        item.id === itemId ? updatedItem : item
      )
    }));
  };

  const deleteItem = (itemId) => {
    setOrderData(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== itemId)
    }));
  };

  return (
    <div className="p-6 space-y-6">
      {/* General Order Information */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-1">Informações do Pedido</h2>
          <p className="text-sm text-muted-foreground">Dados gerais do cliente e pedido</p>
        </div>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customerName">Nome do Cliente</Label>
            <Input
              id="customerName"
              placeholder="Digite o nome do cliente"
              value={orderData.customerName}
              onChange={(e) => updateOrderField('customerName', e.target.value)}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="orderNumber">Número do Pedido</Label>
            <Input
              id="orderNumber"
              placeholder="Digite o número do pedido"
              value={orderData.orderNumber}
              onChange={(e) => updateOrderField('orderNumber', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-6">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-foreground mb-1">Itens do Pedido</h2>
          <p className="text-sm text-muted-foreground">
            {orderData.items.length} {orderData.items.length === 1 ? 'item' : 'itens'} adicionado(s)
          </p>
        </div>

        {/* Items List */}
        <div className="space-y-4">
          {orderData.items.length === 0 ? (
            <div className="border-2 border-dashed border-border rounded-md p-8 text-center">
              <p className="text-muted-foreground text-sm mb-3">Nenhum item adicionado ainda</p>
              <Button onClick={addItem} size="sm" className="gap-2">
                <Plus className="w-4 h-4" />
                Adicionar Item
              </Button>
            </div>
          ) : (
            <>
              {orderData.items.map((item, index) => (
                <ItemForm
                  key={item.id}
                  item={item}
                  itemNumber={index + 1}
                  updateItem={updateItem}
                  deleteItem={deleteItem}
                />
              ))}
              <Button onClick={addItem} size="sm" variant="outline" className="gap-2 w-full">
                <Plus className="w-4 h-4" />
                Adicionar Outro Item
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderForm;