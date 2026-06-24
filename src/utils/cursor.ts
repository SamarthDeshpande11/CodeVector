export interface CursorData {
  updated_at: string; // ISO date string
  id: number;
}

/**
 * Encodes cursor data into a base64 string
 */
export function encodeCursor(data: CursorData): string {
  const jsonStr = JSON.stringify(data);
  return Buffer.from(jsonStr).toString('base64');
}

/**
 * Decodes a base64 string into cursor data.
 * Returns null if the cursor is invalid.
 */
export function decodeCursor(cursorStr: string): CursorData | null {
  try {
    const jsonStr = Buffer.from(cursorStr, 'base64').toString('utf-8');
    const parsed = JSON.parse(jsonStr);
    
    if (
      parsed &&
      typeof parsed.updated_at === 'string' &&
      typeof parsed.id === 'number' &&
      !isNaN(Date.parse(parsed.updated_at))
    ) {
      return {
        updated_at: parsed.updated_at,
        id: parsed.id,
      };
    }
    return null;
  } catch (error) {
    return null;
  }
}
