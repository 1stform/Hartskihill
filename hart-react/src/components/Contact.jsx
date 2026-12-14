import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import CustomPage from "../pages/CustomPage";
import { Button } from "./Button";
import LocationMap from "./LocationMap.jsx";

const topics = {
  general: { label: "General inquiry", prompt: "How can we help?" },
  passes: { label: "Tickets and passes", prompt: "Which ticket or pass are you interested in?" },
  rentals: { label: "Equipment rentals", field: "Equipment", prompt: "What would you like to rent, and when?" },
  lessons: { label: "Snow school", prompt: "Tell us about your lesson or skill level." },
  schools: { label: "School District 57 programs", field: "School name", prompt: "Include the grade, group size and preferred dates." },
  lost: { label: "Lost & found", field: "Missing item", prompt: "Where did you last see it? Leave out ID and payment numbers." },
  club: { label: "Volunteering and sponsorship", prompt: "How would you like to get involved?" },
};

function MessageForm() {
  const location = useLocation();
  const [topic, setTopic] = useState("general");
  const [fields, setFields] = useState({});
  const [review, setReview] = useState(false);
  const heading = useRef(null);

  // Preserve old links to /contact#lost, even on the prerendered page.
  useEffect(() => {
    if (location.hash === "#message") setReview(false);
    if (location.hash === "#lost") {
      setReview(false);
      setTopic("lost");
    }
  }, [location]);

  const { label, prompt, field } = topics[topic];
  // Keep each topic's details separate so they cannot leak into another preview.
  const rows = [
    ["name", "Your name", "text", "name"], ["email", "Email address", "email", "email"],
    ...(field ? [[topic, field, "text"]] : []),
    ...(topic === "lost" ? [["when", "Date and location", "text"]] : []),
    ["message-" + topic, "Message", "textarea"],
  ];
  function showReview(value) {
    setReview(value);
    heading.current.focus();
  }

  return (
    <section className="contact-message" id="message" tabIndex={-1} aria-labelledby="lost">
      <h2 id="lost" tabIndex={-1} ref={heading} className="hill-title">
        {review ? "Review your message" : "Message the club"}
      </h2>
      <p>Preview only. Messages won’t be sent or saved.</p>
      {review ? (
        <div className="message-review">
          <dl>
            <div><dt>Topic</dt><dd>{label}</dd></div>
            {rows.map(([key, title]) => (
              <div key={key}><dt>{title}</dt><dd>{fields[key].trim()}</dd></div>
            ))}
          </dl>
          <Button icon="previous" onClick={() => showReview(false)}>Edit message</Button>
        </div>
      ) : (
        <form className="contact-fields" onSubmit={event => {
          event.preventDefault();
          for (const input of event.currentTarget.querySelectorAll("input, textarea")) {
            if (!input.value.trim()) {
              input.setCustomValidity("Please fill in this field.");
              input.reportValidity();
              return;
            }
          }
          showReview(true);
        }}>
          <div className="contact-wide">
            <label htmlFor="contact-topic">Topic</label>
            <select id="contact-topic" value={topic} onChange={event => setTopic(event.target.value)}>
              {Object.entries(topics).map(([value, item]) =>
                <option key={value} value={value}>{item.label}</option>
              )}
            </select>
          </div>
          {rows.map(([key, title, type, autoComplete]) => {
            const message = type === "textarea";
            const Field = message ? "textarea" : "input";
            return (
              <label key={key} className={message || (key === topic && topic !== "lost") ? "contact-wide" : undefined}>
                {title}
                <Field required type={message ? undefined : type} autoComplete={autoComplete}
                  placeholder={message ? prompt : undefined} maxLength={message ? 1500 : 160}
                  value={fields[key] || ""}
                  onChange={({ target }) => {
                    target.setCustomValidity("");
                    setFields({ ...fields, [key]: target.value });
                  }}
                />
              </label>
            );
          })}
          <Button className="btn contact-wide" primary type="submit" icon="next">Preview message</Button>
        </form>
      )}
    </section>
  );
}

export default function Contact({ model }) {
  // The map and form replace the original pair of external calls to action.
  const directory = { blocks: model.blocks.filter(block => block.className !== "cta-panel") };
  return (
    <>
      <div className="contact-layout">
        <LocationMap />
        <MessageForm />
      </div>
      <h2 className="hill-title contact-directory">Club directory</h2>
      <CustomPage pageKey="contact" model={directory} />
    </>
  );
}
