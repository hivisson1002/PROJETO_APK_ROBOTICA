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

export function DecorativeBricks() {
  return (
    <>
      {brickClasses.map((className) => (
        <div key={className} className={className} aria-hidden="true" />
      ))}
    </>
  );
}
