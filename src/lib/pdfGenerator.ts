import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ReceiptData {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  serviceName: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  pickupDate?: string;
  notes?: string;
  shopName?: string;
  shopAddress?: string;
  shopPhone?: string;
}

export function generateReceipt(data: ReceiptData): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [80, 200], // Receipt paper size
  });

  const pageWidth = 80;
  const margin = 5;
  let yPos = 10;

  // Header
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(data.shopName || 'LaundryPro', pageWidth / 2, yPos, { align: 'center' });
  yPos += 5;

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  if (data.shopAddress) {
    doc.text(data.shopAddress, pageWidth / 2, yPos, { align: 'center' });
    yPos += 4;
  }
  if (data.shopPhone) {
    doc.text(`Tel: ${data.shopPhone}`, pageWidth / 2, yPos, { align: 'center' });
    yPos += 4;
  }

  // Divider
  yPos += 2;
  doc.setLineWidth(0.1);
  doc.line(margin, yPos, pageWidth - margin, yPos);
  yPos += 5;

  // Order Info
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('RECEIPT', pageWidth / 2, yPos, { align: 'center' });
  yPos += 6;

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Order: ${data.orderNumber}`, margin, yPos);
  yPos += 4;
  doc.text(`Date: ${new Date(data.createdAt).toLocaleDateString('en-NG')}`, margin, yPos);
  yPos += 4;
  doc.text(`Time: ${new Date(data.createdAt).toLocaleTimeString('en-NG')}`, margin, yPos);
  yPos += 6;

  // Customer Info
  doc.setFont('helvetica', 'bold');
  doc.text('Customer:', margin, yPos);
  yPos += 4;
  doc.setFont('helvetica', 'normal');
  doc.text(data.customerName, margin, yPos);
  yPos += 4;
  doc.text(data.customerPhone, margin, yPos);
  yPos += 6;

  // Divider
  doc.line(margin, yPos, pageWidth - margin, yPos);
  yPos += 5;

  // Service
  doc.setFont('helvetica', 'bold');
  doc.text('Service:', margin, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(data.serviceName, margin + 20, yPos);
  yPos += 6;

  // Items Table
  if (data.items && data.items.length > 0) {
    autoTable(doc, {
      startY: yPos,
      head: [['Item', 'Qty', 'Price']],
      body: data.items.map(item => [
        item.name,
        item.quantity.toString(),
        `₦${item.price.toLocaleString()}`
      ]),
      theme: 'plain',
      styles: {
        fontSize: 7,
        cellPadding: 1,
      },
      headStyles: {
        fontStyle: 'bold',
      },
      columnStyles: {
        0: { cellWidth: 35 },
        1: { cellWidth: 15, halign: 'center' },
        2: { cellWidth: 20, halign: 'right' },
      },
      margin: { left: margin, right: margin },
    });
    yPos = (doc as any).lastAutoTable.finalY + 5;
  }

  // Divider
  doc.line(margin, yPos, pageWidth - margin, yPos);
  yPos += 5;

  // Total
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL:', margin, yPos);
  doc.text(`₦${data.totalAmount.toLocaleString()}`, pageWidth - margin, yPos, { align: 'right' });
  yPos += 6;

  // Status
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Status: ${data.status.toUpperCase()}`, margin, yPos);
  yPos += 4;

  if (data.pickupDate) {
    doc.text(`Pickup: ${new Date(data.pickupDate).toLocaleDateString('en-NG')}`, margin, yPos);
    yPos += 4;
  }

  // Notes
  if (data.notes) {
    yPos += 2;
    doc.text(`Notes: ${data.notes}`, margin, yPos, { maxWidth: pageWidth - (margin * 2) });
    yPos += 6;
  }

  // Footer
  yPos += 5;
  doc.line(margin, yPos, pageWidth - margin, yPos);
  yPos += 5;
  doc.setFontSize(7);
  doc.text('Thank you for your business!', pageWidth / 2, yPos, { align: 'center' });
  yPos += 4;
  doc.text('Please keep this receipt for pickup.', pageWidth / 2, yPos, { align: 'center' });

  // Save the PDF
  doc.save(`receipt-${data.orderNumber}.pdf`);
}

export function generateInvoice(data: ReceiptData): void {
  const doc = new jsPDF();
  
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let yPos = 20;

  // Header
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(13, 148, 136); // Primary color
  doc.text(data.shopName || 'LaundryPro', margin, yPos);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  yPos += 8;
  if (data.shopAddress) {
    doc.text(data.shopAddress, margin, yPos);
    yPos += 5;
  }
  if (data.shopPhone) {
    doc.text(`Phone: ${data.shopPhone}`, margin, yPos);
    yPos += 5;
  }

  // Invoice title
  yPos += 10;
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.text('INVOICE', pageWidth - margin, yPos, { align: 'right' });
  
  yPos += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Invoice #: ${data.orderNumber}`, pageWidth - margin, yPos, { align: 'right' });
  yPos += 5;
  doc.text(`Date: ${new Date(data.createdAt).toLocaleDateString('en-NG')}`, pageWidth - margin, yPos, { align: 'right' });

  // Customer details
  yPos += 15;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Bill To:', margin, yPos);
  yPos += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(data.customerName, margin, yPos);
  yPos += 5;
  doc.text(data.customerPhone, margin, yPos);

  // Items table
  yPos += 15;
  autoTable(doc, {
    startY: yPos,
    head: [['Description', 'Service', 'Qty', 'Unit Price', 'Amount']],
    body: data.items.length > 0 
      ? data.items.map(item => [
          item.name,
          data.serviceName,
          item.quantity.toString(),
          `₦${item.price.toLocaleString()}`,
          `₦${(item.quantity * item.price).toLocaleString()}`
        ])
      : [[data.serviceName, data.serviceName, '1', `₦${data.totalAmount.toLocaleString()}`, `₦${data.totalAmount.toLocaleString()}`]],
    theme: 'striped',
    headStyles: {
      fillColor: [13, 148, 136],
      textColor: 255,
      fontStyle: 'bold',
    },
    styles: {
      fontSize: 9,
      cellPadding: 5,
    },
    columnStyles: {
      0: { cellWidth: 50 },
      1: { cellWidth: 40 },
      2: { cellWidth: 20, halign: 'center' },
      3: { cellWidth: 35, halign: 'right' },
      4: { cellWidth: 35, halign: 'right' },
    },
    margin: { left: margin, right: margin },
  });

  yPos = (doc as any).lastAutoTable.finalY + 10;

  // Total
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  const totalText = `Total: ₦${data.totalAmount.toLocaleString()}`;
  doc.text(totalText, pageWidth - margin, yPos, { align: 'right' });

  // Status and pickup
  yPos += 15;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Status: ${data.status.charAt(0).toUpperCase() + data.status.slice(1)}`, margin, yPos);
  if (data.pickupDate) {
    yPos += 5;
    doc.text(`Expected Pickup: ${new Date(data.pickupDate).toLocaleDateString('en-NG')}`, margin, yPos);
  }

  // Notes
  if (data.notes) {
    yPos += 10;
    doc.setFont('helvetica', 'bold');
    doc.text('Notes:', margin, yPos);
    yPos += 5;
    doc.setFont('helvetica', 'normal');
    doc.text(data.notes, margin, yPos, { maxWidth: pageWidth - (margin * 2) });
  }

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 20;
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text('Thank you for choosing our services!', pageWidth / 2, footerY, { align: 'center' });

  // Save
  doc.save(`invoice-${data.orderNumber}.pdf`);
}
