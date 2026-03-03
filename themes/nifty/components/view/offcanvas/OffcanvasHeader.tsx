// components/offcanvas/OffcanvasHeader.tsx
export default function OffcanvasHeader() {
  return (
    <div className="offcanvas-header">
      <h5 className="offcanvas-title">Offcanvas Header</h5>

      <button
        type="button"
        className="btn-close btn-lg text-reset"
        data-bs-dismiss="offcanvas"
        aria-label="Close"
      />
    </div>
  );
}
