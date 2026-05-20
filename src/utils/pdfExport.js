const DATE = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })

function addHeader(doc, subtitle) {
  const pageW = doc.internal.pageSize.getWidth()
  doc.setFillColor(11, 17, 32)
  doc.rect(0, 0, pageW, 20, 'F')
  doc.setFillColor(201, 168, 76)
  doc.rect(0, 20, pageW, 1, 'F')

  doc.setTextColor(201, 168, 76)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('PRISMINVEST', 14, 13)

  if (subtitle) {
    doc.setTextColor(138, 157, 192)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.text(subtitle, 14 + 36, 13)
  }

  doc.setTextColor(74, 94, 128)
  doc.setFontSize(8)
  doc.text(DATE, pageW - 14, 13, { align: 'right' })
}

export function exportChatToPDF(question, content) {
  const { jsPDF } = window.jspdf
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageW = doc.internal.pageSize.getWidth()
  const pageH = doc.internal.pageSize.getHeight()
  const margin = 14
  const contentW = pageW - margin * 2
  let y = 30

  addHeader(doc, 'Portfolio Intelligence')

  // Question block
  if (question) {
    doc.setFillColor(28, 43, 71)
    doc.roundedRect(margin, y, contentW, 10, 1, 1, 'F')
    doc.setTextColor(138, 157, 192)
    doc.setFontSize(7)
    doc.setFont('helvetica', 'bold')
    doc.text('QUERY', margin + 3, y + 4)
    doc.setTextColor(240, 244, 255)
    doc.setFont('helvetica', 'normal')
    const qLines = doc.splitTextToSize(question, contentW - 6)
    doc.text(qLines, margin + 3, y + 8)
    y += 10 + qLines.length * 4 + 6
  }

  // Gold left bar marker
  doc.setFillColor(201, 168, 76)
  doc.rect(margin, y, 2, 4, 'F')

  doc.setTextColor(201, 168, 76)
  doc.setFontSize(7)
  doc.setFont('helvetica', 'bold')
  doc.text('ANALYSIS', margin + 5, y + 3)
  y += 8

  // Content — parse line by line
  const lines = content.split('\n')
  doc.setFont('helvetica', 'normal')

  for (const raw of lines) {
    if (y > pageH - 20) {
      doc.addPage()
      addHeader(doc, 'Portfolio Intelligence')
      y = 30
    }

    const line = raw.trim()
    if (!line) { y += 3; continue }

    const isBold = line.startsWith('**') && line.endsWith('**')
    const isBullet = line.startsWith('•') || line.startsWith('-')
    const isHeader = line.match(/^#{1,3}\s/)

    if (isHeader) {
      const clean = line.replace(/^#+\s*/, '')
      doc.setFillColor(201, 168, 76)
      doc.rect(margin, y, contentW, 0.4, 'F')
      y += 3
      doc.setTextColor(201, 168, 76)
      doc.setFontSize(8)
      doc.setFont('helvetica', 'bold')
      doc.text(clean.toUpperCase(), margin, y)
      y += 6
    } else if (isBullet) {
      const clean = line.replace(/^[•\-]\s*/, '')
      doc.setTextColor(74, 94, 128)
      doc.setFontSize(9)
      doc.text('•', margin + 2, y)
      doc.setTextColor(50, 50, 50)
      const wrapped = doc.splitTextToSize(clean, contentW - 10)
      doc.text(wrapped, margin + 7, y)
      y += wrapped.length * 4.5 + 1
    } else {
      const clean = isBold ? line.replace(/\*\*/g, '') : line
      doc.setTextColor(isBold ? 11 : 50, isBold ? 17 : 50, isBold ? 32 : 50)
      doc.setFontSize(9)
      doc.setFont('helvetica', isBold ? 'bold' : 'normal')
      const wrapped = doc.splitTextToSize(clean, contentW)
      doc.text(wrapped, margin, y)
      y += wrapped.length * 4.5 + 1
    }
  }

  // Footer
  doc.setFillColor(240, 244, 255)
  doc.rect(0, pageH - 8, pageW, 8, 'F')
  doc.setTextColor(138, 157, 192)
  doc.setFontSize(7)
  doc.setFont('helvetica', 'normal')
  doc.text('Prisminvest SA — Confidential', margin, pageH - 3)
  doc.text(DATE, pageW - margin, pageH - 3, { align: 'right' })

  const filename = `prisminvest-analysis-${Date.now()}.pdf`
  doc.save(filename)
  return filename
}

export async function exportCardToPDF(elementId, fundName) {
  const html2canvas = window.html2canvas
  const { jsPDF } = window.jspdf

  const element = document.getElementById(elementId)
  if (!element) return

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: '#131E35',
  })

  const pageW = 210
  const imgH = (canvas.height * pageW) / canvas.width
  const pageH = Math.max(297, imgH + 10)

  const doc = new jsPDF({ unit: 'mm', format: [pageW, pageH] })
  doc.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pageW, imgH)

  const filename = `prisminvest-review-${(fundName || 'fund').replace(/\s+/g, '-').toLowerCase()}-${Date.now()}.pdf`
  doc.save(filename)
  return filename
}
