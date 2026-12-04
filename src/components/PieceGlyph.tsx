/** The 4-cell block shape of a piece, drawn with plain divs. */
export function PieceGlyph({
  flag,
  className = "",
}: {
  flag: 0 | 1;
  className?: string;
}) {
  return (
    <span
      className={`chip__glyph ${flag === 0 ? "h" : "v"}${className ? ` ${className}` : ""}`}
      aria-hidden="true"
    >
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}
