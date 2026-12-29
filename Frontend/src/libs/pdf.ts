import html2canvas from "html2canvas"
import jsPdf from "jspdf"

const PAGE_WIDTH = 300
const MARGIN = 20

/** Saves the element as a PDF with one page that fits its height. */
export const saveAsPdf = async (element: HTMLElement, fileName: string): Promise<void> => {
  const canvas = await html2canvas(element, { scale: 3 })
  const height = (canvas.height * PAGE_WIDTH) / canvas.width
  const pdf = new jsPdf({ orientation: "p", unit: "mm", format: [PAGE_WIDTH + MARGIN, height + MARGIN], compress: true })
  pdf.addImage(canvas.toDataURL("image/png"), "PNG", 8, 5, PAGE_WIDTH, height, undefined, "FAST")
  pdf.save(fileName)
}
