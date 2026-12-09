export const OverviewIcon = ({
  size = 18,
  color = "#767676",
  strokeWidth = 1.75,
  ...props
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    {...props}
  >
    <circle cx="12" cy="12" r="9.5" />
    <path d="M12 11v6" />
    <circle cx="12" cy="7.5" r="1.2" fill={color} stroke="none" />
  </svg>
);

export const TopologyIcon = ({
  size = 18,
  color = "#767676",
  strokeWidth = 1.75,
  ...props
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    {...props}
  >
    <path d="m6.5 19.5 11-15" />
    <path d="m6.5 4.5 11 15" />
    <ellipse cx="12" cy="19.5" rx="5.5" ry="1.8" fill={color} />
    <ellipse cx="12" cy="4.5" rx="5.5" ry="1.8" fill={color} />
  </svg>
);
