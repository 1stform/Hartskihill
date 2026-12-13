import { Link } from "react-router-dom";
import { asset, routeFor } from "../site";

// A link that stays inside the React app when it points to one of the site's
// pages, and a normal link otherwise (other sites, mail, phone, PDFs).
export default function SiteLink({ href, children, ...rest }) {
  const to = routeFor(href);
  return to ? (
    <Link to={to} state={to === "/2627-rates" ? { reviewed: true } : undefined} {...rest}>
      {children}
    </Link>
  ) : (
    <a href={asset(href)} {...rest}>
      {children}
    </a>
  );
}
