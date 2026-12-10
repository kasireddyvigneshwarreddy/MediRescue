export default function LoadingState({ message = 'Loading information...' }) {
  return (
    <div className="spinner-wrap" role="status" aria-live="polite" aria-busy="true">
      <div className="spinner" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}
