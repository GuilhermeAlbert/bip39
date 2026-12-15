export function parsePhrase(rows: string) {
  const words = rows
    .trim()
    .split("\n")
    .map((row) => {
      const [id, word] = row.split(" ");
      const index = Number(id);
      return { word, index, bits: index.toString(2).padStart(11, "0") };
    });
  const all = words.map((w) => w.bits).join("");
  const boundary = words.length / 3;
  return {
    words,
    entropy: all.slice(0, -boundary),
    checksum: all.slice(-boundary),
  };
}
export type Phrase = ReturnType<typeof parsePhrase>;
