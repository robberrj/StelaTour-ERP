// =============================================================================
// StelaTour ERP - PDF Engine
// Professional PDF generator with logo, headers, footers, tables, QR codes
// =============================================================================

import PDFDocument from 'pdfkit';
import * as QRCode from 'qrcode';
import { Writable } from 'stream';

// ---------- Types ----------

export interface PDFCompanyHeader {
  name: string;
  cnpj?: string;
  email?: string;
  phone?: string;
  address?: string;
  logoPath?: string;
}

export interface PDFTableColumn {
  header: string;
  key: string;
  width?: number;
  align?: 'left' | 'center' | 'right';
  format?: (value: any) => string;
}

export interface PDFDocumentOptions {
  title: string;
  subtitle?: string;
  documentNumber?: string;
  company: PDFCompanyHeader;
  clientName?: string;
  clientInfo?: string;
  pageSize?: 'A4' | 'Letter';
  orientation?: 'portrait' | 'landscape';
  qrContent?: string;
  footerText?: string;
}

export interface PDFTableOptions {
  columns: PDFTableColumn[];
  rows: Record<string, any>[];
  title?: string;
  showTotal?: boolean;
  totalKey?: string;
  totalLabel?: string;
}

// ---------- Colors / Fonts ----------

const COLORS = {
  primary: '#1976d2',
  secondary: '#dc004e',
  accent: '#ff9800',
  dark: '#212121',
  gray: '#757575',
  lightGray: '#e0e0e0',
  bgLight: '#f5f5f5',
  white: '#ffffff',
  success: '#2e7d32',
  error: '#d32f2f',
};

const FONTS = {
  title: 18,
  subtitle: 12,
  header: 10,
  body: 10,
  small: 8,
  tiny: 7,
};

// ---------- PDF Engine Class ----------

export class PDFEngine {
  private doc: PDFKit.PDFDocument;
  private options: PDFDocumentOptions;
  private pageNum = 1;
  private totalPages = 0;
  private buffers: Buffer[] = [];
  private pageWidth: number;
  private pageHeight: number;
  private margin = 50;

  constructor(options: PDFDocumentOptions) {
    this.options = options;
    this.doc = new PDFDocument({
      size: options.pageSize || 'A4',
      layout: options.orientation || 'portrait',
      margin: this.margin,
      info: {
        Title: options.title,
        Author: options.company.name,
        Subject: options.title,
      },
      autoFirstPage: true,
    });

    const pageSize = this.doc.page;
    this.pageWidth = pageSize.width;
    this.pageHeight = pageSize.height;

    // Collect buffer
    this.doc.on('data', (chunk: Buffer) => this.buffers.push(chunk));
  }

  // ---------- Public API ----------

  async generate(): Promise<Buffer> {
    await this.renderHeader();
    await this.renderBody();
    await this.renderFooter();
    this.doc.end();

    return new Promise((resolve, reject) => {
      this.doc.on('end', () => resolve(Buffer.concat(this.buffers)));
      this.doc.on('error', reject);
    });
  }

  pipe<T extends NodeJS.WritableStream>(stream: T): T {
    return this.doc.pipe(stream);
  }

  getDocument(): PDFKit.PDFDocument {
    return this.doc;
  }

  // ---------- Header ----------

  private async renderHeader(): Promise<void> {
    const { company, title, subtitle, documentNumber } = this.options;
    const startX = this.margin;
    const contentWidth = this.pageWidth - 2 * this.margin;
    let y = this.margin;

    // Logo
    if (company.logoPath) {
      try {
        this.doc.image(company.logoPath, startX, y, { width: 60, height: 60 });
      } catch (err) {
        // Ignore missing logo
      }
    }

    // Company info (right side of logo)
    const textX = company.logoPath ? startX + 70 : startX;
    this.doc
      .fontSize(FONTS.title)
      .fillColor(COLORS.primary)
      .font('Helvetica-Bold')
      .text(company.name, textX, y, { width: contentWidth - 70, align: 'left' });

    y += 22;
    this.doc
      .fontSize(FONTS.small)
      .fillColor(COLORS.gray)
      .font('Helvetica');

    if (company.cnpj) this.doc.text(`CNPJ: ${company.cnpj}`, textX, y);
    if (company.email) this.doc.text(company.email, textX);
    if (company.phone) this.doc.text(company.phone, textX);
    if (company.address) this.doc.text(company.address, textX);

    y = Math.max(y + 20, this.margin + 70);

    // Title
    this.doc.moveDown(1.5);
    this.doc
      .fontSize(FONTS.title)
      .fillColor(COLORS.dark)
      .font('Helvetica-Bold')
      .text(title, startX, this.doc.y, { width: contentWidth, align: 'center' });

    if (subtitle) {
      this.doc.moveDown(0.3);
      this.doc
        .fontSize(FONTS.subtitle)
        .fillColor(COLORS.gray)
        .font('Helvetica')
        .text(subtitle, startX, this.doc.y, { width: contentWidth, align: 'center' });
    }

    if (documentNumber) {
      this.doc.moveDown(0.3);
      this.doc
        .fontSize(FONTS.body)
        .fillColor(COLORS.primary)
        .font('Helvetica-Bold')
        .text(`Nº ${documentNumber}`, startX, this.doc.y, { width: contentWidth, align: 'right' });
    }

    // Divider
    this.doc.moveDown(1);
    const lineY = this.doc.y;
    this.doc
      .moveTo(startX, lineY)
      .lineTo(startX + contentWidth, lineY)
      .strokeColor(COLORS.primary)
      .lineWidth(2)
      .stroke();

    this.doc.moveDown(1);
  }

  // ---------- Body (override point) ----------

  protected async renderBody(): Promise<void> {
    // Override in subclasses, or use addSection/addTable/addParagraph
  }

  // ---------- Footer ----------

  private async renderFooter(): Promise<void> {
    const { footerText, qrContent, company } = this.options;
    const contentWidth = this.pageWidth - 2 * this.margin;

    // Add page numbers on each page
    const totalPages = this.doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      this.doc.goToPage(i);

      const footerY = this.pageHeight - this.margin + 10;
      const pageText = `Página ${i} de ${totalPages}`;

      this.doc
        .fontSize(FONTS.tiny)
        .fillColor(COLORS.gray)
        .font('Helvetica');

      if (footerText) {
        this.doc.text(footerText, this.margin, footerY, { width: contentWidth / 2, align: 'left' });
      }

      this.doc.text(pageText, this.margin, footerY, { width: contentWidth, align: 'right' });

      // Company line
      this.doc.text(
        `${company.name} - ${company.phone || ''}`,
        this.margin,
        footerY - 12,
        { width: contentWidth, align: 'center' }
      );
    }

    // QR Code on last page
    if (qrContent) {
      try {
        this.doc.goToPage(totalPages);
        const qrBuffer = await QRCode.toBuffer(qrContent, { width: 80, margin: 0 });
        const qrX = this.pageWidth - this.margin - 80;
        const qrY = this.pageHeight - this.margin - 100;
        this.doc.image(qrBuffer, qrX, qrY, { width: 80, height: 80 });
      } catch (err) {
        // Ignore QR errors
      }
    }
  }

  // ---------- Content helpers ----------

  addSection(title: string): void {
    this.doc.moveDown(0.5);
    this.doc
      .fontSize(FONTS.subtitle)
      .fillColor(COLORS.primary)
      .font('Helvetica-Bold')
      .text(title);
    this.doc.moveDown(0.3);
  }

  addParagraph(text: string, options?: { align?: 'left' | 'center' | 'right'; bold?: boolean }): void {
    const contentWidth = this.pageWidth - 2 * this.margin;
    this.doc
      .fontSize(FONTS.body)
      .fillColor(COLORS.dark)
      .font(options?.bold ? 'Helvetica-Bold' : 'Helvetica')
      .text(text, this.margin, this.doc.y, {
        width: contentWidth,
        align: options?.align || 'left',
      });
    this.doc.moveDown(0.3);
  }

  addKeyValue(key: string, value: string, inline = true): void {
    if (inline) {
      this.doc
        .fontSize(FONTS.body)
        .fillColor(COLORS.gray)
        .font('Helvetica-Bold')
        .text(`${key}: `, this.margin, this.doc.y, { continued: true });
      this.doc
        .fillColor(COLORS.dark)
        .font('Helvetica')
        .text(value);
    } else {
      this.doc
        .fontSize(FONTS.body)
        .fillColor(COLORS.gray)
        .font('Helvetica-Bold')
        .text(key);
      this.doc
        .fillColor(COLORS.dark)
        .font('Helvetica')
        .text(value);
    }
  }

  addTable(options: PDFTableOptions): void {
    const { columns, rows, title, showTotal, totalKey, totalLabel } = options;
    const contentWidth = this.pageWidth - 2 * this.margin;
    const startX = this.margin;

    if (title) this.addSection(title);

    // Table header background
    const headerY = this.doc.y;
    const headerHeight = 22;
    this.doc.rect(startX, headerY, contentWidth, headerHeight).fill(COLORS.primary);

    // Header text
    let x = startX + 6;
    for (const col of columns) {
      const width = col.width || Math.floor(contentWidth / columns.length);
      this.doc
        .fontSize(FONTS.header)
        .fillColor(COLORS.white)
        .font('Helvetica-Bold')
        .text(col.header, x, headerY + 6, { width: width - 12, align: col.align || 'left' });
      x += width;
    }

    this.doc.y = headerY + headerHeight;

    // Rows
    let rowIdx = 0;
    for (const row of rows) {
      // Check if we need a new page
      if (this.doc.y > this.pageHeight - this.margin - 40) {
        this.doc.addPage();
        // Re-draw header on new page
        const newHeaderY = this.doc.y;
        this.doc.rect(startX, newHeaderY, contentWidth, headerHeight).fill(COLORS.primary);
        let hx = startX + 6;
        for (const col of columns) {
          const width = col.width || Math.floor(contentWidth / columns.length);
          this.doc
            .fontSize(FONTS.header)
            .fillColor(COLORS.white)
            .font('Helvetica-Bold')
            .text(col.header, hx, newHeaderY + 6, { width: width - 12, align: col.align || 'left' });
          hx += width;
        }
        this.doc.y = newHeaderY + headerHeight;
      }

      const bgColor = rowIdx % 2 === 0 ? COLORS.white : COLORS.bgLight;
      const rowY = this.doc.y;
      const rowHeight = 20;

      this.doc.rect(startX, rowY, contentWidth, rowHeight).fill(bgColor);

      let rx = startX + 6;
      for (const col of columns) {
        const width = col.width || Math.floor(contentWidth / columns.length);
        const value = row[col.key];
        const displayValue = col.format ? col.format(value) : (value ?? '');
        this.doc
          .fontSize(FONTS.body)
          .fillColor(COLORS.dark)
          .font('Helvetica')
          .text(String(displayValue), rx, rowY + 5, { width: width - 12, align: col.align || 'left' });
        rx += width;
      }

      this.doc.y = rowY + rowHeight;
      rowIdx++;
    }

    // Total row
    if (showTotal && totalKey) {
      const total = rows.reduce((sum, r) => sum + (Number(r[totalKey]) || 0), 0);
      const totalY = this.doc.y;
      this.doc.rect(startX, totalY, contentWidth, 22).fill(COLORS.primary);

      this.doc
        .fontSize(FONTS.body)
        .fillColor(COLORS.white)
        .font('Helvetica-Bold')
        .text(
          `${totalLabel || 'TOTAL'}: ${typeof total === 'number' ? total.toFixed(2) : total}`,
          startX + 6,
          totalY + 6,
          { width: contentWidth - 12, align: 'right' }
        );
      this.doc.y = totalY + 22;
    }

    this.doc.moveDown(0.5);
  }

  addSpacer(lines = 1): void {
    this.doc.moveDown(lines);
  }

  addLine(): void {
    const contentWidth = this.pageWidth - 2 * this.margin;
    const y = this.doc.y;
    this.doc
      .moveTo(this.margin, y)
      .lineTo(this.margin + contentWidth, y)
      .strokeColor(COLORS.lightGray)
      .lineWidth(0.5)
      .stroke();
    this.doc.moveDown(0.5);
  }
}

// ---------- Pre-built generators ----------

export async function generateContract(data: {
  company: PDFCompanyHeader;
  clientName: string;
  clientInfo?: string;
  contractNumber: string;
  content: string;
  signatureLines?: { label: string; name: string }[];
  qrContent?: string;
}): Promise<Buffer> {
  const engine = new PDFEngine({
    title: 'CONTRATO DE PRESTAÇÃO DE SERVIÇOS',
    documentNumber: data.contractNumber,
    company: data.company,
    clientName: data.clientName,
    qrContent: data.qrContent,
  });

  const doc = engine.getDocument();
  doc.moveDown(1);

  // Client info
  engine.addSection('CONTRATANTE');
  engine.addKeyValue('Nome', data.clientName);
  if (data.clientInfo) engine.addParagraph(data.clientInfo);
  doc.moveDown(0.5);

  // Contract content
  engine.addSection('CLÁUSULAS');
  const paragraphs = data.content.split('\n\n');
  for (const p of paragraphs) {
    engine.addParagraph(p);
    doc.moveDown(0.3);
  }

  // Signatures
  if (data.signatureLines && data.signatureLines.length > 0) {
    doc.moveDown(2);
    for (const sig of data.signatureLines) {
      doc.moveDown(2);
      const contentWidth = (engine as any).pageWidth - 2 * (engine as any).margin;
      const centerX = (engine as any).margin + contentWidth / 2 - 100;
      doc
        .moveTo(centerX, doc.y)
        .lineTo(centerX + 200, doc.y)
        .strokeColor(COLORS.dark)
        .lineWidth(1)
        .stroke();
      doc.moveDown(0.3);
      doc.fontSize(9).font('Helvetica-Bold').text(sig.name, centerX, doc.y, { width: 200, align: 'center' });
      doc.fontSize(8).font('Helvetica').fillColor(COLORS.gray).text(sig.label, centerX, doc.y, { width: 200, align: 'center' });
      doc.moveDown(1);
    }
  }

  return engine.generate();
}

export async function generateQuote(data: {
  company: PDFCompanyHeader;
  clientName: string;
  quoteNumber: string;
  items: { description: string; quantity: number; unitPrice: number; total: number }[];
  subtotal: number;
  discount: number;
  total: number;
  validUntil?: string;
  notes?: string;
  qrContent?: string;
}): Promise<Buffer> {
  const engine = new PDFEngine({
    title: 'ORÇAMENTO',
    documentNumber: data.quoteNumber,
    company: data.company,
    clientName: data.clientName,
    qrContent: data.qrContent,
  });

  const doc = engine.getDocument();
  doc.moveDown(0.5);

  engine.addSection('CLIENTE');
  engine.addKeyValue('Nome', data.clientName);
  if (data.validUntil) engine.addKeyValue('Válido até', data.validUntil);
  doc.moveDown(0.5);

  engine.addTable({
    columns: [
      { header: 'Descrição', key: 'description', width: 220 },
      { header: 'Qtd', key: 'quantity', width: 50, align: 'center' },
      { header: 'Valor Unit.', key: 'unitPrice', width: 90, align: 'right', format: (v) => `R$ ${Number(v).toFixed(2)}` },
      { header: 'Total', key: 'total', width: 90, align: 'right', format: (v) => `R$ ${Number(v).toFixed(2)}` },
    ],
    rows: data.items,
    title: 'ITENS',
  });

  doc.moveDown(0.5);
  engine.addKeyValue('Subtotal', `R$ ${data.subtotal.toFixed(2)}`);
  engine.addKeyValue('Desconto', `R$ ${data.discount.toFixed(2)}`);
  doc.moveDown(0.3);
  engine.addParagraph(`TOTAL: R$ ${data.total.toFixed(2)}`, { bold: true, align: 'right' });

  if (data.notes) {
    doc.moveDown(1);
    engine.addSection('OBSERVAÇÕES');
    engine.addParagraph(data.notes);
  }

  return engine.generate();
}

export async function generateReceipt(data: {
  company: PDFCompanyHeader;
  clientName: string;
  receiptNumber: string;
  amount: number;
  paymentMethod: string;
  date: string;
  description?: string;
  qrContent?: string;
}): Promise<Buffer> {
  const engine = new PDFEngine({
    title: 'RECIBO DE PAGAMENTO',
    documentNumber: data.receiptNumber,
    company: data.company,
    clientName: data.clientName,
    qrContent: data.qrContent,
  });

  const doc = engine.getDocument();
  doc.moveDown(1);

  engine.addSection('DADOS DO PAGAMENTO');
  engine.addKeyValue('Recebido de', data.clientName);
  engine.addKeyValue('Valor', `R$ ${data.amount.toFixed(2)}`);
  engine.addKeyValue('Forma de pagamento', data.paymentMethod);
  engine.addKeyValue('Data', data.date);
  if (data.description) {
    doc.moveDown(0.5);
    engine.addParagraph(`Referente a: ${data.description}`);
  }

  doc.moveDown(2);
  const contentWidth = (engine as any).pageWidth - 2 * (engine as any).margin;
  const centerX = (engine as any).margin + contentWidth / 2 - 100;
  doc.moveDown(2);
  doc
    .moveTo(centerX, doc.y)
    .lineTo(centerX + 200, doc.y)
    .strokeColor(COLORS.dark)
    .lineWidth(1)
    .stroke();
  doc.moveDown(0.3);
  doc
    .fontSize(9)
    .font('Helvetica-Bold')
    .fillColor(COLORS.dark)
    .text(data.company.name, centerX, doc.y, { width: 200, align: 'center' });

  return engine.generate();
}

export async function generateReport(data: {
  company: PDFCompanyHeader;
  title: string;
  subtitle?: string;
  sections: {
    title: string;
    columns: PDFTableColumn[];
    rows: Record<string, any>[];
    showTotal?: boolean;
    totalKey?: string;
    totalLabel?: string;
  }[];
  footerText?: string;
}): Promise<Buffer> {
  const engine = new PDFEngine({
    title: data.title,
    subtitle: data.subtitle,
    company: data.company,
    footerText: data.footerText,
  });

  const doc = engine.getDocument();
  doc.moveDown(0.5);

  for (const section of data.sections) {
    engine.addTable({
      columns: section.columns,
      rows: section.rows,
      title: section.title,
      showTotal: section.showTotal,
      totalKey: section.totalKey,
      totalLabel: section.totalLabel,
    });
    doc.moveDown(1);
  }

  return engine.generate();
}

export default PDFEngine;
