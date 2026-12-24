// Text matching shared by the pages that build a search index and the browser scripts that query it.

/**
 * Lower case, no accents, no punctuation, one space between words: "Künneth, Node.js" gives "kunneth node js".
 * Single letters around a slash are one word, "I/O" gives "io": as "i" and "o" they would match almost any text.
 */
export const plain = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/(?<![\p{L}\p{N}])(\p{L})\/(?=\p{L}(?![\p{L}\p{N}]))/gu, '$1')
    .replace(/[^\p{L}\p{N}+#]+/gu, ' ')
    .trim();

/**
 * The distinct words of some texts, ready for matches(). A word that only starts another one is left out ("agent"
 * next to "agents"): matches() finds it anyway, and the index is most of the weight of the pages that carry it.
 */
export const wordIndex = (...texts: (string | null | undefined)[]): string => {
  const words = [...new Set(plain(texts.filter(Boolean).join(' ')).split(' '))].sort();
  return words.filter((w, i) => !words[i + 1]?.startsWith(w)).join(' ');
};

export const queryWords = (query: string): string[] => plain(query).split(' ').filter(Boolean);

/** Every term starts a word of the index, in any order: "rag" finds "RAG" but not "storage". */
export const matches = (index: string, terms: string[]): boolean => {
  const padded = ` ${index}`;
  return terms.every((t) => padded.includes(` ${t}`));
};
