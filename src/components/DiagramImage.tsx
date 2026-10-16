import type { DiagramImage as DiagramImageModel } from "../presentation/types";

type DiagramImageProps = { image: DiagramImageModel; className?: string };

// Compartilha a numeração entre o inventário, as peças do passo e o encaixe.
export function DiagramImage({ image, className }: DiagramImageProps) {
  const { src, width, height, crop, holeCenters, holeMarkers } = image;
  if (!crop && !holeCenters?.length && !holeMarkers?.length) {
    return <img className={className} src={src} alt="" draggable={false} />;
  }
  const markers = holeMarkers ?? holeCenters?.map(([x, y], index) => ({ x, y, number: index + 1 }));
  return (
    <svg className={className} viewBox={(crop ?? [0, 0, width, height]).join(" ")} aria-hidden="true" focusable="false">
      <image href={src} width={width} height={height} />
      {markers?.map(({ x, y, number }) => (
        <text className="beam-hole-number" x={x} y={y} key={number}>{number}</text>
      ))}
    </svg>
  );
}
