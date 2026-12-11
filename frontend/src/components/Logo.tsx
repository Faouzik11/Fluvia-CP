interface Props {
  /** ukuran kecil untuk footer / ruang sempit */
  small?: boolean;
  /** varian terang untuk latar gelap */
  light?: boolean;
  className?: string;
}

export default function Logo({ small = false, light = false, className }: Props) {
  const classes = [
    "logo",
    small ? "logo--sm" : "",
    light ? "logo--light" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classes} aria-label="Fluvia">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={light ? "/images/fluvia-logo-white.png" : "/images/fluvia-logo.png"}
        alt=""
        aria-hidden
        className={small ? "h-auto w-20" : "h-auto w-24"}
      />
    </span>
  );
}
