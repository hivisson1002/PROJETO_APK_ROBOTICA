import type { PreparationPart } from "../types";

// As marcações são uma camada visual: a foto original permanece intacta.
export function PreparationPartImage({ image }: Pick<PreparationPart, "image">) {
  const { src, width, height, crop, holeCenters } = image;
  if (!crop && !holeCenters?.length) {
    return <img src={src} alt="" draggable={false} />;
  }

  return (
    <svg viewBox={(crop ?? [0, 0, width, height]).join(" ")} aria-hidden="true" focusable="false">
      <image href={src} width={width} height={height} />
      {holeCenters?.map(([x, y], index) => (
        <text className="beam-hole-number" x={x} y={y} key={index}>
          {index + 1}
        </text>
      ))}
    </svg>
  );
}
