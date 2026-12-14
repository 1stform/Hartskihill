import { Button } from "./Button";
import { countAction } from "../metrics";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getRateTable } from "../rates";
import { asset, phone, rentalStore } from "../site";

// Match each existing Square destination to the pass printed on its artwork.
// The family poster's old alternative text only described a sale.
export function checkoutLinks(nodes) {
  const links = {};
  function walk(node) {
    if (!node?.children) return;
    if (node.tag === "a" && node.href?.startsWith("https://checkout.square.site/")) {
      const file = node.children.find((child) => child.tag === "img")?.src;
      const type = file?.match(/\/26-27-(adult|child|family|student|youth)[-_]/)?.[1];
      if (type) links[type] = node.href;
    }
    node.children.forEach(walk);
  }
  nodes.forEach(walk);
  return links;
}

export function PassShop({ blocks, table = getRateTable() }) {
  const location = useLocation();
  const [agreed, setAgreed] = useState(false);
  const ready = location.state?.reviewed || agreed;
  const links = checkoutLinks(blocks);
  const options = table.rows.filter(row => row.season && links[row.label.toLowerCase()]);
  return (
    <section className="pass-shop" id="choose-pass" tabIndex={-1}>
      <h2>Choose a season pass</h2>
      <p>Prices in Canadian dollars. Payment opens on Square.</p>
      {!location.state?.reviewed && (
        <div className="pass-notice">
          <a href={asset("/media/exclusion_of_liability_2020_-_bc.pdf")} target="_blank" rel="noreferrer">
            Read the exclusion of liability and assumption of risk (PDF)
          </a>
          <label><input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} />
            I agree to the terms above.</label>
        </div>
      )}
      <ul>
        {options.map(row => (
          <li key={row.name}>
            <div><strong>{row.label}</strong>{row.detail && <small>{row.detail}</small>}</div>
            <strong>{row.season}</strong>
            {ready ? (
              <Button primary icon="ticket" href={links[row.label.toLowerCase()]}
                onClick={() => countAction("pass-checkout")}
                aria-label={`Buy ${row.label} season pass for ${row.season}`}>
                Buy pass
              </Button>
            ) : (
              <Button primary icon="ticket" disabled>Buy pass</Button>
            )}
          </li>
        ))}
      </ul>
      <p>For infant and senior passes or questions about family eligibility, call <a href={phone.href}>{phone.text}</a>.</p>
      {import.meta.env.VITE_WAIVER_URL?.startsWith("https://") &&
        <p><a href={import.meta.env.VITE_WAIVER_URL}>Open the club’s digital waiver</a>. Check signature requirements with staff at pickup.</p>}
      <section className="pass-policies">
        <h3>Pass pickup and policies</h3>
        <p>Check each rider’s details before paying. Prices rise as the season approaches, and discounts end on the posted dates. Passes are non-refundable and non-transferable.</p>
        <p>Send a photo of each rider so the club can make their pass. For family passes, the club will contact you for the other riders’ details.</p>
        <p>An adult must sign the waiver at pickup. Reprints cost $5 per pass.</p>
      </section>
    </section>
  );
}

export function Pickup() {
  return (
    <article className="pickup">
      <h2>Before you book</h2>
      <p>Have each rider’s name, age, height, weight and ability level ready. Use the <Link to="/rentals#sizing-guide">sizing guide</Link> to choose equipment. A certified technician can swap sizes when you try on your gear.</p>
      <p>Prepaid rentals require at least 48 hours’ notice for refunds or cancellations. Email <a href="mailto:hartskirental@gmail.com">hartskirental@gmail.com</a>.</p>
      <h2>At the hill</h2>
      <p>Look for the Pre-Booking Pickup/Lessons line beside the magic carpet. You can also collect equipment at the outside windows.</p>
      <p>Buy <Link to="/rates">day tickets</Link> in person at the rental shop or the upstairs concession. Day tickets aren’t available online.</p>
      <div className="equipment-pics">
        <figure><img src={asset("/media/adultskibundle-1_1.jpg")} loading="lazy" alt="Skis, boots, poles and a helmet" /><figcaption>Ski equipment</figcaption></figure>
        <figure><img src={asset("/media/adultboardbundle_1.png")} loading="lazy" alt="Snowboard equipment" /><figcaption>Snowboard equipment</figcaption></figure>
      </div>
    </article>
  );
}
