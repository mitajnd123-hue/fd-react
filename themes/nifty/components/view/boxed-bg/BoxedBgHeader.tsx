export default function BoxedBgHeader() {
  return (
    <div className="offcanvas-header border-bottom p-0 pb-3">
      <div>
        <h4 className="offcanvas-title">Background Images</h4>
        <span className="text-body-secondary">
          Add an image to replace the solid background color
        </span>
      </div>

      <button
        type="button"
        className="btn-close btn-lg text-reset shadow-none"
        data-bs-dismiss="offcanvas"
        aria-label="Close"
      />
    </div>
  );
}
