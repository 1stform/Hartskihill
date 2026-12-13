// All comparisons use the same current CAD rates as the ticket table.
const dollars = (value) => Number(value.slice(1));

export function comparePass(row, period, visits) {
  if (!row?.season || !row[period]) return null;
  const ticket = dollars(row[period]);
  const pass = dollars(row.season);
  return {
    breakEven: ticket ? Math.ceil(pass / ticket) : null,
    dayTotal: ticket * visits,
    pass,
    difference: ticket * visits - pass,
  };
}

// A family quote is meaningful only for a party covered by one family ticket.
// Beginner-lift tickets and extras are separate products and are never swapped.
export function familyComparison(rows, period, counts) {
  const family = rows.find((r) => r.label === "Family");
  if (!family || counts[family.name]) return null;
  const party = rows.filter((row) => !row.free && counts[row.name]);
  const size = party.reduce((n, row) => n + counts[row.name], 0);
  if (size < 2) return null;
  const tickets = party.reduce((sum, row) => sum + dollars(row[period]) * counts[row.name], 0);
  const replacement = { ...counts, [family.name]: 1 };
  for (const row of party) delete replacement[row.name];
  return { size, saving: tickets - dollars(family[period]), replacement };
}
