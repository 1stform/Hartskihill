import { Fragment, useEffect } from "react";
import { Link } from "react-router-dom";
import { address, asset, directions, mainAction, phone } from "../site";
import { getConveyorRates, getDayRates, getFreeRates } from "../rates";
import { getRegularHours } from "../hours";
import { refreshKit } from "../kit";

/*
  type: place (a community ski hill people come to)
  deal: hero place (never dealt), nav nav-split, footer: the site map under the Treeline (D-061
        replaced the closing screen), rhythm surface-pairs, buttons block, mark: the club's own
        logo, the place trio (the strip of four detail photographs was removed in D-061: it
        carried no information), rooms not used
  palette: the club's own colours through start.mjs brand (snow ground, frost surface, night
        ink, deep blue action: Hart blue darkened until a white label reads on it)
  type: Gabarito / Figtree (start.mjs deal --page place --trade wellness, the first pairing)
  moment: picture-develops on the visit photograph (moments.mjs pick --page place)
  Photographs: the hill is the club's own (public/media/hart-winter.webp); every other frame is
  a Wikimedia Commons stand-in (data-source="stand-in") for a photograph the club should shoot.
*/

const img = (name, w) => asset(`/assets/img/photo-${name}-${w}.jpg`);

// The day prices and who skis free come from the rates page (src/rates.js),
// so the home page never retypes a price.
function TicketGroup({ id, title, rates, field }) {
  return (
    <div className="span-4">
      <p className="t-label" id={id}>
        {title}
      </p>
      <ul className="rows" aria-labelledby={id}>
        {rates.map((rate) => (
          <li key={rate.label}>
            <span className="rows__name">{rate.label}</span>
            <span className="rows__value">{rate[field]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Home({
  dayRates = getDayRates(),
  freeRates = getFreeRates(),
  hours = getRegularHours(),
  conveyorRates = getConveyorRates(),
}) {
  // The kit's behaviour (hover layer, the hero's entrance, the moment) runs
  // once on a full load; after an in-app visit it is started for this page.
  useEffect(() => refreshKit(), []);
  const seasons = dayRates.filter((rate) => rate.season);
  return (
    <>
      <section
        className="hero hero--place"
        data-enter
        aria-labelledby="hero-h"
      >
        <img
          className="hero__bg"
          data-phone-fill
          src={asset("/media/hart-winter.webp")}
          srcSet={`${asset("/media/hart-winter-750.jpg")} 750w, ${asset("/media/hart-winter.webp")} 1125w`}
          sizes="100vw"
          alt="Skiers and snowboarders lining up at the lift at Hart Ski Hill, under snow-covered spruce"
          width="1125"
          height="1500"
          style={{ "--ly-pos": "50% 82%", "--ly-pos-phone": "50% 78%" }}
          fetchPriority="high"
          data-source="client"
          data-subject="the hill"
        />
        <div className="wrap">
          <div className="hero-text">
            <div className="hero__text">
              <h1 id="hero-h">Community ski hill in Prince George</h1>
              <p className="hero__lead">
                Ski and snowboard runs and a terrain park, 15 minutes from
                downtown.
              </p>
              <div className="btn-row">
                <Link className="btn btn--primary" to={mainAction.to}>
                  {mainAction.label}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        className="section"
        id="visit"
        data-place="visit"
        aria-label="Visit"
      >
        <div className="wrap">
          <div className="grid">
            <div className="visit visit--card span-6">
              <div className="visit__head">
                <p className="t-label muted">Visit</p>
              </div>
              <div className="visit__cols">
                <div className="visit__col stack-4">
                  <address className="visit__address">
                    <a href={directions}>
                      {address.street}
                      <br />
                      {address.town}
                    </a>
                  </address>
                  <p>
                    <a className="visit__phone" href={phone.href}>
                      {phone.text}
                    </a>
                  </p>
                  <p>
                    <a className="link" href={directions}>
                      Get directions
                    </a>
                  </p>
                </div>
                {hours && (
                  <div className="visit__col">
                    <p className="t-label">
                      Regular hours
                      {hours.season ? `, ${hours.season} season` : ""}
                    </p>
                    {/* The times are the hours page's, never retyped (D-061). */}
                    <dl className="hours">
                      {hours.rows.map((row) => (
                        <Fragment key={row.days}>
                          <dt
                            data-days={
                              row.days === "Weekdays" ? "mon-fri" : "sat,sun"
                            }
                          >
                            {row.days}
                          </dt>
                          <dd>
                            {row.open} to {row.close}
                          </dd>
                        </Fragment>
                      ))}
                    </dl>
                  </div>
                )}
              </div>
              <ul className="visit__rows">
                <li>
                  <span>Pay with</span>
                  <span>Cash, cheque, credit or debit</span>
                </li>
                <li>
                  <span>Holidays</span>
                  <Link className="link" to="/hours">
                    See holiday hours
                  </Link>
                </li>
              </ul>
            </div>
            <figure
              className="pl-photo span-6 pl-photo--end visit__photo"
              data-moment="picture-develops"
            >
              <img
                src={img("f1435364", 960)}
                srcSet={`${img("f1435364", 500)} 500w, ${img("f1435364", 960)} 960w`}
                sizes="(max-width: 1023px) 100vw, 784px"
                width="960"
                height="720"
                alt="A conveyor lift for beginners running up a groomed slope between banks of snow"
                loading="lazy"
                decoding="async"
                data-source="stand-in"
                data-subject="the beginner conveyor"
              />
            </figure>
          </div>
        </div>
      </section>

      {dayRates.length > 0 && (
        <section
          className="section ground-surface"
          id="tickets"
          aria-labelledby="tickets-h"
        >
          <div className="wrap">
            <div className="section-head section-head--split head-row">
              <div>
                <h2 id="tickets-h">Day tickets and season passes</h2>
              </div>
              <div className="head-row__side">
                {freeRates.length > 0 && (
                  <p>Free all day: {freeRates.join(" and ")}.</p>
                )}
                <Link className="link" to="/rates">
                  See all rates
                </Link>
              </div>
            </div>
            <div className="grid tickets">
              <TicketGroup
                id="full-day"
                title="Full day"
                rates={dayRates}
                field="full"
              />
              <TicketGroup
                id="half-day"
                title="Half day or night"
                rates={dayRates}
                field="half"
              />
              {seasons.length === dayRates.length && (
                <TicketGroup
                  id="season-pass"
                  title="Season pass"
                  rates={seasons}
                  field="season"
                />
              )}
            </div>
            {conveyorRates.length > 0 && (
              <p className="tickets__note">
                <strong>Passenger conveyor only</strong>, for beginners:{" "}
                {conveyorRates
                  .map(
                    (rate) =>
                      `${rate.label} ${rate.full} full day, ${rate.half} half day or night`,
                  )
                  .join("; ")}
                .
              </p>
            )}
          </div>
        </section>
      )}

      <section className="section" id="club" aria-labelledby="club-h">
        <div className="wrap">
          <div className="section-head section-head--split head-row">
            <div>
              <h2 id="club-h">Lessons and rentals for all ages</h2>
            </div>
            <div className="head-row__side">
              <p>
                Book ski and snowboard lessons with the Hart Snow School. Rental
                skis and boards can be pre-booked online 24 hours ahead, and
                sizes changed when you arrive.
              </p>
              <div className="link-row">
                <Link className="link" to="/snow-school">
                  See lessons
                </Link>
                <Link className="btn btn--primary" to="/pre-book-equipment">
                  Pre-book equipment
                </Link>
              </div>
            </div>
          </div>
          <div className="grid trio">
            {[
              [
                "span-5",
                "f1498312",
                [500, 667],
                "(max-width: 1023px) 50vw, 486px",
                "An instructor helps a young skier onto the conveyor lift",
              ],
              [
                "span-4",
                "f116536950",
                [960, 640],
                "(max-width: 1023px) 100vw, 576px",
                "A young skier in a red jacket turning on a gentle slope",
              ],
              [
                "span-3",
                "f14640519",
                [960, 640],
                "(max-width: 1023px) 75vw, 576px",
                "Three children skiing across a snowy field",
              ],
            ].map(([span, name, [w, h], sizes, alt]) => (
              <Link
                className={"pl-photo trio__item m-zoom " + span}
                to="/snow-school"
                key={name}
              >
                <img
                  src={img(name, w)}
                  srcSet={
                    w === 960
                      ? `${img(name, 500)} 500w, ${img(name, 960)} 960w`
                      : `${img(name, 330)} 330w, ${img(name, 500)} 500w`
                  }
                  sizes={sizes}
                  width={w}
                  height={h}
                  alt={alt}
                  loading="lazy"
                  decoding="async"
                  data-source="stand-in"
                  data-subject="the snow school"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
