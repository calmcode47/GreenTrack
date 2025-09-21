import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface CarbonFootprintData {
  breakdown: {
    total: number;
    car: number;
    bus: number;
    train: number;
    flight: number;
    electricity: number;
    meat: number;
  };
  recommendations?: Array<{
    title: string;
    reason: string;
    estimated_saving_kg: number;
  }>;
}

export const generateCarbonFootprintPDF = async (
  data: CarbonFootprintData,
  userName: string = 'User'
): Promise<void> => {
  try {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);

    // Set up colors
    const primaryColor = '#10B981'; // Emerald
    const secondaryColor = '#059669'; // Darker emerald
    const textColor = '#374151'; // Gray-700
    const lightGray = '#F3F4F6'; // Gray-100

    // Helper function to add text with proper wrapping
    const addText = (text: string, x: number, y: number, options: any = {}) => {
      const { fontSize = 12, color = textColor, align = 'left', maxWidth = contentWidth } = options;
      doc.setFontSize(fontSize);
      doc.setTextColor(color);
      
      if (align === 'center') {
        doc.text(text, x + (maxWidth / 2), y, { align: 'center' });
      } else {
        const lines = doc.splitTextToSize(text, maxWidth);
        doc.text(lines, x, y);
        return y + (lines.length * (fontSize * 0.4));
      }
    };

    // Helper function to draw a line
    const drawLine = (x1: number, y1: number, x2: number, y2: number, color: string = primaryColor) => {
      doc.setDrawColor(color);
      doc.setLineWidth(0.5);
      doc.line(x1, y1, x2, y2);
    };

    // Helper function to draw a rectangle
    const drawRect = (x: number, y: number, width: number, height: number, color: string = lightGray) => {
      doc.setFillColor(color);
      doc.rect(x, y, width, height, 'F');
    };

    let currentY = margin;

    // Header
    drawRect(margin, currentY, contentWidth, 30, primaryColor);
    addText('GreenTrack Carbon Footprint Report', margin + 10, currentY + 20, {
      fontSize: 20,
      color: '#FFFFFF',
      align: 'center'
    });
    currentY += 40;

    // User info
    addText(`Generated for: ${userName}`, margin, currentY, { fontSize: 14, color: textColor });
    addText(`Date: ${new Date().toLocaleDateString()}`, margin, currentY + 10, { fontSize: 12, color: textColor });
    currentY += 30;

    // Summary section
    addText('Carbon Footprint Summary', margin, currentY, { fontSize: 16, color: primaryColor });
    currentY += 10;
    drawLine(margin, currentY, margin + 100, currentY, primaryColor);
    currentY += 15;

    // Total emissions
    drawRect(margin, currentY, contentWidth, 25, lightGray);
    addText('Total Weekly Carbon Footprint', margin + 10, currentY + 8, { fontSize: 14, color: textColor });
    addText(`${data.breakdown.total.toFixed(1)} kg CO₂`, margin + 10, currentY + 18, { 
      fontSize: 18, 
      color: primaryColor,
      fontWeight: 'bold'
    });
    currentY += 35;

    // Breakdown section
    addText('Emission Breakdown by Category', margin, currentY, { fontSize: 16, color: primaryColor });
    currentY += 10;
    drawLine(margin, currentY, margin + 150, currentY, primaryColor);
    currentY += 15;

    // Transportation
    const transportTotal = data.breakdown.car + data.breakdown.bus + data.breakdown.train + data.breakdown.flight;
    addText('Transportation', margin, currentY, { fontSize: 14, color: textColor });
    addText(`${transportTotal.toFixed(1)} kg CO₂`, pageWidth - margin - 50, currentY, { fontSize: 14, color: textColor });
    currentY += 8;

    addText(`  • Car: ${data.breakdown.car.toFixed(1)} kg CO₂`, margin + 10, currentY, { fontSize: 12, color: textColor });
    currentY += 6;
    addText(`  • Bus: ${data.breakdown.bus.toFixed(1)} kg CO₂`, margin + 10, currentY, { fontSize: 12, color: textColor });
    currentY += 6;
    addText(`  • Train: ${data.breakdown.train.toFixed(1)} kg CO₂`, margin + 10, currentY, { fontSize: 12, color: textColor });
    currentY += 6;
    addText(`  • Flight: ${data.breakdown.flight.toFixed(1)} kg CO₂`, margin + 10, currentY, { fontSize: 12, color: textColor });
    currentY += 15;

    // Energy
    addText('Energy Usage', margin, currentY, { fontSize: 14, color: textColor });
    addText(`${data.breakdown.electricity.toFixed(1)} kg CO₂`, pageWidth - margin - 50, currentY, { fontSize: 14, color: textColor });
    currentY += 15;

    // Food
    addText('Food Consumption', margin, currentY, { fontSize: 14, color: textColor });
    addText(`${data.breakdown.meat.toFixed(1)} kg CO₂`, pageWidth - margin - 50, currentY, { fontSize: 14, color: textColor });
    currentY += 20;

    // Recommendations section
    if (data.recommendations && data.recommendations.length > 0) {
      addText('Recommendations for Improvement', margin, currentY, { fontSize: 16, color: primaryColor });
      currentY += 10;
      drawLine(margin, currentY, margin + 180, currentY, primaryColor);
      currentY += 15;

      data.recommendations.forEach((rec, index) => {
        if (currentY > pageHeight - 40) {
          doc.addPage();
          currentY = margin;
        }

        drawRect(margin, currentY, contentWidth, 30, lightGray);
        addText(`${index + 1}. ${rec.title}`, margin + 10, currentY + 8, { fontSize: 12, color: textColor });
        addText(`Potential savings: ${rec.estimated_saving_kg} kg CO₂`, margin + 10, currentY + 18, { 
          fontSize: 10, 
          color: primaryColor 
        });
        currentY += 35;

        // Add reason if it fits
        const reasonLines = doc.splitTextToSize(rec.reason, contentWidth - 20);
        if (currentY + (reasonLines.length * 4) < pageHeight - 20) {
          addText(rec.reason, margin + 10, currentY, { fontSize: 10, color: textColor });
          currentY += (reasonLines.length * 4) + 10;
        }
      });
    }

    // Footer
    currentY = pageHeight - 30;
    drawLine(margin, currentY, pageWidth - margin, currentY, primaryColor);
    addText('Generated by GreenTrack - Your Sustainability Partner', margin, currentY + 10, {
      fontSize: 10,
      color: textColor,
      align: 'center'
    });

    // Save the PDF
    const fileName = `carbon-footprint-report-${userName.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);

  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Failed to generate PDF report. Please try again.');
  }
};

export const generatePDFFromElement = async (
  elementId: string,
  fileName: string = 'carbon-footprint-report.pdf'
): Promise<void> => {
  try {
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error('Element not found for PDF generation');
    }

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff'
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgWidth = 210;
    const pageHeight = 295;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;

    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(fileName);
  } catch (error) {
    console.error('Error generating PDF from element:', error);
    throw new Error('Failed to generate PDF from element. Please try again.');
  }
};
