import Image from 'next/image';
import { ASSET_BASE } from "@/themes/nifty/utils/assets";

export default function Notifications() {
  return (
    <div className="dropdown">
      <button
        className="header__btn btn btn-icon btn-sm"
        type="button"
        data-bs-toggle="dropdown"
        aria-expanded="false"
      >
        <span className="position-relative d-block">
          <i className="psi-bell"></i>
          <span className="badge badge-super rounded-pill bg-danger p-1"></span>
        </span>
      </button>

      <div className="dropdown-menu dropdown-menu-end w-md-300px">
        <div className="border-bottom px-3 py-2 mb-3">
          <h5>Notifications</h5>
        </div>
        <div className="list-group list-group-borderless">
          {/* List item */}
          <div className="list-group-item list-group-item-action d-flex align-items-center mb-3">
            <div className="flex-shrink-0 me-3">
              <i className="psi-data-settings text-danger fs-2" />
            </div>
            <div className="flex-grow-1">
              <a
                href="#"
                className="h6 fw-normal d-block mb-0 stretched-link text-decoration-none"
              >
                Your storage is full
              </a>
              <small className="text-body-secondary">
                Local storage is nearly full.
              </small>
            </div>
          </div>
          {/* List item */}
          <div className="list-group-item list-group-item-action d-flex align-items-center mb-3">
            <div className="flex-shrink-0 me-3">
              <i className="psi-pen-5 text-info fs-2" />
            </div>
            <div className="flex-grow-1">
              <a
                href="#"
                className="h6 fw-normal d-block mb-0 stretched-link text-decoration-none"
              >
                Writing a New Article
              </a>
              <small className="text-body-secondary">
                Wrote a news article for the John Mike
              </small>
            </div>
          </div>
          {/* List item */}
          <div className="list-group-item list-group-item-action d-flex align-items-start mb-3">
            <div className="flex-shrink-0 me-3">
              <i className="psi-speech-bubble-3 text-success fs-2" />
            </div>
            <div className="flex-grow-1">
              <div className="d-flex justify-content-between align-items-start">
                <a
                  href="#"
                  className="h6 fw-normal mb-0 stretched-link text-decoration-none"
                >
                  Comment sorting
                </a>
                <span className="badge bg-info rounded ms-auto">NEW</span>
              </div>
              <small className="text-body-secondary">
                You have 1,256 unsorted comments.
              </small>
            </div>
          </div>
          {/* List item */}
          <div className="list-group-item list-group-item-action d-flex align-items-start mb-3">
            <div className="flex-shrink-0 me-3">
              <Image
                className="img-xs rounded-circle"
                src={`${ASSET_BASE}/img/profile-photos/7.png`}
                alt="Profile Picture"
                width={32}
                height={32}
                loading="lazy"
              />
            </div>
            <div className="flex-grow-1">
              <a
                href="#"
                className="h6 fw-normal d-block mb-0 stretched-link text-decoration-none"
              >
                Lucy Sent you a message
              </a>
              <small className="text-body-secondary">30 minutes ago</small>
            </div>
          </div>
          {/* List item */}
          <div className="list-group-item list-group-item-action d-flex align-items-start mb-3">
            <div className="flex-shrink-0 me-3">
              <Image
                className="img-xs rounded-circle"
                src={`${ASSET_BASE}/img/profile-photos/3.png`}
                alt="Profile Picture"
                width={32}
                height={32}
                loading="lazy"
              />
            </div>
            <div className="flex-grow-1">
              <a
                href="#"
                className="h6 fw-normal d-block mb-0 stretched-link text-decoration-none"
              >
                Jackson Sent you a message
              </a>
              <small className="text-body-secondary">1 hours ago</small>
            </div>
          </div>
          <div className="text-center mb-2">
            <a href="#" className="btn-link text-primary icon-link icon-link-hover">
              Show all Notifications
              <i className="bi psi-arrow-out-right" />
            </a>
          </div>
        </div>
      </div>

    </div>
  );
}
