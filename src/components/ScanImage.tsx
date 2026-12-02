import type { CardBack } from "../lib/pikachu";
/** Display original pixels through an SVG viewport; source files stay untouched. */
export default function ScanImage({scan,alt,className=""}: {scan:Pick<CardBack, "image" | "width" | "height" | "rotation" | "crop">;alt:string;className?:string}) {
  const crop=scan.crop;
  const x=crop ? crop[0]*scan.width : 0, y=crop ? crop[1]*scan.height : 0;
  const w=crop ? crop[2]*scan.width : scan.width, h=crop ? crop[3]*scan.height : scan.height;
  const angle=((scan.rotation || 0)%360+360)%360;
  const swapped=angle===90 || angle===270;
  const transform=angle===90 ? `translate(${h},0) rotate(90)` : angle===180 ? `translate(${w},${h}) rotate(180)` : angle===270 ? `translate(0,${w}) rotate(-90)` : undefined;
  return <svg className={className} viewBox={`0 0 ${swapped?h:w} ${swapped?w:h}`} role="img" aria-label={alt} preserveAspectRatio="xMidYMid meet"><title>{alt}</title><g transform={transform}><svg width={w} height={h} viewBox={`${x} ${y} ${w} ${h}`} overflow="hidden"><image href={scan.image} width={scan.width} height={scan.height}/></svg></g></svg>;
}
