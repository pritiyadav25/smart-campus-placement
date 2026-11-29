// Reads resume text in the browser. Nothing is uploaded anywhere.
export const MAX_BYTES = 2 * 1024 * 1024;

export async function readResume(file) {
  if (file.size > MAX_BYTES) throw new Error('File is larger than 2 MB.');
  const ext = file.name.split('.').pop().toLowerCase();

  if (ext === 'txt') return file.text();

  if (ext === 'docx') {
    const mammoth = await import('mammoth');
    const result = await (mammoth.default || mammoth).extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return result.value;
  }

  if (ext === 'pdf') {
    const pdfjs = await import('pdfjs-dist');
    const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    const pages = [];
    for (let n = 1; n <= Math.min(doc.numPages, 5); n += 1) {
      const content = await (await doc.getPage(n)).getTextContent();
      pages.push(content.items.map((item) => item.str + (item.hasEOL ? '\n' : ' ')).join(''));
    }
    return pages.join('\n');
  }

  throw new Error('Use a PDF, DOCX or TXT file.');
}
