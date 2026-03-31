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
          
          ${orderData.items.map((item, itemIndex) => {
            const itemTitle = item.customTitle ? `Item ${itemIndex + 1} - ${item.customTitle}` : `Item ${itemIndex + 1}`;
            return `
            <div style="margin-bottom: 20px; page-break-inside: avoid;">
              <h3 style="font-size: 15px; margin-bottom: 8px; color: #3b82f6; background: #eff6ff; padding: 8px; border-radius: 4px;">${itemTitle}</h3>
              <p style="margin: 4px 0 4px 12px; font-size: 13px;"><strong>Tipo:</strong> ${item.type === 'complete' ? 'Item Completo' : 'Amostra'}</p>
              <p style="margin: 4px 0 4px 12px; font-size: 13px;"><strong>Referência:</strong> ${item.modelReference || 'Não informado'}</p>
              ${item.isCustomModel ? `
                <p style="margin: 4px 0 4px 12px; font-size: 13px;"><strong>Modelo Personalizado:</strong> Sim</p>
                ${item.customModelNotes ? `<p style="margin: 4px 0 4px 24px; font-size: 12px; font-style: italic;">${item.customModelNotes}</p>` : ''}
              ` : ''}
              <p style="margin: 4px 0 4px 12px; font-size: 13px;"><strong>Material:</strong> ${item.material || 'Não informado'}</p>
              ${item.type === 'sample' ? `
                <p style="margin: 4px 0 4px 12px; font-size: 13px;"><strong>Tamanho:</strong> ${item.sampleSize || 'Grande'}</p>
              ` : ''}
              ${item.hasObservations && item.observations ? `
                <div style="margin: 8px 0 0 12px; padding: 8px; background: #fef3c7; border-left: 3px solid #f59e0b;">
                  <p style="margin: 0; font-size: 12px;"><strong>Observações:</strong></p>
                  <p style="margin: 4px 0 0 0; font-size: 12px;">${item.observations}</p>
                </div>
              ` : ''}
              
              ${item.type === 'complete' && item.walls && item.walls.length > 0 ? `
                <div style="margin-top: 12px;">
                  <h4 style="font-size: 14px; margin-bottom: 8px; margin-left: 12px; color: #1f2937;">Paredes:</h4>
                  ${item.walls.map((wall, wallIndex) => `
                    <div style="margin: 8px 0 8px 24px; padding: 8px; background: #f9fafb; border-left: 3px solid #3b82f6; font-size: 12px;">
                      <p style="margin: 2px 0; font-weight: 600;">Parede ${wallIndex + 1}</p>
                      <p style="margin: 2px 0;">Largura: ${wall.width || '0'} cm | Altura: ${wall.height || '0'} cm</p>
                      ${wallIndex > 0 && wall.connectionType ? `
                        <p style="margin: 2px 0; font-size: 11px; color: #6b7280;">
                          Conexão: ${wall.connectionType === 'ceiling' ? 'Pelo teto' : wall.connectionType === 'floor' ? 'Pelo piso' : 'Personalizada'}
                        </p>
                      ` : ''}
                      ${wall.doors && wall.doors.length > 0 ? `
                        <p style="margin: 4px 0 0 0; color: #ea580c;"><strong>Portas (${wall.doors.length}):</strong></p>
                        ${wall.doors.map((door, doorIndex) => `
                          <p style="margin: 2px 0 0 12px; font-size: 11px;">Porta ${doorIndex + 1}: ${door.width || '0'} × ${door.height || '0'} cm</p>
                        `).join('')}
                      ` : ''}
                      ${wall.windows && wall.windows.length > 0 ? `
                        <p style="margin: 4px 0 0 0; color: #0891b2;"><strong>Janelas (${wall.windows.length}):</strong></p>
                        ${wall.windows.map((window, windowIndex) => `
                          <p style="margin: 2px 0 0 12px; font-size: 11px;">Janela ${windowIndex + 1}: ${window.width || '0'} × ${window.height || '0'} cm</p>
                        `).join('')}
                      ` : ''}
                      ${wall.wallpaperOnDoorWindow ? `
                        <p style="margin: 4px 0 0 0; font-size: 11px; color: #059669;">✓ Papel de parede em porta/janela</p>
                      ` : ''}
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      `;

      // Capture the visualizer
      const visualizerElement = document.getElementById('visualizer-content');
      let visualCanvas = null;
      
      if (visualizerElement && orderData.items.some(item => item.type === 'complete' && item.walls.length > 0)) {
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