// GFRC Doc Gen — PDF Export Utility
// Uses html2pdf.js with proper async/await and error handling

import html2pdf from 'html2pdf.js';

export async function downloadAsPdf(
  htmlContent: string,
  documentTitle: string,
  projectName: string
): Promise<void> {
  try {
    // Show loading state
    const loadingEl = document.createElement('div');
    loadingEl.id = 'pdf-download-loading';
    loadingEl.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 24px 32px;
      border-radius: 8px;
      font-family: Arial, sans-serif;
      font-size: 14px;
      z-index: 9999;
      text-align: center;
    `;
    loadingEl.innerHTML = '<div style="margin-bottom: 12px;">📄 Generating PDF...</div><div style="font-size: 12px; opacity: 0.8;">Please wait</div>';
    document.body.appendChild(loadingEl);

    // Create content element
    const contentDiv = document.createElement('div');
    contentDiv.innerHTML = htmlContent;
    contentDiv.style.display = 'none';
    document.body.appendChild(contentDiv);

    // Generate filename
    const timestamp = new Date().toISOString().split('T')[0];
    const cleanTitle = documentTitle.replace(/\s+/g, '_').toLowerCase();
    const cleanProject = projectName.replace(/\s+/g, '_').toLowerCase();
    const filename = `${cleanTitle}_${cleanProject}_${timestamp}.pdf`;

    // PDF options
    const opt: any = {
      margin: [10, 10, 10, 10],
      filename: filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, allowTaint: true },
      jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
    };

    // Generate and save PDF
    await html2pdf().set(opt).from(contentDiv).save();

    // Remove loading indicator
    loadingEl.remove();
    contentDiv.remove();

    // Show success
    const successEl = document.createElement('div');
    successEl.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 24px 32px;
      border-radius: 8px;
      font-family: Arial, sans-serif;
      font-size: 14px;
      z-index: 9999;
      text-align: center;
    `;
    successEl.innerHTML = '<div style="margin-bottom: 8px;">✅ PDF Downloaded!</div><div style="font-size: 12px; opacity: 0.8;">Check your Downloads folder</div>';
    document.body.appendChild(successEl);
    setTimeout(() => successEl.remove(), 3000);

  } catch (error) {
    console.error('PDF generation failed:', error);

    // Remove loading indicator
    const loadingEl = document.getElementById('pdf-download-loading');
    if (loadingEl) loadingEl.remove();

    // Show error
    const errorEl = document.createElement('div');
    errorEl.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(0, 0, 0, 0.9);
      color: #ff6b6b;
      padding: 24px 32px;
      border-radius: 8px;
      font-family: Arial, sans-serif;
      font-size: 14px;
      z-index: 9999;
      text-align: center;
      max-width: 300px;
    `;
    errorEl.innerHTML = `
      <div style="margin-bottom: 8px;">❌ Download Failed</div>
      <div style="font-size: 12px; opacity: 0.8; margin-bottom: 12px;">${error instanceof Error ? error.message : 'Unknown error'}</div>
      <button onclick="this.parentElement.remove()" style="background: #ff6b6b; color: black; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-weight: bold;">Dismiss</button>
    `;
    document.body.appendChild(errorEl);
    setTimeout(() => errorEl.remove(), 5000);
  }
}

export async function copyToClipboard(htmlContent: string): Promise<void> {
  try {
    // Create a temporary element to get plain text
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlContent;
    const plainText = tempDiv.innerText;

    // Try modern clipboard API first
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(plainText);
      return;
    }

    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = plainText;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    textArea.style.top = '-9999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
  } catch (error) {
    console.error('Copy to clipboard failed:', error);
    throw new Error('Failed to copy to clipboard');
  }
}
