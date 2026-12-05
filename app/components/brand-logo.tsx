const lockup = (process.env.MOUTHFOLIO_BASE_PATH ?? "") + "/brand/variants/on-light/lockup.svg";

export function BrandLogo({ width = 154 }: { width?: number }) {
  return <img className="mouthfolio-logo" src={lockup} alt="Mouthfolio" width={width} height={Math.round(width * 84 / 460)} />;
}
