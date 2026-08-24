export const EMPTY_DOCUMENT = { type: 'doc', content: [{ type: 'paragraph' }] };

export function isEditorDocument(value) {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value) && value.type === 'doc' && Array.isArray(value.content));
}

const textNode = (text) => text ? [{ type: 'text', text }] : undefined;
const paragraph = (text = '') => ({ type: 'paragraph', ...(textNode(text) ? { content: textNode(text) } : {}) });

export function textToDocument(text) {
  const blocks = text.replace(/\r\n/g, '\n').split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
  return { type: 'doc', content: blocks.length ? blocks.map((block) => paragraph(block)) : [paragraph()] };
}

export function markdownToDocument(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const content = [];
  let index = 0;
  const isSpecial = (line) => /^#{1,6}\s+/.test(line) || /^\s*[-*+]\s+/.test(line) || /^\s*\d+\.\s+/.test(line);
  while (index < lines.length) {
    if (!lines[index].trim()) { index += 1; continue; }
    const heading = lines[index].match(/^(#{1,6})\s+(.*)$/);
    if (heading) { content.push({ type: 'heading', attrs: { level: heading[1].length }, ...(textNode(heading[2].trim()) ? { content: textNode(heading[2].trim()) } : {}) }); index += 1; continue; }
    const bullet = lines[index].match(/^\s*[-*+]\s+(.*)$/);
    if (bullet) {
      const items = [];
      while (index < lines.length) { const match = lines[index].match(/^\s*[-*+]\s+(.*)$/); if (!match) break; items.push({ type: 'listItem', content: [paragraph(match[1].trim())] }); index += 1; }
      content.push({ type: 'bulletList', content: items }); continue;
    }
    const numbered = lines[index].match(/^\s*\d+\.\s+(.*)$/);
    if (numbered) {
      const items = [];
      while (index < lines.length) { const match = lines[index].match(/^\s*\d+\.\s+(.*)$/); if (!match) break; items.push({ type: 'listItem', content: [paragraph(match[1].trim())] }); index += 1; }
      content.push({ type: 'orderedList', content: items }); continue;
    }
    const paragraphLines = [];
    while (index < lines.length && lines[index].trim() && !isSpecial(lines[index])) { paragraphLines.push(lines[index].trim()); index += 1; }
    content.push(paragraph(paragraphLines.join(' ')));
  }
  return { type: 'doc', content: content.length ? content : [paragraph()] };
}
