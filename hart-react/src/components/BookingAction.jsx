import { mainAction, rentalStore, school } from "../site";
import { countAction } from "../metrics";
import { Button } from "./Button";

const tickets = { ...mainAction, icon: "ticket" };
const actions = {
  "snow-school": { href: school, label: "Book a lesson", icon: "lesson", metric: "school-booking" },
  "pre-book-equipment": {
    href: rentalStore, label: "Reserve equipment", icon: "goggles", metric: "rental-checkout",
  },
  rentals: { to: "/pre-book-equipment", label: "Reserve equipment", icon: "goggles" },
  "2627-rates": { href: "#choose-pass", label: "Choose a season pass", icon: "ticket" },
};

export default function BookingAction({ page, children, primary = true, ...props }) {
  const { label, icon, metric, to, href } = actions[page] ?? tickets;
  return (
    <Button
      {...(to ? { to } : { href })}
      icon={icon}
      primary={primary}
      onClick={metric ? () => countAction(metric) : undefined}
      {...props}
    >
      {children ?? label}
    </Button>
  );
}
