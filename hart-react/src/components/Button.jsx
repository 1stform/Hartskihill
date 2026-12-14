import { Link } from "react-router-dom";
import Icon from "./Icon";

// Keep native navigation, downloads and form behaviour while sharing the
// same icon, label, focus and touch-target styles across visitor pages.
export function Button({ as, icon, primary, className, children, ...props }) {
  const Control = as ?? (props.to != null ? Link : props.href != null ? "a" : "button");
  const base = className ?? (Control === "button" && !primary ? "" : "btn");
  const classes = [base, primary && "btn--primary"].filter(Boolean).join(" ");
  return (
    <Control
      type={Control === "button" ? "button" : undefined}
      className={classes || undefined}
      {...props}
    >
      {icon && <Icon name={icon} />}
      {children}
    </Control>
  );
}

export function ChoiceGroup({ label, options, value, onChange, className = "choices", ...props }) {
  return (
    <div className={className} role="group" aria-label={label} {...props}>
      {options.map(option => (
        <Button
          key={option.value}
          icon={option.icon}
          aria-label={option.accessibleName}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
