import { createElement } from "react";
import { ContentNode } from "../components/ContentPage";

// Renders a page model's blocks (src/pages/models.js). Every text, link and
// image comes from the original content nodes through ContentNode; blocks
// only add wrapping elements and class names (D-046).
function Block({ block }) {
  if (block.t === "node")
    return <ContentNode node={block.node} ctx={{ decorate: block.decorate }} />;
  if (block.t === "list")
    return (
      <ul className={block.className}>
        {block.items.map((item, i) => (
          <li key={i}>
            {item.map((b, j) => (
              <Block key={j} block={b} />
            ))}
          </li>
        ))}
      </ul>
    );
  return createElement(
    block.as,
    {
      className: block.className || undefined,
      ...(block.className === "page-section section-day-passes" ? {id:"price-list", tabIndex:-1} : {}),
      ...(block.className === "page-section section-season-passes"
        ? { id: "season-passes", tabIndex: -1 }
        : {}),
    },
    block.children.map((b, i) => <Block key={i} block={b} />),
  );
}

export default function CustomPage({ pageKey, model }) {
  return (
    <article className={"page-custom page-custom-" + pageKey}>
      {model.blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </article>
  );
}
