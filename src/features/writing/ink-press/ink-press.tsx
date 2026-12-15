import article from "./article.json";
import { Chart, type Panel } from "./charts";
import { Hero } from "./hero";
import { Replay } from "./replay";

type Block =
  | { kind: "paragraph"; html: string }
  | { kind: "heading"; level: number; html: string }
  | { kind: "figure"; caption: string; chart: Panel[] }
  | { kind: "list"; numbered: boolean; items: string[]; ids: string[] | null }
  | { kind: "table"; caption: string; head: string[]; rows: string[][] };

const blocks = article.blocks as unknown as Block[];

// A cell that holds only a number, a change between two numbers or a share is set flush right.
const NUMERIC = /^[~$]?[\d.,]+%?(\s*→\s*[~$]?[\d.,]+%?)?$|^—$/;

// The article is our own markup from the build; outside links open in a new tab.
const html = (markup: string) => ({
  dangerouslySetInnerHTML: {
    __html: markup.replaceAll('<a href="http', '<a target="_blank" rel="noopener noreferrer" href="http'),
  },
});

function Table({ block }: { block: Extract<Block, { kind: "table" }> }) {
  const numeric = block.head.map((_, i) => i > 0 && block.rows.every((row) => NUMERIC.test(row[i].trim())));
  return (
    <div className="post-table">
      <table>
        {block.caption ? <caption {...html(block.caption)} /> : null}
        <thead>
          <tr>
            {block.head.map((cell, i) => (
              <th key={cell} className={numeric[i] ? "num" : undefined} {...html(cell)} />
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, i) => (
                <td key={i} className={numeric[i] ? "num" : undefined} {...html(cell)} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BlockView({ block }: { block: Block }) {
  if (block.kind === "paragraph") return <p {...html(block.html)} />;
  if (block.kind === "heading") {
    return block.level === 2 ? <h2 {...html(block.html)} /> : <h3 {...html(block.html)} />;
  }
  if (block.kind === "figure") return <Chart panels={block.chart} caption={block.caption} />;
  if (block.kind === "table") return <Table block={block} />;

  const List = block.numbered ? "ol" : "ul";
  return (
    <List className={block.ids ? "references" : undefined}>
      {block.items.map((item, i) => (
        <li key={item} id={block.ids?.[i]} {...html(item)} />
      ))}
    </List>
  );
}

export function InkPress() {
  return (
    <>
      <Hero />
      <p className="post-note">
        Written for the White Circle Halo post-training competition. Also published as a{" "}
        <a href="https://huggingface.co/spaces/erichyzhou/ink-press" target="_blank" rel="noopener noreferrer">
          Hugging Face Space
        </a>
        .
      </p>
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} />
      ))}
      <Replay />
    </>
  );
}
