import React from 'react';
import { Download } from 'lucide-react';
import { Button } from './ui/button';
import { toast } from 'sonner';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export const ExportPanel = ({ orderData }) => {
  const [isExporting, setIsExporting] = React.useState(false);

  const exportToPDF = async () => {
    try {
      setIsExporting(true);
      toast.info('Gerando PDF...');

      // Create a temporary container for the export content
      const exportContainer = document.createElement('div');
      exportContainer.style.position = 'absolute';
      exportContainer.style.left = '-9999px';
      exportContainer.style.width = '210mm'; // A4 width
      exportContainer.style.padding = '20px';
      exportContainer.style.backgroundColor = 'white';
      document.body.appendChild(exportContainer);

      // Build the export content with all new fields
      const itemsHTML = orderData.items.map((item, itemIndex) => {
        const itemTitle = item.customTitle ? `Item ${itemIndex + 1} - ${item.customTitle}` : `Item ${itemIndex + 1}`;
        
        let wallsHTML = '';
        // Show walls for complete items AND for SAC items with walls
        const shouldShowWalls = item.type === 'complete' || 
          (item.type === 'sac' && ((item.sacOption === 'reenvio' && item.reenvioType === 'different-measurements') || item.sacOption === 'encaixe'));
        
        if (shouldShowWalls && item.walls && item.walls.length > 0) {
          const wallsList = item.walls.map((wall, wallIndex) => {
            let doorsHTML = '';
            if (wall.doors && wall.doors.length > 0) {
              const doorsList = wall.doors.map((door, doorIndex) => 
                `<p style="margin: 2px 0 0 12px; font-size: 11px;">Porta ${doorIndex + 1}: ${door.width || '0'} × ${door.height || '0'} cm</p>`
              ).join('');
              doorsHTML = `<p style="margin: 4px 0 0 0; color: #ea580c;"><strong>Portas (${wall.doors.length}):</strong></p>${doorsList}`;
            }
            
            let windowsHTML = '';
            if (wall.windows && wall.windows.length > 0) {
              const windowsList = wall.windows.map((window, windowIndex) => 
                `<p style="margin: 2px 0 0 12px; font-size: 11px;">Janela ${windowIndex + 1}: ${window.width || '0'} × ${window.height || '0'} cm</p>`
              ).join('');
              windowsHTML = `<p style="margin: 4px 0 0 0; color: #0891b2;"><strong>Janelas (${wall.windows.length}):</strong></p>${windowsList}`;
            }
            
            const connectionHTML = wallIndex > 0 && wall.connectionType 
              ? `<p style="margin: 2px 0; font-size: 11px; color: #6b7280;">Conexão: ${wall.connectionType === 'ceiling' ? 'Pelo teto' : wall.connectionType === 'floor' ? 'Pelo piso' : 'Personalizada'}</p>`
              : '';
            
            const wallpaperHTML = wall.wallpaperOnDoorWindow 
              ? `<p style="margin: 4px 0 0 0; font-size: 11px; color: #059669;">✓ Papel de parede em porta/janela</p>`
              : '';
            
            return `
              <div style="margin: 8px 0 8px 24px; padding: 8px; background: #f9fafb; border-left: 3px solid #3b82f6; font-size: 12px;">
                <p style="margin: 2px 0; font-weight: 600;">Parede ${wallIndex + 1}</p>
                <p style="margin: 2px 0;">Largura: ${wall.width || '0'} cm | Altura: ${wall.height || '0'} cm</p>
                ${connectionHTML}
                ${doorsHTML}
                ${windowsHTML}
                ${wallpaperHTML}
              </div>
            `;
          }).join('');
          
          wallsHTML = `
            <div style="margin-top: 12px;">
              <h4 style="font-size: 14px; margin-bottom: 8px; margin-left: 12px; color: #1f2937;">Paredes:</h4>
              ${wallsList}
            </div>
          `;
        }
        
        const customModelHTML = item.isCustomModel 
          ? `<p style="margin: 4px 0 4px 12px; font-size: 13px;"><strong>Modelo Personalizado:</strong> Sim</p>
             ${item.customModelNotes ? `<p style="margin: 4px 0 4px 24px; font-size: 12px; font-style: italic;">${item.customModelNotes}</p>` : ''}`
          : '';
        
        const observationsHTML = item.hasObservations && item.observations 
          ? `<div style="margin: 8px 0 0 12px; padding: 8px; background: #fef3c7; border-left: 3px solid #f59e0b;">
               <p style="margin: 0; font-size: 12px;"><strong>Observações:</strong></p>
               <p style="margin: 4px 0 0 0; font-size: 12px;">${item.observations}</p>
             </div>`
          : '';
        
        const sampleSizeHTML = item.type === 'sample' 
          ? `<p style="margin: 4px 0 4px 12px; font-size: 13px;"><strong>Tamanho:</strong> ${item.sampleSize || 'Grande'}</p>`
          : '';
        
        // SAC Information HTML
        let sacHTML = '';
        if (item.type === 'sac') {
          const sacOptionText = item.sacOption === 'reenvio' ? 'Reenvio' : 'Encaixe';
          let sacDetailsHTML = '';
          
          if (item.sacOption === 'reenvio') {
            let reenvioTypeText = '';
            if (item.reenvioType === 'exactly-same') {
              reenvioTypeText = 'Reenvio exatamente igual ao pedido anterior';
            } else if (item.reenvioType === 'different-print') {
              reenvioTypeText = 'Mesmas medidas do pedido anterior, com estampa/design diferente';
              if (item.reenvioChanges) {
                reenvioTypeText += `<br><span style="font-size: 11px; font-style: italic; color: #6b7280; margin-left: 12px;">Alterações: ${item.reenvioChanges}</span>`;
              }
            } else if (item.reenvioType === 'different-measurements') {
              reenvioTypeText = 'Mesma estampa/design do pedido anterior, mas com medidas diferentes';
            }
            sacDetailsHTML = `<p style="margin: 2px 0 0 24px; font-size: 12px;">${reenvioTypeText}</p>`;
          } else if (item.sacOption === 'encaixe') {
            let placementText = '';
            if (item.encaixePlacement === 'left') placementText = 'Lado esquerdo do pedido anterior';
            else if (item.encaixePlacement === 'right') placementText = 'Lado direito do pedido anterior';
            else if (item.encaixePlacement === 'above') placementText = 'Acima do pedido anterior';
            else if (item.encaixePlacement === 'below') placementText = 'Abaixo do pedido anterior';
            else if (item.encaixePlacement === 'other') placementText = item.encaixePlacementOther || 'Outro';
            
            sacDetailsHTML = `<p style="margin: 2px 0 0 24px; font-size: 12px;"><strong>Posição do Encaixe:</strong> ${placementText}</p>`;
          }
          
          sacHTML = `
            <div style="margin: 8px 0 0 12px; padding: 8px; background: #dbeafe; border-left: 3px solid #3b82f6;">
              <p style="margin: 0; font-size: 13px;"><strong>Opção SAC:</strong> ${sacOptionText}</p>
              ${sacDetailsHTML}
            </div>
          `;
        }
        
        return `
          <div style="margin-bottom: 20px; page-break-inside: avoid;">
            <h3 style="font-size: 15px; margin-bottom: 8px; color: #3b82f6; background: #eff6ff; padding: 8px; border-radius: 4px;">${itemTitle}</h3>
            <p style="margin: 4px 0 4px 12px; font-size: 13px;"><strong>Tipo:</strong> ${item.type === 'complete' ? 'Item Completo' : item.type === 'sample' ? 'Amostra' : 'SAC'}</p>
            <p style="margin: 4px 0 4px 12px; font-size: 13px;"><strong>Referência:</strong> ${item.modelReference || 'Não informado'}</p>
            ${customModelHTML}
            <p style="margin: 4px 0 4px 12px; font-size: 13px;"><strong>Material:</strong> ${item.material || 'Não informado'}</p>
            ${sampleSizeHTML}
            ${sacHTML}
            ${observationsHTML}
            ${wallsHTML}
          </div>
        `;
      }).join('');

      exportContainer.innerHTML = `
        <div style="font-family: 'Work Sans', sans-serif; color: #2c3e50;">
          <div style="border-bottom: 3px solid #3b82f6; padding-bottom: 12px; margin-bottom: 20px;">
            <h1 style="margin: 0; font-size: 24px; color: #3b82f6;">Sistema de Medição de Papel de Parede</h1>
            <p style="margin: 4px 0 0 0; font-size: 12px; color: #6b7280;">Relatório de Medidas</p>
          </div>
          
          <div style="margin-bottom: 24px;">
            <h2 style="font-size: 16px; margin-bottom: 8px; color: #1f2937;">Informações do Pedido</h2>
            <p style="margin: 4px 0; font-size: 14px;"><strong>Cliente:</strong> ${orderData.customerName || 'Não informado'}</p>
            <p style="margin: 4px 0; font-size: 14px;"><strong>Número do Pedido:</strong> ${orderData.orderNumber || 'Não informado'}</p>
          </div>
          
          ${itemsHTML}
        </div>
      `;

      // Capture the visualizer
      const visualizerElement = document.getElementById('visualizer-content');
      let visualCanvas = null;
      
      // Check if there are any items with walls (complete OR SAC with walls)
      const hasItemsWithWalls = orderData.items.some(item => {
        if (item.type === 'complete' && item.walls.length > 0) {
          return true;
        }
        if (item.type === 'sac') {
          const shouldShowWalls = (item.sacOption === 'reenvio' && item.reenvioType === 'different-measurements') || 
                                  item.sacOption === 'encaixe';
          return shouldShowWalls && item.walls.length > 0;
        }
        return false;
      });
      
      if (visualizerElement && hasItemsWithWalls) {
        visualCanvas = await html2canvas(visualizerElement, {
          scale: 2,
          backgroundColor: '#ffffff',
        });
      }

      // Capture the export content
      const canvas = await html2canvas(exportContainer, {
        scale: 2,
        backgroundColor: '#ffffff',
      });

      // Remove temporary container
      document.body.removeChild(exportContainer);

      // Create PDF
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      // Add first page with form data
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, imgWidth, imgHeight);

      // Add visualizer on new page if available
      if (visualCanvas) {
        pdf.addPage();
        const visualImgHeight = (visualCanvas.height * imgWidth) / visualCanvas.width;
        const visualImgHeightFit = Math.min(visualImgHeight, pageHeight - 20);
        pdf.addImage(visualCanvas.toDataURL('image/png'), 'PNG', 0, 10, imgWidth, visualImgHeightFit);
      }

      // Save PDF
      const fileName = `medidas_${orderData.orderNumber || 'pedido'}_${Date.now()}.pdf`;
      pdf.save(fileName);

      toast.success('PDF exportado com sucesso!');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast.error('Erro ao exportar PDF');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button 
      variant="default" 
      className="gap-2"
      disabled={isExporting || orderData.items.length === 0}
      onClick={exportToPDF}
    >
      <Download className="w-4 h-4" />
      {isExporting ? 'Exportando...' : 'Exportar PDF'}
    </Button>
  );
};

export default ExportPanel;
