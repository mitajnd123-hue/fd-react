// components/offcanvas/Offcanvas.tsx
import OffcanvasHeader from "./OffcanvasHeader";
import OffcanvasBody from "./OffcanvasBody";

export default function Offcanvas() {
  return (
    <div id="_dm-offcanvas" className="offcanvas" tabIndex={-1}>
      <OffcanvasHeader />
      <OffcanvasBody />
    </div>
  );
}
