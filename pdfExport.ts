export async function downloadAsPdf(
  htmlContent: string,
  documentTitle: string,
  projectName: string
): Promise<void> {
  const loadingId = 'pdf-gen-overlay';
  const contentId = 'pdf-temp-content';

  try {
    // 1. Create Loading Overlay
    const loadingEl = document.createElement('div');
    loadingEl.id = loadingId;
    loadingEl.style.cssText = `position:fixed; top:50%; left:50%; transform:translate(-50%,-50%); background:rgba(0,0,0,0.85); color:white; padding:2rem; border-radius:12px; z-index:9999; text-align:center;`;
    loadingEl.innerHTML = `<div>📄 Generating PDF...</div>`;
    document.body.appendChild(loadingEl);

    // 2. Create Hidden Content
    const contentDiv = document.createElement('div');
    contentDiv.id = contentId;
    contentDiv.innerHTML = htmlContent;
    contentDiv.style.cssText = `position:absolute; left:-9999px; top:0; width:800px; background:white; color:black;`;
    document.body.appendChild(contentDiv);

    const options = {
      margin: 10,
      filename: `${projectName.replace(/\s+/g, '_')}_${documentTitle}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    await html2pdf().set(options).from(contentDiv).save();
  } catch (error) {
    console.error('PDF Export Error:', error);
  } finally {
    // THIS IS THE FIX: Remove the trash from the page
    document.getElementById(loadingId)?.remove();
    document.getElementById(contentId)?.remove();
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
