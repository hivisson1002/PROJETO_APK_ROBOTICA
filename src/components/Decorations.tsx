type LegoDecorProps = {
  variant: "vivid" | "pastel";
};

const brickClasses = [
  "brick brick-red brick-a",
  "brick brick-green brick-b",
  "brick brick-blue brick-c",
  "brick brick-yellow brick-d",
  "brick brick-green brick-e",
  "brick brick-yellow brick-f",
  "brick brick-blue brick-g",
  "brick brick-red brick-h",
];

const tileColors = [
  "red",
  "green",
  "blue",
  "yellow",
  "red",
  "green",
  "blue",
  "yellow",
  "yellow",
  "blue",
  "red",
  "green",
  "blue",
  "green",
  "yellow",
  "red",
];

export function DecorativeBricks() {
  return (
    <>
      {brickClasses.map((className) => (
        <div key={className} className={className} aria-hidden="true" />
      ))}
    </>
  );
}

export function LegoDecor({ variant }: LegoDecorProps) {
  return (
    <div className={`lego-decor ${variant}`} aria-hidden="true">
      {tileColors.map((color, index) => (
        <span key={index} className={`tile t${index + 1} ${color}`} />
      ))}
    </div>
  );
}
