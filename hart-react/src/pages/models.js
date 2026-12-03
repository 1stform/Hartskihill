// Page models for the eight custom inner pages (SPEC-017, D-046).
//
// Each model reads a page's archived content nodes and returns { blocks }:
// a layout that covers every top-level node exactly once, in source order.
// Blocks only wrap original nodes (or consecutive children of one node);
// they never add, edit, reorder or duplicate text. A node a model does not
// recognise becomes a generic block in place. A model returns null when its
// required anchors are missing, and the page then uses the generic template.

// ---- Block constructors -------------------------------------------------
// node:  render one source node with ContentNode (optional decorate hook)
// group: an element wrapping child blocks
// list:  a <ul> whose items are each a list of blocks
export const node = (n, decorate) => ({ t: "node", node: n, decorate });
export const group = (as, className, children) => ({
  t: "group",
  as,
  className,
  children,
});
export const list = (className, items) => ({ t: "list", className, items });

// ---- Node helpers ---------------------------------------------------------
const isNode = (n) =>
  n !== null && typeof n === "object" && typeof n.tag === "string";
const kids = (n) => (isNode(n) && Array.isArray(n.children) ? n.children : []);
const textOf = (n) =>
  typeof n === "string"
    ? n
    : n?.tag === "br"
      ? " "
      : kids(n).map(textOf).join("");
const clean = (n) => textOf(n).replace(/\s+/g, " ").trim();
const isTag = (n, tag) => isNode(n) && n.tag === tag;
const isParagraph = (n) => isTag(n, "div") && n.kind === "paragraph";
const isButton = (n) => isTag(n, "a") && n.kind === "button";
const findTag = (n, tag) => kids(n).find((c) => isTag(c, tag));
// A line is blank only if it has no text and no image, link, video or id
// anywhere inside it (image-only, link-only and anchor-only lines render).
const hasMedia = (n) =>
  isNode(n) &&
  (["img", "a", "video"].includes(n.tag) ||
    Boolean(n.id) ||
    kids(n).some(hasMedia));
const blank = (line) => line.every((c) => !clean(c) && !hasMedia(c));

function validNodes(nodes) {
  return (
    Array.isArray(nodes) &&
    nodes.every((n) => typeof n === "string" || isNode(n))
  );
}

// columns > tbody > tr > column: the archive's column layout.
function columnsOf(n) {
  if (!isTag(n, "columns")) return [];
  const row = findTag(findTag(n, "tbody"), "tr");
  return kids(row).filter((c) => isTag(c, "column"));
}

// A table with a thead and a tbody that has rows.
function isDataTable(n) {
  if (!isTag(n, "table")) return false;
  const body = findTag(n, "tbody");
  return Boolean(findTag(n, "thead")) && kids(body).some((c) => isTag(c, "tr"));
}

// Splits a list of child nodes into lines at each <br>. A <strong> whose first
// child is a <br> also starts a new line: that <br> ends the previous line and
// is not rendered (D-046 events rule). <br> nodes carry no text.
export function splitLines(children) {
  const lines = [[]];
  for (const child of children) {
    if (isTag(child, "br")) {
      lines.push([]);
    } else if (isTag(child, "strong") && isTag(kids(child)[0], "br")) {
      lines.push([{ ...child, children: kids(child).slice(1) }]);
    } else {
      lines[lines.length - 1].push(child);
    }
  }
  return lines.filter((line) => !blank(line));
}

// A <strong> without trailing <br>s (labels that end with a line break).
const trimStrong = (n) => {
  const children = [...kids(n)];
  while (children.length && isTag(children[children.length - 1], "br"))
    children.pop();
  return { ...n, children };
};

const lineBlocks = (line) => line.map((c) => node(c));
const section = (className, children) =>
  group("section", "page-section " + className, children);

// Paragraphs whose content is one <strong> of <br>-separated lines become one
// checklist item per line, each kept in <strong> like its source wrapper.
function checklistItems(paragraph) {
  const children = kids(paragraph).filter((c) => clean(c) || isNode(c));
  if (children.length === 1 && isTag(children[0], "strong")) {
    const strong = children[0];
    return splitLines(kids(strong)).map((line) => [
      node({ ...strong, children: line }),
    ]);
  }
  return splitLines(kids(paragraph)).map(lineBlocks);
}

// ---- Models -------------------------------------------------------------

export function ratesModel(nodes) {
  if (!validNodes(nodes)) return null;
  const agree = nodes.findIndex(
    (n) => isButton(n) && clean(n).includes("I AGREE"),
  );
  if (
    !isTag(nodes[0], "h2") ||
    !isDataTable(nodes[1]) ||
    !isDataTable(nodes[2]) ||
    agree < 0
  )
    return null;
  const season = nodes.findIndex(
    (n, i) => i > 2 && i < agree && isTag(n, "h2"),
  );
  const ctaStart =
    isTag(nodes[agree - 1], "h2") && agree - 1 > season ? agree - 1 : agree;
  const priceTable = (n) => group("div", "price-table", [node(n)]);
  const blocks = [
    section("section-day-passes", [
      node(nodes[0]),
      priceTable(nodes[1]),
      priceTable(nodes[2]),
    ]),
  ];
  let i = 3;
  while (i < nodes.length) {
    const n = nodes[i];
    if (i === season) {
      const children = [node(n)];
      i += 1;
      const items = [];
      while (i < ctaStart && isParagraph(nodes[i]))
        items.push(...checklistItems(nodes[i++]));
      if (items.length) children.push(list("checklist", items));
      while (i < ctaStart) children.push(node(nodes[i++]));
      blocks.push(section("section-season-passes", children));
    } else if (i === ctaStart) {
      const children = [];
      while (i <= agree) children.push(node(nodes[i++]));
      blocks.push(group("div", "cta-panel on-night", children));
    } else {
      blocks.push(
        isTag(n, "columns") ? group("div", "action-row", [node(n)]) : node(n),
      );
      i += 1;
    }
  }
  return { blocks };
}

export function hoursModel(nodes) {
  if (!validNodes(nodes) || !isParagraph(nodes[0]) || !isDataTable(nodes[1]))
    return null;
  const closed = (n) =>
    isTag(n, "tr") &&
    kids(n)
      .filter((c) => isTag(c, "td"))
      .slice(1).length > 0 &&
    kids(n)
      .filter((c) => isTag(c, "td"))
      .slice(1)
      .every((c) => clean(c).toLowerCase() === "closed")
      ? "is-closed"
      : null;
  const blocks = [
    group("div", "intro-panel", [node(nodes[0])]),
    group("div", "schedule-table", [node(nodes[1], closed)]),
  ];
  for (const n of nodes.slice(2)) {
    const hasImages = columnsOf(n).some((c) =>
      JSON.stringify(c).includes('"img"'),
    );
    blocks.push(hasImages ? group("div", "logo-strip", [node(n)]) : node(n));
  }
  return { blocks };
}

export function rentalsModel(nodes) {
  if (!validNodes(nodes) || !isTag(nodes[0], "h2")) return null;
  const sizing = nodes.findIndex(
    (n) => isTag(n, "h2") && n.id === "sizing-guide",
  );
  const stepsNode = nodes[sizing + 1];
  const stepCols = columnsOf(stepsNode);
  const stepPara = kids(stepCols[0]).find(isParagraph);
  const stepLines = splitLines(kids(stepPara));
  const isStep = (line) =>
    isTag(line[0], "strong") && /^\d+\.$/.test(clean(line[0]));
  if (sizing < 0 || !stepPara || !isStep(stepLines[0] || [])) return null;

  const blocks = [];
  let i = 0;
  // Intro: heading and the notice paragraph that follows it.
  const intro = [node(nodes[i++])];
  if (isParagraph(nodes[i])) intro.push(node(nodes[i++]));
  blocks.push(group("div", "intro-panel", intro));
  // Before the sizing guide: a column block that holds links (safety site,
  // donate) is an action row, as on the rates page; picture-only column
  // blocks become one gear card per source column.
  const hasLink = (n) => isNode(n) && (n.tag === "a" || kids(n).some(hasLink));
  while (i < sizing) {
    if (isTag(nodes[i], "columns") && hasLink(nodes[i])) {
      blocks.push(group("div", "action-row", [node(nodes[i++])]));
    } else if (isTag(nodes[i], "columns")) {
      const cards = [];
      while (i < sizing && isTag(nodes[i], "columns") && !hasLink(nodes[i])) {
        for (const col of columnsOf(nodes[i]))
          cards.push(
            group(
              "div",
              "info-card",
              kids(col).map((c) => node(c)),
            ),
          );
        i += 1;
      }
      blocks.push(group("div", "card-grid gear-grid", cards));
    } else blocks.push(node(nodes[i++]));
  }
  // Sizing guide: steps, the example lines, the image, tips and guide cards.
  const sizingChildren = [node(nodes[sizing])];
  const steps = [];
  let k = 0;
  while (k < stepLines.length && isStep(stepLines[k]))
    steps.push(stepLines[k++]);
  const otherParaKids = [];
  sizingChildren.push(
    group(
      "div",
      "step-list",
      steps.map((line) => group("div", "step", lineBlocks(line))),
    ),
  );
  const example = stepLines.slice(k);
  if (example.length)
    sizingChildren.push(
      group(
        "div",
        "step-example",
        example.map((line) => group("div", "", lineBlocks(line))),
      ),
    );
  // Anything else in the steps column after its paragraph, then other columns.
  const stepColRest = kids(stepCols[0]).filter((c) => c !== stepPara);
  otherParaKids.push(...stepColRest);
  for (const c of otherParaKids) sizingChildren.push(node(c));
  for (const col of stepCols.slice(1))
    sizingChildren.push(
      group(
        "div",
        "step-figure",
        kids(col).map((c) => node(c)),
      ),
    );
  i = sizing + 2;
  while (i < nodes.length && !isTag(nodes[i], "h2")) {
    if (isTag(nodes[i], "columns")) {
      const cards = [];
      while (i < nodes.length && isTag(nodes[i], "columns")) {
        cards.push(group("div", "info-card", [node(nodes[i])]));
        i += 1;
      }
      sizingChildren.push(group("div", "card-grid", cards));
    } else sizingChildren.push(node(nodes[i++]));
  }
  blocks.push(section("section-sizing", sizingChildren));
  // Remaining sections, each from an h2 to the next.
  while (i < nodes.length) {
    const children = [node(nodes[i++])];
    while (i < nodes.length && !isTag(nodes[i], "h2")) {
      const n = nodes[i++];
      const onlyList =
        isParagraph(n) &&
        kids(n).filter((c) => clean(c) || isNode(c)).length === 1 &&
        isTag(kids(n).find(isNode), "ul");
      if (onlyList) {
        const ul = kids(n).find(isNode);
        children.push(
          list(
            "checklist",
            kids(ul)
              .filter((c) => isTag(c, "li"))
              .map((li) => kids(li).map((c) => node(c))),
          ),
        );
      } else if (isParagraph(n) && JSON.stringify(n).includes("mailto:")) {
        children.push(group("div", "policy-panel", [node(n)]));
      } else children.push(node(n));
    }
    blocks.push(section("section-more", children));
  }
  return { blocks };
}

export function snowSchoolModel(nodes) {
  if (!validNodes(nodes)) return null;
  const booking = nodes.findIndex(
    (n) => isButton(n) && String(n.href || "").includes("hartsnowschool.com"),
  );
  const heading = nodes.findIndex((n) => isTag(n, "h2"));
  if (booking < 0 || heading < 0 || booking > heading) return null;
  const blocks = [
    group(
      "div",
      "cta-panel on-night",
      nodes.slice(0, heading).map((n) => node(n)),
    ),
  ];
  blocks.push(
    section(
      "section-programs",
      nodes.slice(heading).map((n) => node(n)),
    ),
  );
  return { blocks };
}

export function eventsModel(nodes) {
  if (!validNodes(nodes) || !isTag(nodes[0], "h2")) return null;
  const monthBlocks = nodes.map(
    (n) =>
      isTag(n, "columns") &&
      columnsOf(n).some((c) => kids(c).some((k) => isTag(k, "h2"))),
  );
  if (!monthBlocks.some(Boolean)) return null;
  const blocks = [];
  let i = 0;
  const intro = [node(nodes[i++])];
  while (i < nodes.length && !monthBlocks[i]) intro.push(node(nodes[i++]));
  blocks.push(group("div", "intro-panel", intro));
  while (i < nodes.length) {
    if (!monthBlocks[i]) {
      blocks.push(node(nodes[i++]));
      continue;
    }
    const cards = [];
    while (i < nodes.length && monthBlocks[i]) {
      for (const col of columnsOf(nodes[i])) {
        const children = [];
        for (const c of kids(col)) {
          if (isParagraph(c)) {
            for (const line of splitLines(kids(c))) {
              const [first, ...rest] = line;
              const dated = isTag(first, "strong");
              const head = dated
                ? node({
                    ...first,
                    kind: [first.kind, "event-date"].filter(Boolean).join(" "),
                  })
                : node(first);
              children.push(
                group("div", "event-row", [head, ...rest.map((x) => node(x))]),
              );
            }
          } else children.push(node(c));
        }
        cards.push(group("article", "month-card", children));
      }
      i += 1;
    }
    blocks.push(group("div", "month-grid", cards));
  }
  return { blocks };
}

export function contactModel(nodes) {
  if (!validNodes(nodes)) return null;
  const cols = columnsOf(nodes[0]);
  const details = kids(cols[0]).find(isParagraph);
  if (
    cols.length !== 2 ||
    !details ||
    !kids(details).some((c) => isTag(c, "strong"))
  )
    return null;
  const blocks = [];
  // Contact cards: a new card starts at each <strong> label.
  const cards = [];
  let current = null;
  for (const c of kids(details)) {
    if (isTag(c, "strong")) {
      current = {
        label: trimStrong({
          ...c,
          kind: [c.kind, "contact-label"].filter(Boolean).join(" "),
        }),
        rest: [],
      };
      cards.push(current);
    } else if (current) current.rest.push(c);
    else if (clean(c) || hasMedia(c)) cards.push({ label: null, rest: [c] });
  }
  const cardBlocks = cards.map(({ label, rest }) =>
    group("div", "contact-card", [
      ...(label ? [node(label)] : []),
      ...splitLines(rest).map((line) =>
        group("div", "contact-value", lineBlocks(line)),
      ),
    ]),
  );
  const others0 = kids(cols[0]).filter(
    (c) => c !== details && (isNode(c) || clean(c)),
  );
  blocks.push(
    group("div", "card-grid", [...cardBlocks, ...others0.map((c) => node(c))]),
  );
  // People: lines made only of <strong> are headings; the lines after them are names.
  const peoplePara = kids(cols[1]).find(isParagraph);
  const peopleChildren = [];
  if (peoplePara) {
    let names = null;
    for (const line of splitLines(kids(peoplePara))) {
      const heading = line.every((c) => isTag(c, "strong") || !clean(c));
      if (heading) {
        names = [];
        peopleChildren.push(
          group("div", "people-group", [
            group("div", "people-heading", lineBlocks(line)),
            { t: "list", className: "people-list", items: names },
          ]),
        );
      } else if (names) names.push(lineBlocks(line));
      else peopleChildren.push(group("div", "", lineBlocks(line)));
    }
  }
  for (const c of kids(cols[1]).filter(
    (c) => c !== peoplePara && (isNode(c) || clean(c)),
  ))
    peopleChildren.push(node(c));
  blocks.push(group("div", "people", peopleChildren));
  for (const n of nodes.slice(1)) {
    const actionCols = columnsOf(n);
    blocks.push(
      actionCols.length
        ? group(
            "div",
            "cta-panel on-night",
            actionCols.flatMap((col) => kids(col).map((c) => node(c))),
          )
        : node(n),
    );
  }
  return { blocks };
}

export function aboutModel(nodes) {
  if (
    !validNodes(nodes) ||
    !isTag(nodes[0], "h2") ||
    !isParagraph(nodes[1]) ||
    !isTag(nodes[2], "a")
  )
    return null;
  return {
    blocks: [
      group("div", "intro-panel", [node(nodes[0]), node(nodes[1])]),
      group("div", "action-row", [node(nodes[2])]),
      ...nodes.slice(3).map((n) => node(n)),
    ],
  };
}

export function memorialModel(nodes) {
  if (!validNodes(nodes) || !isTag(nodes[0], "h2")) return null;
  const video = nodes.findIndex((n) => isTag(n, "video"));
  const obituary = nodes.findIndex((n) => isButton(n));
  const credits = nodes.findIndex((n) => {
    const cols = columnsOf(n);
    const labels = cols.map((c) => clean(kids(c).find(isParagraph) || ""));
    return (
      labels.some((t) => t.startsWith("Names")) &&
      labels.some((t) => t.startsWith("Assistance"))
    );
  });
  if (video < 0 || obituary < 0 || credits < 0 || obituary > credits)
    return null;
  const blocks = [
    group(
      "div",
      "media-feature",
      nodes.slice(0, obituary + 1).map((n) => node(n)),
    ),
  ];
  // The story: everything between the feature and the contributors heading.
  const creditsStart =
    isParagraph(nodes[credits - 1]) && credits - 1 > obituary
      ? credits - 1
      : credits;
  blocks.push(
    group(
      "div",
      "story-column",
      nodes.slice(obituary + 1, creditsStart).map((n) => node(n)),
    ),
  );
  const creditChildren = nodes.slice(creditsStart, credits).map((n) => node(n));
  for (const col of columnsOf(nodes[credits])) {
    const para = kids(col).find(isParagraph);
    if (!para) {
      creditChildren.push(...kids(col).map((c) => node(c)));
      continue;
    }
    const [label, ...lines] = splitLines(kids(para));
    creditChildren.push(
      group("div", "contributor-column", [
        group("div", "contributor-label", lineBlocks(label)),
        list("contributor-list", lines.map(lineBlocks)),
      ]),
    );
  }
  blocks.push(group("div", "contributors", creditChildren));
  blocks.push(...nodes.slice(credits + 1).map((n) => node(n)));
  return { blocks };
}

export const MODELS = {
  rates: ratesModel,
  hours: hoursModel,
  rentals: rentalsModel,
  "snow-school": snowSchoolModel,
  events: eventsModel,
  contact: contactModel,
  about: aboutModel,
  "memorial-park": memorialModel,
};

// ---- Fidelity safety net (PG-AP01) ---------------------------------------
// The in-order text, link and image tokens of a node list, as rendered.
export function sourceTokens(nodes, out = []) {
  for (const n of nodes) {
    if (typeof n === "string") {
      const t = n.replace(/\s+/g, " ").trim();
      if (t) out.push("t:" + t);
    } else if (isNode(n)) {
      if (n.tag === "a" && n.href) out.push("a:" + n.href);
      if (n.tag === "img") out.push("i:" + n.src + "|" + n.alt);
      if (n.id) out.push("#:" + n.id);
      if (n.tag === "video") out.push("v:" + n.src);
      sourceTokens(kids(n), out);
    }
  }
  return out;
}
// The same tokens for a model's blocks, in render order.
export function blockTokens(blocks, out = []) {
  for (const b of blocks) {
    if (b.t === "node") sourceTokens([b.node], out);
    else if (b.t === "list") for (const item of b.items) blockTokens(item, out);
    else blockTokens(b.children, out);
  }
  return out;
}
// A model result is used only if it shows every source token exactly, in
// order; otherwise the page falls back to the generic template.
export function faithful(model, nodes) {
  if (!model) return false;
  const a = blockTokens(model.blocks);
  const b = sourceTokens(nodes);
  return a.length === b.length && a.every((t, i) => t === b[i]);
}
