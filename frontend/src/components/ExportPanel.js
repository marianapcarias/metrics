import React from 'react';
import { Download } from 'lucide-react';
import { Button } from './ui/button';
import { toast } from 'sonner';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// ─── Validation ───────────────────────────────────────────────────────────────
const validateOrder = (orderData) => {
  const errors = [];
  if (!orderData.customerName?.trim()) errors.push('Nome do cliente é obrigatório');
  if (!orderData.orderNumber?.trim())  errors.push('Número do pedido é obrigatório');
  if (!orderData.items.length)         errors.push('Adicione pelo menos um item');
  orderData.items.forEach((item, i) => {
    const lbl = item.customTitle ? `Item ${i+1} (${item.customTitle})` : `Item ${i+1}`;
    if (!item.isCustomModel && !item.modelReference?.trim()) errors.push(`${lbl}: referência obrigatória`);
    if (item.isCustomModel  && !item.customModelNotes?.trim()) errors.push(`${lbl}: observações obrigatórias`);
    if (!item.material?.trim()) errors.push(`${lbl}: material obrigatório`);
    if (item.type==='sac' && item.sacOption==='reenvio' && item.reenvioType==='different-print' && !item.reenvioChanges?.trim())
      errors.push(`${lbl}: descreva as alterações de estampa`);
    if (item.type==='complete') {
      if (!item.walls?.length) errors.push(`${lbl}: adicione pelo menos uma parede`);
      item.walls?.forEach((w,wi) => {
        if (!w.width  || parseFloat(w.width)  <= 0) errors.push(`${lbl} — Parede ${wi+1}: largura obrigatória`);
        if (!w.height || parseFloat(w.height) <= 0) errors.push(`${lbl} — Parede ${wi+1}: altura obrigatória`);
      });
    }
  });
  return errors;
};

// ─── PDF Builder ──────────────────────────────────────────────────────────────
async function buildPDF(orderData) {
  const pdf  = new jsPDF('p','mm','a4');
  const PW   = 210;   // page width mm
  const PH   = 297;   // page height mm
  const ML   = 14;    // margin left
  const MR   = 14;    // margin right
  const MT   = 14;    // margin top
  const MB   = 16;    // margin bottom (footer space)
  const CW   = PW - ML - MR;  // content width = 182
  const BOTTOM = PH - MB;
  let y = MT;
  const today = new Date().toLocaleDateString('pt-BR');

  // ── Helpers ─────────────────────────────────────────────────────────────────

  const newPage = () => {
    pdf.addPage();
    y = MT;
  };

  // Garantia de espaço — nunca deixa texto cair no rodapé
  const ensureSpace = (needed) => {
    if (y + needed > BOTTOM) newPage();
  };

  // Texto com wrap automático — retorna nova posição y
  const wrappedText = (text, x, maxW, size, style, color) => {
    pdf.setFont('helvetica', style);
    pdf.setFontSize(size);
    pdf.setTextColor(...color);
    const lines = pdf.splitTextToSize(String(text || ''), maxW);
    lines.forEach(line => {
      ensureSpace(size * 0.45 + 1);
      pdf.text(line, x, y);
      y += size * 0.45;
    });
    y += 1; // small padding after block
  };

  // Linha horizontal
  const hr = (color=[220,220,220], weight=0.2) => {
    pdf.setDrawColor(...color); pdf.setLineWidth(weight);
    pdf.line(ML, y, PW-MR, y);
    pdf.setLineWidth(0.2);
    y += 3;
  };

  // Retângulo preenchido com borda
  const rect = (x, ry, w, h, fill, stroke=null) => {
    pdf.setFillColor(...fill);
    if (stroke) { pdf.setDrawColor(...stroke); pdf.rect(x, ry, w, h, 'FD'); }
    else pdf.rect(x, ry, w, h, 'F');
  };

  // Par label: valor numa linha
  const kvLine = (label, value, lColor=[120,120,120], vColor=[31,41,55]) => {
    ensureSpace(7);
    pdf.setFont('helvetica','normal'); pdf.setFontSize(9); pdf.setTextColor(...lColor);
    pdf.text(label, ML+3, y+4);
    pdf.setFont('helvetica','normal'); pdf.setFontSize(9); pdf.setTextColor(...vColor);
    // Wrap do valor se for longo
    const maxValW = CW - 28;
    const lines = pdf.splitTextToSize(String(value||'—'), maxValW);
    lines.forEach((line, li) => {
      if (li > 0) { y += 5; ensureSpace(5); }
      pdf.text(line, ML+28, y+4);
    });
    y += 7;
  };

  // ── CABEÇALHO ───────────────────────────────────────────────────────────────
  // Logo Metrics — alinhado à direita, não sai da página
  pdf.setFont('helvetica','bold'); pdf.setFontSize(15); pdf.setTextColor(61,123,213);
  pdf.text('Metrics', PW-MR, y+7, { align:'right' });

  pdf.setFont('helvetica','normal'); pdf.setFontSize(8); pdf.setTextColor(156,163,175);
  pdf.text('Relatório de Pedido', ML, y+4);
  pdf.text(today, ML, y+9);
  y += 15;

  // Linha azul separadora
  pdf.setDrawColor(61,123,213); pdf.setLineWidth(0.6);
  pdf.line(ML, y, PW-MR, y);
  pdf.setLineWidth(0.2);
  y += 6;

  // ── BLOCO CLIENTE / PEDIDO ──────────────────────────────────────────────────
  const boxH = 16;
  rect(ML, y, CW, boxH, [245,247,250], [220,220,220]);

  pdf.setFont('helvetica','normal'); pdf.setFontSize(7); pdf.setTextColor(156,163,175);
  pdf.text('CLIENTE', ML+4, y+4.5);
  pdf.text('NÚMERO DO PEDIDO', ML+CW*0.62+4, y+4.5);

  pdf.setFont('helvetica','bold'); pdf.setFontSize(11); pdf.setTextColor(31,41,55);
  pdf.text(orderData.customerName||'—', ML+4, y+12);
  pdf.text(orderData.orderNumber||'—',  ML+CW*0.62+4, y+12);

  // Divisória vertical
  pdf.setDrawColor(220,220,220); pdf.setLineWidth(0.3);
  pdf.line(ML+CW*0.62, y, ML+CW*0.62, y+boxH);
  pdf.setLineWidth(0.2);
  y += boxH + 8;

  // ── ITENS ───────────────────────────────────────────────────────────────────
  for (let idx=0; idx < orderData.items.length; idx++) {
    const item = orderData.items[idx];
    const typeLabel = item.type==='complete' ? 'Item Completo' : item.type==='sample' ? 'Amostra' : 'SAC';
    const amb = item.customTitle ? ` — ${item.customTitle}` : '';

    ensureSpace(20);

    // Header do item — fundo azul sólido
    const hdrH = 9;
    rect(ML, y, CW, hdrH, [61,123,213]);
    pdf.setFont('helvetica','bold'); pdf.setFontSize(10); pdf.setTextColor(255,255,255);
    pdf.text(`Item ${idx+1}${amb}`, ML+4, y+6);
    pdf.setFont('helvetica','normal'); pdf.setFontSize(8); pdf.setTextColor(191,219,254);
    pdf.text(typeLabel, PW-MR-3, y+6, { align:'right' });
    y += hdrH;

    // Borda lateral esquerda suave nos campos do item
    pdf.setDrawColor(220,230,245); pdf.setLineWidth(0.3);
    pdf.rect(ML, y, CW, 0); // apenas marco o início; o conteúdo vai crescendo
    pdf.setLineWidth(0.2);

    // Campos comuns
    kvLine('Referência:', item.isCustomModel ? 'Modelo Personalizado' : (item.modelReference||'—'));
    kvLine('Material:',   item.material||'—');
    if (item.isCustomModel && item.customModelNotes) kvLine('Obs. Modelo:', item.customModelNotes);
    if (item.hasObservations && item.observations)   kvLine('Observações:', item.observations);
    if (item.type==='sample') kvLine('Tamanho:', item.sampleSize||'Grande');

    // SAC
    if (item.type==='sac') {
      ensureSpace(10);
      y += 2;
      rect(ML, y, CW, 6, [239,246,255]);
      pdf.setFont('helvetica','bold'); pdf.setFontSize(8); pdf.setTextColor(29,78,216);
      pdf.text('SAC', ML+4, y+4.2);
      y += 6;

      const rMap = {'exactly-same':'Exatamente igual','different-print':'Mesmas medidas, estampa diferente','different-measurements':'Mesma estampa, medidas diferentes'};
      const hMap = {left:'Esquerda',right:'Direita'};
      const vMap = {above:'Acima',below:'Abaixo'};
      kvLine('Opção:', item.sacOption==='reenvio' ? 'Reenvio' : 'Encaixe');
      if (item.sacOption==='reenvio') {
        kvLine('Tipo reenvio:', rMap[item.reenvioType]||'—');
        if (item.reenvioType==='different-print' && item.reenvioChanges)
          kvLine('Alterações:', item.reenvioChanges);
      }
      if (item.sacOption==='encaixe') {
        const pos = [item.encaixeH && hMap[item.encaixeH], item.encaixeV && vMap[item.encaixeV]].filter(Boolean);
        kvLine('Posição encaixe:', pos.length ? pos.join(' + ') : '—');
        if (item.encaixeOther && item.encaixePlacementOther)
          kvLine('Outra espec.:', item.encaixePlacementOther);
      }
    }

    // Paredes
    const showWalls = item.type==='complete' ||
      (item.type==='sac' && ((item.sacOption==='reenvio' && item.reenvioType==='different-measurements') || item.sacOption==='encaixe'));

    if (showWalls && item.walls?.length) {
      for (let wi=0; wi < item.walls.length; wi++) {
        const wall = item.walls[wi];
        const wW = parseFloat(wall.width)||0;
        const wH = parseFloat(wall.height)||0;
        const doA = (wall.doors||[]).reduce((a,d)=>a+(parseFloat(d.width)||0)*(parseFloat(d.height)||0),0);
        const wiA = (wall.windows||[]).reduce((a,w2)=>a+(parseFloat(w2.width)||0)*(parseFloat(w2.height)||0),0);
        const onD = wall.wallpaperOnDoor||false;
        const onW = wall.wallpaperOnWindow||false;
        const net = wW*wH-(onD?0:doA)-(onW?0:wiA);

        ensureSpace(18);
        y += 3;

        // Header da parede — fundo azul claro
        const wHdrH = 7;
        rect(ML+4, y, CW-4, wHdrH, [239,246,255], [210,226,248]);
        pdf.setFont('helvetica','bold'); pdf.setFontSize(9); pdf.setTextColor(29,78,216);
        pdf.text(`Parede ${wi+1}`, ML+8, y+5);
        if (net > 0) {
          pdf.setFont('helvetica','normal'); pdf.setFontSize(8); pdf.setTextColor(107,114,128);
          pdf.text(`Área Total c/ Papel: ${(net/10000).toFixed(2)} m²`, PW-MR-4, y+5, {align:'right'});
        }
        y += wHdrH;

        // Dimensões — numa linha para economizar espaço
        ensureSpace(7);
        pdf.setFont('helvetica','normal'); pdf.setFontSize(9);
        pdf.setTextColor(107,114,128); pdf.text('Largura:', ML+8, y+4);
        pdf.setTextColor(31,41,55);    pdf.text(`${wW} cm`, ML+30, y+4);
        pdf.setTextColor(107,114,128); pdf.text('Altura:', ML+75, y+4);
        pdf.setTextColor(31,41,55);    pdf.text(`${wH} cm`, ML+92, y+4);
        y += 7;

        // Conexão — alinhada com os demais campos da parede (ML+8 / ML+28)
        if (wi > 0 && wall.connectionType) {
          const cMap = {ceiling:'Pelo Teto',floor:'Pelo Piso',custom:'Personalizada'};
          ensureSpace(7);
          pdf.setFont('helvetica','normal'); pdf.setFontSize(9);
          pdf.setTextColor(107,114,128); pdf.text('Conexão:', ML+8, y+4);
          pdf.setTextColor(31,41,55);    pdf.text(cMap[wall.connectionType]||'—', ML+28, y+4);
          y += 7;
          if (wall.connectionType==='custom') {
            if (wall.customConnectionTop) {
              ensureSpace(7);
              pdf.setFont('helvetica','normal'); pdf.setFontSize(9);
              pdf.setTextColor(107,114,128); pdf.text('Encontro sup.:', ML+8, y+4);
              pdf.setTextColor(31,41,55);    pdf.text(`${wall.customConnectionTop} cm`, ML+38, y+4);
              y += 7;
            }
            if (wall.customConnectionBottom) {
              ensureSpace(7);
              pdf.setFont('helvetica','normal'); pdf.setFontSize(9);
              pdf.setTextColor(107,114,128); pdf.text('Encontro inf.:', ML+8, y+4);
              pdf.setTextColor(31,41,55);    pdf.text(`${wall.customConnectionBottom} cm`, ML+38, y+4);
              y += 7;
            }
          }
        }

        // Papel sobre aberturas
        if (onD || onW) {
          ensureSpace(6);
          pdf.setFont('helvetica','normal'); pdf.setFontSize(8); pdf.setTextColor(5,150,105);
          const over = [onD&&'porta', onW&&'janela'].filter(Boolean).join(' e ');
          pdf.text(`Papel de parede sobre: ${over}`, ML+8, y+4);
          y += 6;
        }

        // Portas
        if (wall.doors?.length) {
          ensureSpace(8);
          pdf.setFont('helvetica','bold'); pdf.setFontSize(8); pdf.setTextColor(234,88,12);
          pdf.text('Portas', ML+8, y+4);
          y += 6;
          wall.doors.forEach((door, di) => {
            ensureSpace(6);
            pdf.setFont('helvetica','normal'); pdf.setFontSize(8); pdf.setTextColor(234,88,12);
            pdf.text(`Porta ${di+1}:`, ML+10, y+3.5);
            pdf.setTextColor(107,114,128);
            pdf.text(`Largura: ${door.width||0} cm`, ML+28, y+3.5);
            pdf.text(`Altura: ${door.height||0} cm`, ML+68, y+3.5);
            y += 5.5;
            ensureSpace(5);
            pdf.setTextColor(107,114,128);
            pdf.text(`Dist. borda dir.: ${door.rightDistance||0} cm`, ML+28, y+3.5);
            y += 5.5;
          });
        }

        // Janelas
        if (wall.windows?.length) {
          ensureSpace(8);
          pdf.setFont('helvetica','bold'); pdf.setFontSize(8); pdf.setTextColor(8,145,178);
          pdf.text('Janelas', ML+8, y+4);
          y += 6;
          wall.windows.forEach((win, wi2) => {
            ensureSpace(6);
            pdf.setFont('helvetica','normal'); pdf.setFontSize(8); pdf.setTextColor(8,145,178);
            pdf.text(`Janela ${wi2+1}:`, ML+10, y+3.5);
            pdf.setTextColor(107,114,128);
            pdf.text(`Largura: ${win.width||0} cm`, ML+28, y+3.5);
            pdf.text(`Altura: ${win.height||0} cm`, ML+68, y+3.5);
            y += 5.5;
            ensureSpace(5);
            pdf.text(`Alt. piso: ${win.floorHeight||0} cm`, ML+28, y+3.5);
            pdf.text(`Dist. borda dir.: ${win.rightDistance||0} cm`, ML+68, y+3.5);
            y += 5.5;
          });
        }
      }

      // ── Visualização nativa — desenhada direto no PDF ─────────────────────
      // Coleta todos os cards de parede deste item em ordem
      const wallCardData = item.walls.map((wall, wi) => {
        const itemLabel = item.customTitle ? `Item ${idx+1} - ${item.customTitle}` : `Item ${idx+1}`;
        return {
          title: `${itemLabel} - Parede ${wi+1}`,
          subtitle: `${parseFloat(wall.width)||0} × ${parseFloat(wall.height)||0} cm`,
          wall,
          wW: parseFloat(wall.width)||0,
          wH: parseFloat(wall.height)||0,
        };
      });

      if (wallCardData.length > 0) {
        // Título da seção — deve sempre ficar junto ao primeiro card
        const colCount  = 2;
        const cardGap   = 4;
        const cardW     = (CW - cardGap * (colCount - 1)) / colCount; // ~89mm
        const headerH   = 10; // altura do cabeçalho do card (título + subtítulo)
        const wallRatio = 0.7; // proporção altura/largura da área de parede desenhada
        const drawH     = cardW * wallRatio;
        const cardH     = headerH + drawH + 4; // total do card em mm

        // Espaço mínimo = título da seção (14mm) + pelo menos 1 linha de cards
        ensureSpace(14 + cardH);
        y += 4;
        pdf.setFont('helvetica','bold'); pdf.setFontSize(9); pdf.setTextColor(61,123,213);
        pdf.text('Visualização das Paredes', ML+3, y+4);
        y += 10;

        for (let ci = 0; ci < wallCardData.length; ci++) {
          const { title, subtitle, wall, wW, wH } = wallCardData[ci];
          const col = ci % colCount;

          // Nova linha: verifica espaço antes de começar a linha
          if (col === 0) {
            ensureSpace(cardH + 2);
          }

          const xPos = ML + col * (cardW + cardGap);

          // ── Card background + borda ──────────────────────────────────────
          pdf.setFillColor(248,250,252);
          pdf.setDrawColor(209,219,230);
          pdf.setLineWidth(0.3);
          pdf.roundedRect(xPos, y, cardW, cardH, 1.5, 1.5, 'FD');
          pdf.setLineWidth(0.2);

          // ── Header do card ───────────────────────────────────────────────
          pdf.setFillColor(239,246,255);
          pdf.setDrawColor(209,219,230);
          pdf.setLineWidth(0.2);
          // Topo arredondado manualmente (rect simples no topo)
          pdf.setFillColor(239,246,255);
          pdf.rect(xPos, y, cardW, headerH, 'F');

          // Ícone de grade (⠿) simulado com 3 pontinhos
          pdf.setFont('helvetica','normal'); pdf.setFontSize(6); pdf.setTextColor(156,163,175);
          pdf.text('::',  xPos+2.5, y+4.5);

          // Título
          pdf.setFont('helvetica','bold'); pdf.setFontSize(7); pdf.setTextColor(29,78,216);
          const titleLines = pdf.splitTextToSize(title, cardW - 14);
          pdf.text(titleLines[0], xPos+7, y+4.5);

          // Subtítulo (dimensões + área líquida)
          const doA2 = (wall.doors||[]).reduce((a,d)=>a+(parseFloat(d.width)||0)*(parseFloat(d.height)||0),0);
          const wiA2 = (wall.windows||[]).reduce((a,w2)=>a+(parseFloat(w2.width)||0)*(parseFloat(w2.height)||0),0);
          const onD2 = wall.wallpaperOnDoor||false;
          const onW2 = wall.wallpaperOnWindow||false;
          const net2 = wW*wH-(onD2?0:doA2)-(onW2?0:wiA2);
          const areaStr = net2>0 ? ` · ${(net2/10000).toFixed(2)} m²` : '';
          pdf.setFont('helvetica','normal'); pdf.setFontSize(6); pdf.setTextColor(107,114,128);
          pdf.text(`${wW} × ${wH} cm${areaStr}`, xPos+7, y+8.5);

          // Linha separadora header/desenho
          pdf.setDrawColor(209,219,230); pdf.setLineWidth(0.2);
          pdf.line(xPos, y+headerH, xPos+cardW, y+headerH);

          // ── Área de desenho da parede ────────────────────────────────────
          const drawY   = y + headerH + 2;
          const drawAreaW = cardW - 8;
          const drawAreaH = drawH - 4;
          const drawX   = xPos + (cardW - drawAreaW) / 2;

          // Bounding box real: considera aberturas que possam exceder a parede
          // Portas e janelas são posicionadas pela borda direita, então o ponto
          // mais à esquerda de cada abertura é: pxW - rightDistance - aperturaW
          // (pode ser negativo se rightDist > pxW, mas na prática não ocorre)
          // O que pode extravasar é a ALTURA: porta mais alta que a parede, ou
          // janela cuja posição (floorHeight + height) excede a altura da parede.
          let maxW = wW || 1;
          let maxH = wH || 1;
          (wall.doors||[]).forEach(door => {
            const dH = (parseFloat(door.height)||0);
            if (dH > maxH) maxH = dH;
            // largura da porta não pode exceder a parede (é desenhada dentro)
          });
          (wall.windows||[]).forEach(win => {
            const winTop = (parseFloat(win.floorHeight)||0) + (parseFloat(win.height)||0);
            if (winTop > maxH) maxH = winTop;
          });

          // Escala baseada no bounding box máximo — tudo cabe dentro
          const scaleX = drawAreaW / maxW;
          const scaleY = drawAreaH / maxH;
          const scale  = Math.min(scaleX, scaleY) * 0.88;

          // Parede desenhada proporcionalmente ao bounding box
          const pxW = wW * scale;
          const pxH = wH * scale;
          const pxX = drawX + (drawAreaW - pxW) / 2;
          const pxY = drawY + (drawAreaH - (maxH * scale)) / 2 + (maxH - wH) * scale;

          // Retângulo principal da parede
          pdf.setFillColor(219,234,254);
          pdf.setDrawColor(147,197,253);
          pdf.setLineWidth(0.4);
          pdf.rect(pxX, pxY, pxW, pxH, 'FD');
          pdf.setLineWidth(0.2);

          // Portas
          (wall.doors||[]).forEach((door, di) => {
            const dW   = (parseFloat(door.width)||0) * scale;
            const dH   = (parseFloat(door.height)||0) * scale;
            const dRight = (parseFloat(door.rightDistance)||0) * scale;
            const dX   = pxX + pxW - dRight - dW;
            const dY   = pxY + pxH - dH;
            pdf.setFillColor(253,224,204);
            pdf.setDrawColor(234,88,12);
            pdf.setLineWidth(0.3);
            pdf.rect(dX, dY, dW, dH, 'FD');
            pdf.setFont('helvetica','bold'); pdf.setFontSize(4.5); pdf.setTextColor(234,88,12);
            pdf.text(`P${di+1}`, dX + dW/2, dY + dH/2 + 1.5, {align:'center'});
            pdf.setLineWidth(0.2);
          });

          // Janelas
          (wall.windows||[]).forEach((win, wii) => {
            const winW  = (parseFloat(win.width)||0) * scale;
            const winH  = (parseFloat(win.height)||0) * scale;
            const winRight = (parseFloat(win.rightDistance)||0) * scale;
            const winFloor = (parseFloat(win.floorHeight)||0) * scale;
            const winX  = pxX + pxW - winRight - winW;
            const winY  = pxY + pxH - winFloor - winH;
            pdf.setFillColor(204,236,241);
            pdf.setDrawColor(8,145,178);
            pdf.setLineWidth(0.3);
            pdf.rect(winX, winY, winW, winH, 'FD');
            pdf.setFont('helvetica','bold'); pdf.setFontSize(4.5); pdf.setTextColor(8,145,178);
            pdf.text(`J${wii+1}`, winX + winW/2, winY + winH/2 + 1.5, {align:'center'});
            pdf.setLineWidth(0.2);
          });

          // Avança Y ao fechar linha ou no último card
          if (col === colCount - 1 || ci === wallCardData.length - 1) {
            y += cardH + cardGap;
          }
        }

        y += 2;
      }
    }

    // Separador entre itens
    ensureSpace(8);
    y += 2;
    hr([210,220,235]);
    y += 2;
  }

  // ── Footer em todas as páginas ───────────────────────────────────────────────
  const total = pdf.getNumberOfPages();
  for (let p=1; p<=total; p++) {
    pdf.setPage(p);
    pdf.setDrawColor(220,220,220); pdf.setLineWidth(0.25);
    pdf.line(ML, PH-10, PW-MR, PH-10);
    pdf.setLineWidth(0.2);
    pdf.setFont('helvetica','normal'); pdf.setFontSize(7); pdf.setTextColor(156,163,175);
    pdf.text(`Metrics — Gerado em ${today}`, ML, PH-6);
    pdf.text(`Página ${p} de ${total}`, PW-MR, PH-6, { align:'right' });
  }

  return pdf;
}

// ─── Component ────────────────────────────────────────────────────────────────
export const ExportPanel = ({ orderData, canExport }) => {
  const [isExporting, setIsExporting] = React.useState(false);

  const handleClick = async () => {
    if (!canExport) return;
    const errors = validateOrder(orderData);
    if (errors.length > 0) {
      toast.error(
        <div>
          <p className="font-semibold mb-1">Preencha os campos obrigatórios:</p>
          <ul className="text-xs space-y-0.5 mt-1">
            {errors.map((e,i) => <li key={i}>• {e}</li>)}
          </ul>
        </div>,
        { duration: 6000 }
      );
      return;
    }
    try {
      setIsExporting(true);
      toast.info('Gerando PDF…');
      const pdf = await buildPDF(orderData);
      const san = (s) => (s||'').trim().replace(/\s+/g,'_').replace(/[^a-zA-Z0-9_\-]/g,'');
      pdf.save(`Metrics_${san(orderData.orderNumber)||'SemNumero'}_${san(orderData.customerName)||'SemNome'}.pdf`);
      toast.success('PDF exportado com sucesso!');
    } catch(err) {
      console.error(err);
      toast.error('Erro ao exportar PDF. Tente novamente.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button
      variant="default"
      onClick={handleClick}
      disabled={isExporting}
      title={!canExport ? 'Preencha nome, número do pedido e adicione itens' : undefined}
      className={`gap-2 h-9 transition-all duration-200 font-medium ${
        canExport
          ? 'bg-primary text-white hover:bg-emerald-600 cursor-pointer shadow-sm'
          : 'bg-muted text-muted-foreground border border-dashed border-muted-foreground/30 opacity-50 cursor-not-allowed'
      }`}
    >
      <Download className="w-4 h-4 flex-shrink-0" />
      <span className="hidden sm:inline">{isExporting ? 'Exportando…' : 'Exportar PDF'}</span>
    </Button>
  );
};

export default ExportPanel;
