/**
 * Remove seller references from public product descriptions.
 * URLs are kept intact because legacy addresses may still be useful.
 */
export function cleanProductDescription(description: string): string {
  return description.split(/(https?:\/\/[^\s<>"']+)/gi).map((part, index) => {
    if (index % 2 === 1) return part;
    return part
      .replace(/(?:компания\s+)?(?:АО\s*)?[«"„]*\s*ЛЛС\s*[»"]*[^.!?]*(?:[.!?](?=\s|$)|$)/giu, (match) => {
        // Avoid losing a long technical paragraph if sentence boundaries are missing.
        if (match.length > 350) return match.replace(/(?:АО\s*)?[«"„]*ЛЛС[»"]*/giu, "");
        return "";
      })
      .replace(/(?:АО\s*)?[«"„]*ЛЛС[»"]*/giu, "");
  }).join("").trim();
}
