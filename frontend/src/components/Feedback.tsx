export function Loader({ label = 'Chargement…' }: { label?: string }) {
  return <p role="status" className="muted">{label}</p>;
}

export function ErrorMessage({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="alert error">
      <span>{message}</span>
      {onRetry && <button onClick={onRetry}>Réessayer</button>}
    </div>
  );
}

export const TND_PER_EUR = 3.4;

export const formatPrice = (value: number) =>
  `${new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(value)} DT`;

export const formatEuro = (value: number) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value / TND_PER_EUR);
