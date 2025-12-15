
/**
 * Splits text into overlapping chunks.
 * Attempts to break on spaces near the limit to avoid splitting words.
 *
 * @param text The raw text to chunk.
 * @param maxChars Maximum characters per chunk (default 2500 ~ 500-600 tokens).
 * @param overlapChars Number of characters to overlap between chunks (default 300).
 */
export function chunkText(text: string, maxChars = 2500, overlapChars = 300): string[] {
  if (!text) return [];
  const cleanText = text.trim();
  if (cleanText.length === 0) return [];

  // If text is short, return it as a single chunk
  if (cleanText.length <= maxChars) {
    return [cleanText];
  }

  const chunks: string[] = [];
  let startIndex = 0;

  while (startIndex < cleanText.length) {
    let endIndex = startIndex + maxChars;

    // If we are not at the end of the text, try to find a natural break point
    if (endIndex < cleanText.length) {
      // Look for the last space within the last 15% of the chunk window
      // This prevents cutting words in half while keeping chunks relatively full
      const lookbackWindow = Math.floor(maxChars * 0.15);
      const lastSpaceIndex = cleanText.lastIndexOf(' ', endIndex);

      if (lastSpaceIndex > endIndex - lookbackWindow) {
        endIndex = lastSpaceIndex;
      }
    }

    const chunk = cleanText.slice(startIndex, endIndex).trim();
    if (chunk.length > 0) {
      chunks.push(chunk);
    }

    // Move start pointer for next chunk
    // If we reached the end, break
    if (endIndex >= cleanText.length) break;

    // Calculate next start index with overlap
    startIndex = endIndex - overlapChars;
    
    // Safety check: ensure we always move forward
    if (startIndex <= endIndex - maxChars) {
      startIndex = endIndex;
    }
  }

  return chunks;
}
