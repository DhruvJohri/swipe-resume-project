import mammoth from 'mammoth';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';

// Ensure pdf.js worker is defined to avoid workerSrc error
try {
  if (!GlobalWorkerOptions.workerSrc) {
    GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
  }
} catch (_) {}

export const resumeParser = {
  async parseResume(file) {
    try {
      let text = '';

      // Always get the ArrayBuffer once
      const arrayBuffer = await file.arrayBuffer();
      const name = (file.name || '').toLowerCase();
      const mime = file.type || '';

      // Heuristic PDF detection: MIME, extension, or magic header
      const isPdfByMime = mime === 'application/pdf';
      const isPdfByExt = name.endsWith('.pdf');
      const header = new TextDecoder().decode(new Uint8Array(arrayBuffer.slice(0, 8)));
      const isPdfByMagic = header.includes('%PDF-');

      // Heuristic DOCX detection: MIME or extension
      const isDocxByMime = mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      const isDocxByExt = name.endsWith('.docx');

      if (isPdfByMime || isPdfByExt || isPdfByMagic) {
        const typedArray = new Uint8Array(arrayBuffer);
        const pdf = await getDocument({ data: typedArray, useWorker: false }).promise;
        let fullText = '';
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          const page = await pdf.getPage(pageNum);
          const content = await page.getTextContent();
          const pageText = content.items.map(item => item.str).join(' ');
          fullText += '\n' + pageText;
        }
        text = fullText;
      } else if (isDocxByMime || isDocxByExt) {
        const result = await mammoth.extractRawText({ arrayBuffer });
        text = result.value;
      } else {
        throw new Error('Unsupported file format. Please upload a PDF or DOCX file.');
      }

      return this.extractFields(text);
    } catch (error) {
      throw new Error('Failed to parse resume: ' + error.message);
    }
  },

  extractFields(text) {
    const fields = {
      name: null,
      email: null,
      phone: null,
    };

    // Extract email
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const emailMatch = text.match(emailRegex);
    if (emailMatch) {
      fields.email = emailMatch[0];
    }

    // Extract phone
    const phoneRegex =
      /[\+]?[1-9]?[\-\.\s]?\(?[0-9]{3}\)?[\-\.\s]?[0-9]{3}[\-\.\s]?[0-9]{4}/g;
    const phoneMatch = text.match(phoneRegex);
    if (phoneMatch) {
      fields.phone = phoneMatch[0];
    }

    // Extract name (simple heuristic - first two words that are capitalized)
    const lines = text.split('\n').filter((line) => line.trim().length > 0);
    for (const line of lines) {
      const words = line.trim().split(/\s+/);
      if (
        words.length >= 2 &&
        words[0].match(/^[A-Z][a-z]+$/) &&
        words[1].match(/^[A-Z][a-z]+$/)
      ) {
        fields.name = `${words[0]} ${words[1]}`;
        break;
      }
    }

    return fields;
  },
};