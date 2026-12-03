import { Link } from "react-router-dom";
import { donate } from "../site";

// The club in its own words. Each part is shown once: the statement and the
// description on the home page, the name and the facts on About the club.
export const club = {
  name: "Hart Highlands Winter Club",
  title: "A hill built by a community.",
  body: "For 57 years, the Hart Highlands Winter Club has brought winter fun to Prince George. Our not-for-profit hill has ski and snowboard trails, a terrain park, and a snow school for all ages.",
  facts: ["22+ acres of terrain", "15 minutes from downtown", "Community run"],
};

// About the club opens with the club's name and the facts about the hill; the
// page's archived content follows it unchanged.
export function AboutLead() {
  return (
    <section className="about-lead" aria-labelledby="about-lead-title">
      <h2 id="about-lead-title">{club.name}</h2>
      <ul className="about-facts">
        {club.facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
      <div className="link-row">
        <Link className="button button-dark" to="/contact">
          Contact the club
        </Link>
        <a className="text-link" href={donate}>
          Donate to the hill
        </a>
      </div>
    </section>
  );
}
