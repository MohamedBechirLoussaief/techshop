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

export const formatPrice = (value: number) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value);
