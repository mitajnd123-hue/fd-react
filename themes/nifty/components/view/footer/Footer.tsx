// components/footer/Footer.tsx
import ScrollToTopBtn from "./ScrollToTopBtn";
import BoxedBgOffcanvas from "../boxed-bg/BoxedBgOffcanvas";
import { SettingsOffcanvas } from '../settings';


export default function Footer() {
  return (
    <>
      <footer className="mt-auto border-top">
        <div className="content__boxed">
          <div className="content__wrap py-3 py-md-1 d-flex justify-content-center align-items-center" style={{ minHeight: '48px' }}>
            <div className="text-center w-100">
              Copyright &copy; 2026{' '}  All rights reserved.
              <a href="#" className="ms-1 btn-link fw-bold">
                Version: {process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0'}
              </a>
            </div>
          </div>
        </div>
      </footer>
      {/* <ScrollToTopBtn />
    <BoxedBgOffcanvas />
    <SettingsOffcanvas /> */}
    </>

  );
}
