// Text matching shared by the pages that build a search index and the browser scripts that query it.

/** Lower case, no accents, no punctuation, one space between words: "Künneth, Node.js" gives "kunneth node js". */
export const plain = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+#]+/gu, ' ')
    .trim();

/** The distinct words of some texts, ready for matches(). */
export const wordIndex = (...texts: (string | null | undefined)[]): string =>
  [...new Set(plain(texts.filter(Boolean).join(' ')).split(' '))].join(' ');

export const queryWords = (query: string): string[] => plain(query).split(' ').filter(Boolean);

/** Every term starts a word of the index, in any order: "rag" finds "RAG" but not "storage". */
export const matches = (index: string, terms: string[]): boolean => {
  const padded = ` ${index}`;
  return terms.every((t) => padded.includes(` ${t}`));
};
