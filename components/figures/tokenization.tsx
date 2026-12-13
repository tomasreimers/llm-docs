import { Figure, ink } from './figure';

const TOKENS: Array<[string, number]> = [
  ['The', 464],
  [' un', 555],
  ['reason', 20080],
  ['able', 540],
  [' effectiveness', 26280],
  [' of', 286],
  [' token', 11241],
  ['ization', 2734],
];

// Group tokens into words: a token with a leading space starts a new word.
const WORDS: Array<Array<{ text: string; id: number; i: number }>> = [];
TOKENS.forEach(([text, id], i) => {
  if (i === 0 || text.startsWith(' ')) WORDS.push([]);
  WORDS[WORDS.length - 1].push({ text, id, i });
});

export function TokenizationFigure() {
  return (
    <Figure caption="A BPE tokenizer at work: common words survive whole, rarer ones split into reusable chunks. The model only ever sees the integer IDs.">
      <div className="flex flex-wrap items-end justify-center gap-y-3 font-mono text-sm">
        {WORDS.map((word, wi) => (
          // tokens of one word stay on one line, so a split word never wraps apart
          <div key={wi} className="flex flex-nowrap items-end gap-0.5">
            {word.map(({ text, id, i }) => (
              <div key={id} className="flex flex-col items-center">
                <span
                  className="whitespace-pre rounded-sm px-0.5 py-1"
                  style={{
                    background: ink(i % 2 === 0 ? 8 : 20),
                    boxShadow: `inset 0 -2px 0 ${ink(55)}`,
                  }}
                >
                  {text}
                </span>
                <span className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                  {id}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Figure>
  );
}
