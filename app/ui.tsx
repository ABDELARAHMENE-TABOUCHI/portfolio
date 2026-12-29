const paths = {
  chat: "M3 4h18v13H10l-6 4v-4H3zM7 10h.1m4.9 0h.1m4.9 0h.1",
  expand: "M3 10V3h7m4 0h7v7M3 14v7h7m4 0h7v-7",
  focus:
    "M3 8V3h5m8 0h5v5m0 8v5h-5M8 21H3v-5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z",
  pulse: "M3 11V3h18v8M3 17v4h18v-4M1 14h6l3-7 4 11 3-6 2 2h4",
  face: "M2 8V3h5m10 0h5v5m0 8v5h-5M7 21H2v-5M8 9v2m8-2v2m-8 3q4 5 8 0",
  index:
    "M4 4h16M4 9h6m-6 5h4m-4 5h6m10-5a4 4 0 1 1-8 0 4 4 0 1 1 8 0zm-1 3 4 4",
  split:
    "M4 21 20 3M3 5h4M5 3v4m2 2h4m-2-2v4m12 2a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm-5 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  dna: "M5 2c0 11 14 9 14 20M19 2C19 13 5 11 5 22M6 5h12M6 19h12M9 9h6m-6 6h6",
  cap: "M1 9l11-6 11 6-11 6zM5 12v5q7 6 14 0v-5m3-2v8",
  cube: "M12 2 2 7v10l10 5 10-5V7L12 2Zm0 20V12L2 7m10 5 10-5",
  chip: "M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3m4 4h3m-3 6h3M9 19v3m6-3v3M2 9h3m-3 6h3",
  data: "M3 6a9 3.5 0 1 1 18 0 9 3.5 0 1 1-18 0v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0",
  layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  code: "M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18",
  arrow: "M3 12h18m-7-7 7 7-7 7",
  back: "M21 12H3m7 7-7-7 7-7",
  up: "M12 21V3m-7 7 7-7 7 7",
  external: "M5 19 19 5M6 5h13v13",
  file: "M4 2h10l6 6v14H4zm10 0v6h6M8 12h8m-8 4h6",
  pin: "M12 22S4 14.8 4 9.5a8 8 0 1 1 16 0C20 14.8 12 22 12 22ZM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  route: "m2 18 5-13h4l4 9h4l2-6M2 18h11m5 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z",
  chevron: "m6 9 6 6 6-6",
  upload: "M12 16V2m-5 5 5-5 5 5M4 16v5h16v-5",
  download: "M12 2v14m-5-5 5 5 5-5M4 16v5h16v-5",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6",
  close: "M5 5l14 14M5 19 19 5",
  bars: "M3 8h18M3 16h18",
  check: "m3 12 6 6L21 6",
  copy: "M8 8h13v13H8zM4 15H2V2h13v2",
  restart: "M3 4v6h6M4 9a9 9 0 1 1 .5 8",
  shuffle:
    "M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3m0-18 3 3-3 3M3 18h3c2 0 3-1 4-3m4-6c1-2 2-3 4-3h3",
  play: "M6 3v18l15-9z",
  pause: "M8 4v16M16 4v16",
  mail: "M2 4h20v16H2zM2 5l10 8L22 5",
  next: "m6 5 7 7-7 7m12-14v14",
};
export function Icon({
  name,
  size = 19,
}: {
  name: keyof typeof paths;
  size?: number;
}) {
  return (
    <svg
      className={"icon icon-" + name}
      width={size}
      height={size}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === "pause" ? 3 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path key={name} pathLength="1" d={paths[name]} />
    </svg>
  );
}
export function Mark() {
  return (
    <svg
      className="logo"
      viewBox="0 0 57 32"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M0 31 21 1h9l4 30h-9l-2-19L10 31zM33 1h24l-4 7h-6l-6 23h-5l-1.2-11.4L38 8h-4z" />
      <path d="m13 31 5.6-8h3.5l.9 8z" fill="#f9ffef" />
    </svg>
  );
}
export function SectionTitle({
  num,
  label,
  title,
}: {
  num: string;
  label: string;
  title: string;
}) {
  return (
    <div className="section-title">
      <span className="kicker">
        {num} <span>/</span> {label}
      </span>
      <h2>
        {title}
        <em>.</em>
      </h2>
    </div>
  );
}
