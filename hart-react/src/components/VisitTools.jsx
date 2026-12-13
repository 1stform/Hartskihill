import Icon from "./Icon";
import { countAction } from "../metrics";
import { useState } from "react";
import { Link } from "react-router-dom";
import { asset, email, phone, rentalStore, school } from "../site";
import { useHill } from "./Hill";

const equipment = {
  ski: ["Skis", "adultskibundle-1_1.jpg", "Skis with boots, helmet and poles"],
  board: ["Snowboard", "adultboardbundle_1.png", "Snowboard with boots and helmet"],
};

function Price({ value, children }) {
  return value == null || value === "" ? children : <strong>${value} CAD per booking</strong>;
}

export function Rentals() {
  const {
    data: { extras },
  } = useHill();
  const [type, select] = useState("ski");
  const [height, measure] = useState("");
  const [foot, size] = useState("");
  const [name, photo, description] = equipment[type];
  const valid = height >= 70 && height <= 240;
  return (
    <div className="visit-tools">
      <section className="gear-layout" aria-labelledby="gear-title">
        <figure>
          <img src={asset("/media/" + photo)} alt={description} width="800" height="800" />
          <figcaption>{description} · Confirm what’s included with the shop.</figcaption>
        </figure>
        <div className="gear-controls">
          <p className="eyebrow">Equipment packages</p>
          <h2 className="hill-title" id="gear-title">
            Find your fit
          </h2>
          <div className="choices" role="group" aria-label="Equipment">
            {Object.entries(equipment).map(([key, [label]]) => (
              <button
                type="button"
                key={key}
                aria-pressed={type === key}
                onClick={() => select(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <p aria-live="polite">
            {name} ·{" "}
            <Price value={extras[type]}>
              <a href={rentalStore} target="_blank" rel="noreferrer">
                Check package prices in the rental shop
              </a>
            </Price>
          </p>
          <div className="fields">
            <label>
              Height (cm)
              <input
                type="number"
                inputMode="decimal"
                min="70"
                max="240"
                step="0.1"
                placeholder="170"
                value={height}
                onChange={(e) => measure(e.target.value)}
              />
            </label>
            <label>
              Foot length (cm)
              <input
                type="number"
                inputMode="decimal"
                min="10"
                max="40"
                step="0.1"
                placeholder="25.5"
                value={foot}
                onChange={(e) => size(e.target.value)}
              />
            </label>
          </div>
          <div className="fit-result" aria-live="polite">
            <p>
              {!height ? (
                "Enter your height for a starting length."
              ) : valid ? (
                <strong>
                  {name} · {Math.round((height - 20) * 10) / 10} cm
                </strong>
              ) : (
                "Check your height in centimetres (70–240)."
              )}
            </p>
            {foot && (
              <p>
                {foot >= 10 && foot <= 40
                  ? "Boot size · Mondo " + foot
                  : "Check your foot length in centimetres (10–40)."}
              </p>
            )}
          </div>
          <p>
            The club suggests starting 20 cm below your height. Select the closest available
            length and have a technician check your fit at pickup.
          </p>
          {type === "ski" && <p>Beginners can skip poles.</p>}
        </div>
      </section>
      <section className="editorial" id="reserve">
        <h2 className="hill-title">Reserve in three steps</h2>
        <ol className="steps">
          <li>
            <strong>Measure each rider.</strong> Have their name, age, weight, height and ability
            ready. A parent or guardian signs for riders under 18.
          </li>
          <li>
            <strong>Book 24 hours ahead.</strong> Pay online. Lift tickets are sold separately
            at the hill, including for adults helping on the snow.
          </li>
          <li>
            <strong>Pick up at the base.</strong> Find the pre-booking line beside the magic
            carpet. Staff can exchange sizes there.
          </li>
        </ol>
        <p>
          <strong>Cancellations and refunds require at least 48 hours’ notice.</strong> Email{" "}
          <a href="mailto:hartskirental@gmail.com">hartskirental@gmail.com</a>.
        </p>
        <Link className="tool-button" to="/pre-book-equipment">
          <Icon name="goggles" />Continue to reservations
        </Link>
      </section>
    </div>
  );
}

const levels = {
  Beginner:
    "Start on gentle terrain. Ask for help with balance, stopping and your first turns.",
  Intermediate:
    "If you can stop and link turns, ask to work on speed control and smoother turns on varied snow.",
  Advanced:
    "Bring a specific goal, such as edging or carving. Ask about individual feedback on your technique.",
};
const ages = {
  "Under 6":
    "Check the school’s minimum age first. Ask about a short private session and whether a guardian should stay.",
  "6–12":
    "Ask for a children’s group matched by ability, or a private session for one-to-one help.",
  "13–18":
    "Ask about a teen group at the same level. Check guardian requirements before booking.",
  Adult:
    "Ask about an adult group for shared practice or a private lesson for a specific goal.",
};

export function Lessons() {
  const {
    data: { extras },
  } = useHill();
  const [level, choose] = useState("Beginner");
  const [age, change] = useState("Adult");
  return (
    <div className="visit-tools">
      <section className="lesson-match">
        <div>
          <p className="eyebrow">Skiing &amp; snowboarding</p>
          <h2 className="hill-title">Find a lesson</h2>
          <div role="group" aria-label="Ability" className="choices">
            {Object.keys(levels).map((k) => (
              <button
                type="button"
                key={k}
                aria-pressed={k === level}
                onClick={() => choose(k)}
              >
                {k}
              </button>
            ))}
          </div>
          <label>
            Rider age
            <select value={age} onChange={(e) => change(e.target.value)}>
              {Object.keys(ages).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="lesson-advice" aria-live="polite">
          <p className="eyebrow">What to ask for</p>
          <h3>
            {level} · {age}
          </h3>
          <p>{levels[level]}</p>
          <p>{ages[age]}</p>
        </div>
      </section>
      <div className="editorial lesson-types">
        <section>
          <h2 className="hill-title">Private lessons</h2>
          <p>
            Individual attention at your own pace. Ask which instructors teach your discipline
            and how long each session lasts.
          </p>
          <Price value={extras.private}>Request a private quote from the school.</Price>
        </section>
        <section>
          <h2 className="hill-title">Group lessons</h2>
          <p>
            Practise alongside other learners. Check group size, the required skill level and
            whether the fee covers each rider or the group.
          </p>
          <Price value={extras.group}>Ask the school for group pricing.</Price>
        </section>
      </div>
      <section className="editorial">
        <h2 className="hill-title">Meet your instructor</h2>
        <p>
          {extras.instructors ||
            "Hart Snow School matches riders with instructors. Tell the school your age, experience and what you want to learn when you enquire."}
        </p>
        <p>
          <strong>Availability · </strong>
          {extras.availability ||
            "The school confirms lesson formats, times and openings directly."}
        </p>
        <a className="tool-button" onClick={() => countAction("school-booking")} href={school}>
          <Icon name="lesson" />Check dates &amp; book a lesson
        </a>
        <p>
          <a href="https://www.youtube.com/watch?v=B1eAx0AT_Fo">Watch the Hart Snow School video</a>
          {" · "}
          <a href={school}>www.hartsnowschool.com</a>
        </p>
      </section>
      <section className="editorial">
        <h2 className="hill-title">School District 57 programs</h2>
        <p>For a school booking, enter your name, email and a message about your group on the club’s form.</p>
        <a className="tool-button" href="https://www.hartskihill.com/snow-school.html#form-582531768784212687">
          <Icon name="external" />Open the school booking form
        </a>
      </section>
    </div>
  );
}

export function MapLinks() {
  const place = "3740%20Winslow%20Crescent%2C%20Prince%20George%2C%20BC";
  return (
    <div className="map-links">
      <a href={"https://www.google.com/maps/dir/?api=1&destination=" + place}>Google Maps</a>
      <a href={"https://maps.apple.com/?daddr=" + place}>Apple Maps</a>
    </div>
  );
}

export function Help() {
  const [item, setItem] = useState("");
  const [where, setWhere] = useState("");
  const body =
    "I lost: " + item + "\nWhen and where: " + where + "\nPlease reply to this email.";
  return (
    <section className="visit-tools editorial" id="lost" tabIndex={-1}>
      <h2 className="hill-title">Lost &amp; found</h2>
      <p>
        Describe the item and where you last saw it. Leave out ID numbers and payment
        information.
      </p>
      <div className="fields">
        <label>
          Missing item
          <input maxLength={160} value={item} onChange={(e) => setItem(e.target.value)} />
        </label>
        <label>
          Date and location
          <input maxLength={160} value={where} onChange={(e) => setWhere(e.target.value)} />
        </label>
      </div>
      <a
        className="tool-button"
        href={"mailto:" + email + "?subject=Lost%20item&body=" + encodeURIComponent(body)}
      >
        <Icon name="mail" />Open email draft
      </a>
      <p>
        Send the draft in your email app or call <a href={phone.href}>{phone.text}</a>.
      </p>
    </section>
  );
}

export function Questions() {
  return (
    <section className="editorial faq" id="faq">
      <h2 className="hill-title">First visit questions</h2>
      <div>
        <h3>Can I buy a day ticket online?</h3>
        <p>
          Buy day tickets in person at the rental shop or upstairs concession.{" "}
          <Link to="/rates">Compare tickets and passes</Link>.
        </p>
      </div>
      <div>
        <h3>Do I need a ticket to help a child?</h3>
        <p>
          Yes, even when walking beside the magic carpet. Spectators can watch from the lodge
          without a ticket.
        </p>
      </div>
      <div>
        <h3>When can I cancel a rental?</h3>
        <p>
          Give at least 48 hours’ notice for prepaid equipment.{" "}
          <Link to="/rentals#reserve">See reservation details</Link>.
        </p>
      </div>
      <div>
        <h3>What if the hill closes?</h3>
        <p>
          Check <Link to="/hours">lift updates</Link> and contact your lesson or rental provider
          about the booking.
        </p>
      </div>
      <div>
        <h3>Where do I report a lost item?</h3>
        <p>
          <Link to="/contact#lost">Prepare a lost item report</Link> for the club.
        </p>
      </div>
    </section>
  );
}
