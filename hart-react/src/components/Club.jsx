import Icon from "./Icon";
import { Link } from "react-router-dom";
import { useHill } from "./Hill";
import { MapLinks } from "./VisitTools";
import { address, donate, asset, email } from "../site";

// The original club description and facts.
export const club = {
  name: "Hart Highlands Winter Club",
  title: "A hill built by a community.",
  body: "For 58 years, the Hart Highlands Winter Club has brought winter fun to Prince George. Our not-for-profit hill has ski and snowboard trails, a terrain park, and a snow school for all ages.",
  facts: ["22+ acres of terrain", "15 minutes from downtown", "Community run"],
};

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
        <Link className="btn btn--primary" to="/contact">
          <Icon name="mail" />Contact the club
        </Link>
        <a className="link" href={donate}>
          Donate to the hill
        </a>
      </div>
    </section>
  );
}

export function ClubStory() {
  const {
    data: { extras },
  } = useHill();
  return (
    <div className="visit-tools">
      <section className="club-story">
        <div>
          <p className="eyebrow">From the club archives</p>
          <h2 className="hill-title">A hill built by a community</h2>
          <ol className="history">
            <li>
              <strong>2017</strong>
              <span>
                Members gathered for a{" "}
                <Link to="/news/august-update-2017">September work bee</Link> ahead of winter.
              </span>
            </li>
            <li>
              <strong>2018</strong>
              <span>
                A new pump house and snow gun helped the club reach{" "}
                <Link to="/news/january-19th-2018">30 days of skiing by January 19</Link>.
              </span>
            </li>
            <li>
              <strong>2024/25</strong>
              <span>
                Local partners helped maintain the parking lot, lifts and buildings.{" "}
                <Link to="/2425-sponsors">Meet that winter’s sponsors</Link>.
              </span>
            </li>
          </ol>
        </div>
        <figure>
          <img
            width="750"
            height="1000"
            loading="lazy"
            src={asset("/media/hart-winter-750.jpg")}
            alt="Neighbours waiting for the lift below the spruce trees at Hart Ski Hill"
          />
          <figcaption>Winter on Winslow Crescent · Prince George, BC</figcaption>
        </figure>
      </section>
      <section className="editorial club-crew">
        <div>
          <h2 className="hill-title" id="team" tabIndex={-1}>Meet the team</h2>
          <p>
            {extras.team ||
              "Patrol, lift operators, rental technicians and volunteers keep the hill running. The board oversees the club and the fundraising committee brings the community together."}
          </p>
          <Link to="/contact">Reach the club office</Link>
        </div>
        <figure>
          <img
            src={asset("/media/1.jpg")}
            loading="lazy"
            width="186"
            height="248"
            alt="Two community members with the snow gun"
          />
          <figcaption>Snowmaking, 2018</figcaption>
        </figure>
        <figure>
          <img
            src={asset("/media/11.jpg")}
            loading="lazy"
            width="172"
            height="230"
            alt="Snowmaking at night"
          />
          <figcaption>After dark, 2018</figcaption>
        </figure>
      </section>
      <div className="editorial lesson-types">
        <section>
          <h2 className="hill-title" id="volunteer" tabIndex={-1}>Volunteer</h2>
          <p>
            Interested in a work bee or helping at a fundraiser? Tell the club when you’re
            available and what you like doing.
          </p>
          <a href={"mailto:" + email + "?subject=Volunteering%20at%20the%20Hart"}>
            Ask about volunteering
          </a>
        </section>
        <section>
          <h2 className="hill-title" id="sponsor" tabIndex={-1}>Sponsor the hill</h2>
          <p>Equipment, event support and financial gifts help keep skiing close to home.</p>
          <a href={"mailto:" + email + "?subject=Community%20partnership"}>
            Discuss a partnership
          </a>{" "}
          · <Link to="/#supporters">Current sponsors</Link>{" "}
          · <Link to="/all-pages?group=Sponsors">Sponsor archive</Link>
        </section>
      </div>
      <section className="editorial club-visit">
        <h2 className="hill-title">Payment methods and location</h2>
        <div>
          <p>Pay at the hill with cash, cheque, credit or debit.</p>
          <p>{address.street}, {address.town}</p>
          <MapLinks />
        </div>
      </section>
    </div>
  );
}
