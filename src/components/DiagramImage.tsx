import type { DiagramImage as DiagramImageModel } from "../presentation/types";

type DiagramImageProps = { image: DiagramImageModel; className?: string; scale?: number };

// Compartilha a numeração entre o inventário, as peças do passo e o encaixe.
export function DiagramImage({ image, className, scale = 1 }: DiagramImageProps) {
  const { src, width, height, crop, holeCenters, holeMarkers } = image;
  const style = scale === 1 ? undefined : { transform: `scale(${scale})` };
  if (!crop && !holeCenters?.length && !holeMarkers?.length) {
    return <img className={className} style={style} src={src} alt="" draggable={false} />;
  }
  const markers = holeMarkers ?? holeCenters?.map(([x, y], index) => ({ x, y, number: index + 1 }));
  return (
    <svg className={className} style={style} viewBox={(crop ?? [0, 0, width, height]).join(" ")} aria-hidden="true" focusable="false">
      <image href={src} width={width} height={height} />
      {markers?.map(({ x, y, number }) => (
        <text className="beam-hole-number" x={x} y={y} key={number}
          style={image.holeNumberSize ? { fontSize: image.holeNumberSize } : undefined}>{number}</text>
      ))}
    </svg>
  );
}
