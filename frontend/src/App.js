import React, { useState, useEffect } from 'react';
import { Toaster } from './components/ui/sonner';
import Visualizer from './components/Visualizer';
import ExportPanel from './components/ExportPanel';
import { FilePlus, LogOut } from 'lucide-react';
import { Button } from './components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './components/ui/alert-dialog';
import { toast } from 'sonner';
import { onAuthChange, logout } from "./firebase";
import Login from "./pages/login";
import OrderForm from "./components/OrderForm";

const initialOrderState = {
  customerName: '',
  orderNumber: '',
  items: []
};

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [orderData, setOrderData] = useState(initialOrderState);

  const handleNewOrder = () => {
    setOrderData(initialOrderState);
    toast.success('Novo pedido iniciado!');
  };

  const hasData = orderData.customerName || orderData.orderNumber || orderData.items.length > 0;

  // ✅ Verifica se campos obrigatórios mínimos estão preenchidos para habilitar exportar
  const canExport =
    orderData.customerName?.trim() &&
    orderData.orderNumber?.trim() &&
    orderData.items.length > 0;

  useEffect(() => {
    const unsubscribe = onAuthChange((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) return <p className="p-8 text-sm text-muted-foreground">Carregando...</p>;
  if (!user) return <Login />;

  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-right" />

      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-2">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 219.11 60" className="h-8 w-auto" xmlns="http://www.w3.org/2000/svg">
                <g fill="#3D7BD5">
                  <polygon points="13.43 55.52 13.43 60 0 60 0 46.57 4.48 46.57 4.48 55.52 13.43 55.52"/>
                  <polygon points="61.79 0 61.79 13.43 57.31 13.43 57.31 4.48 48.36 4.48 48.36 0 61.79 0"/>
                  <path d="M8.92,8.86h9.8l12.01,18.16,12.01-18.16h9.85v42.01h-9.35v-27.51l-12.62,18.71h-.11l-12.62-18.82v27.62h-8.97V8.86Z"/>
                  <path d="M92.44,34.71v2.63h-22.66c.44,3.73,2.91,6.2,6.97,6.2,3.02,0,5.05-1.04,5.98-2.74h9.11c-1.76,5.71-7.35,9.88-15.2,9.88-9.6,0-15.91-6.31-15.91-15.86s6.2-15.91,15.86-15.91,15.86,6.25,15.86,15.8ZM83.39,31.47c-.6-3.46-3.29-5.43-6.8-5.43s-5.98,2.25-6.69,5.43h13.5Z"/>
                  <path d="M99.74,19.46v-9.66h8.56v9.66h6.64v7.24h-6.64v23.43h-8.56v-23.43h-5.76v-7.24h5.76Z"/>
                  <path d="M128.54,19.46v4.22c1.98-3.07,5.49-4.94,10.81-4.94v9h-3.46c-5.05,0-7.35,2.41-7.35,7.63v14.76h-8.56v-30.67h8.56Z"/>
                  <path d="M153.17,10.79c0,2.8-1.98,5.16-5.16,5.16s-5.1-2.36-5.1-5.16,1.92-5.16,5.1-5.16,5.16,2.3,5.16,5.16ZM152.34,18.74v31.38h-8.56v-31.38c1.1.82,2.36,1.26,4.28,1.26s3.18-.44,4.28-1.26Z"/>
                  <path d="M187.45,31.58h-9c-.33-3.13-2.69-5.43-6.14-5.43-4.06,0-6.86,3.13-6.86,8.67s2.8,8.61,6.86,8.61c3.46,0,5.82-2.25,6.14-5.38h9c-.22,7.08-6.31,12.84-15.14,12.84-9.88,0-15.8-6.42-15.8-16.07s5.93-16.07,15.8-16.07c8.83,0,14.92,5.71,15.14,12.84Z"/>
                  <path d="M218.45,29.11h-8.56c-.06-2.03-1.81-3.51-4.72-3.51s-4.28,1.04-4.28,2.47.66,2.14,4.11,2.74l4.11.66c7.9,1.32,9.99,4.88,9.99,9.55,0,5.98-4.77,9.77-13.44,9.77-9.33,0-13.99-4.44-13.99-10.59h8.5c.06,2.19,1.81,3.79,5.82,3.79,3.02,0,4.55-1.04,4.55-2.58,0-1.65-.82-2.47-4.44-3.07l-4.28-.71c-7.24-1.15-9.49-4.77-9.49-9.16,0-5.43,4.44-9.6,12.95-9.6s13.17,4.44,13.17,10.26Z"/>
                </g>
              </svg>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2">

              {/* ✅ Novo Pedido — AlertDialog melhorado */}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="gap-2 h-9 px-2.5 sm:px-4" disabled={!hasData}>
                  <FilePlus className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">Novo Pedido</span>
                  </Button>
                </AlertDialogTrigger>

                <AlertDialogContent className="max-w-sm">
                  <AlertDialogHeader className="space-y-2">
                    <AlertDialogTitle className="text-base font-semibold">
                      Iniciar novo pedido?
                    </AlertDialogTitle>
                    <AlertDialogDescription asChild>
                      <div className="space-y-1.5 text-sm">
                        <p className="text-muted-foreground">
                          Todos os dados do pedido atual serão removidos.
                        </p>
                        {/* ✅ mesmo peso visual, apenas vermelho, sem negrito */}
                        <p className="text-destructive font-normal">
                          Atenção: essa ação não pode ser desfeita.
                        </p>
                      </div>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleNewOrder}
                      className="bg-orange-500 hover:bg-orange-600 text-white border-0"
                    >
                      Confirmar e Limpar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              {/* ✅ Exportar PDF — inativo até campos obrigatórios preenchidos, hover verde */}
              <ExportPanel orderData={orderData} canExport={!!canExport} />

              {/* Sair */}
              <Button variant="outline"
              className="gap-2 h-9 px-2.5 sm:px-4 border-border text-white hover:bg-destructive hover:text-white hover:border-destructive transition-colors"
              onClick={logout}>
              <LogOut className="w-4 h-4 shrink-0" />
               <span className="hidden sm:inline">Sair</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto h-[calc(100vh-73px)]">
        <div className="grid grid-cols-1 lg:grid-cols-5 h-full">
          <div className="lg:col-span-2 border-r border-border bg-card overflow-y-auto custom-scrollbar">
            <OrderForm orderData={orderData} setOrderData={setOrderData} />
          </div>
          <div className="lg:col-span-3 bg-muted overflow-hidden">
            <Visualizer orderData={orderData} />
          </div>
        </div>
      </main>
    </div>
  );
}
