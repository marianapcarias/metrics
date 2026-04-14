import React from 'react';
import { Plus } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import ItemForm from './ItemForm';

export const OrderForm = ({ orderData, setOrderData }) => {
  // ✅ BUG 1 FIX: Estado de erros de validação
  const [errors, setErrors] = React.useState({});

  const updateOrderField = (field, value) => {
    setOrderData(prev => ({ ...prev, [field]: value }));
    // Limpa o erro do campo ao digitar
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const addItem = () => {
    // ✅ Valida campos obrigatórios antes de permitir adicionar item
    const newErrors = {};
    if (!orderData.customerName.trim()) {
      newErrors.customerName = 'Nome do cliente é obrigatório';
    }
    if (!orderData.orderNumber.trim()) {
      newErrors.orderNumber = 'Número do pedido é obrigatório';
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Rola para o topo do formulário para mostrar os erros
      document.getElementById('customerName')?.focus();
      return;
    }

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
      sacOption: 'reenvio',
      reenvioType: 'exactly-same',
      reenvioChanges: '',
      encaixePlacement: 'left',
      encaixePlacementOther: ''
    };
    setOrderData(prev => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const updateItem = (itemId, updatedItem) => {
    setOrderData(prev => ({
      ...prev,
      items: prev.items.map(item => item.id === itemId ? updatedItem : item)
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
      {/* Informações do Pedido */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-1">Informações do Pedido</h2>
          <p className="text-sm text-muted-foreground">Dados gerais do cliente e pedido</p>
        </div>

        <div className="space-y-4">
          {/* Nome do Cliente */}
          <div className="space-y-2">
            <Label htmlFor="customerName">
              Nome do Cliente <span className="text-destructive">*</span>
            </Label>
            <Input
              id="customerName"
              placeholder="Digite o nome do cliente"
              value={orderData.customerName}
              onChange={(e) => updateOrderField('customerName', e.target.value)}
              className={errors.customerName ? 'border-destructive focus-visible:ring-destructive' : ''}
            />
            {/* ✅ Mensagem de erro visual */}
            {errors.customerName && (
              <p className="text-xs text-destructive flex items-center gap-1">
                <span>⚠</span> {errors.customerName}
              </p>
            )}
          </div>

          {/* Número do Pedido */}
          <div className="space-y-2">
            <Label htmlFor="orderNumber">
              Número do Pedido <span className="text-destructive">*</span>
            </Label>
            <Input
              id="orderNumber"
              placeholder="Digite o número do pedido"
              value={orderData.orderNumber}
              onChange={(e) => updateOrderField('orderNumber', e.target.value)}
              className={errors.orderNumber ? 'border-destructive focus-visible:ring-destructive' : ''}
            />
            {errors.orderNumber && (
              <p className="text-xs text-destructive flex items-center gap-1">
                <span>⚠</span> {errors.orderNumber}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Itens do Pedido */}
      <div className="border-t border-border pt-6">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-foreground mb-1">Itens do Pedido</h2>
          <p className="text-sm text-muted-foreground">
            {orderData.items.length} {orderData.items.length === 1 ? 'item' : 'itens'} adicionado(s)
          </p>
        </div>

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
