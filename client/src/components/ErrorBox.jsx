// Shows the API's error message plus any details (validation problems, stock shortages).
function line(d) {
  if (d.field !== undefined) return `${d.field || "request"}: ${d.message}`;
  const name = d.ingredient || d.product;
  return `${name}: need ${d.needed}${d.unit ? " " + d.unit : ""}, have ${d.available}`;
}

export default function ErrorBox({ error }) {
  if (!error) return null;
  return (
    <div className="alert error">
      <strong>{error.message}</strong>
      {error.details?.length > 0 && (
        <ul>
          {error.details.map((d, i) => (
            <li key={i}>{typeof d === "string" ? d : line(d)}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
