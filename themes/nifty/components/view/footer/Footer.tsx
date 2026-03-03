// components/footer/Footer.tsx
import ScrollToTopBtn from "./ScrollToTopBtn";
import BoxedBgOffcanvas from "../boxed-bg/BoxedBgOffcanvas";
import { SettingsOffcanvas } from '../settings';


export default function Footer() {
  return (
    <>
      <footer className="mt-auto border-top">
        <div className="content__boxed">
          <div className="content__wrap py-3 py-md-1 d-flex flex-column flex-md-row align-items-md-center">

            <div className="text-nowrap mb-4 mb-md-0">
              Copyright &copy; 2025{" "}
              <a href="#" className="ms-1 btn-link fw-bold">
                My Company
              </a>
            </div>

            <nav className="nav flex-column gap-1 flex-md-row gap-md-3 ms-md-auto">
              <a
                className="nav-link link-offset-3 link-underline-hover px-0"
                href="#"
              >
                Policy Privacy
              </a>
              <a
                className="nav-link link-offset-3 link-underline-hover px-0"
                href="#"
              >
                Terms and conditions
              </a>
              <a
                className="nav-link link-offset-3 link-underline-hover px-0"
                href="#"
              >
                Contact Us
              </a>
            </nav>

          </div>
        </div>
      </footer>
      {/* <ScrollToTopBtn />
    <BoxedBgOffcanvas />
    <SettingsOffcanvas /> */}
    </>

  );
}
