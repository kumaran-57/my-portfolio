export default function Loading() {
  return (
    <div role="status" aria-busy="true" className="route-loading" data-no-slice>
      <span className="sr-only">Loading page</span>
      <div className="route-loading-signal" aria-hidden="true">
        <span /><span /><span /><span /><span />
        <div className="route-loading-pulse" />
      </div>
    </div>
  );
}
