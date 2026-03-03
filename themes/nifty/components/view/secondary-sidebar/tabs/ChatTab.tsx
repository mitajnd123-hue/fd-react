import Image from 'next/image';
import { ASSET_BASE } from "@/themes/nifty/utils/assets";
// components/sidebar/tabs/ChatTab.tsx
export default function ChatTab() {
  return (
    <div
      id="nav-chat"
      className="tab-pane fade py-4 show active"
      role="tabpanel"
    >
      <h5 className="px-3">Family</h5>

      <div className="list-group list-group-borderless">
        {[
          ["2.png", "Stephen Tran", "Available"],
          ["8.png", "Betty Murphy", "Idle"],
          ["7.png", "Brittany Meyer", "I think so!"],
          ["4.png", "Jack George", "Last seen 2 hours ago"],
        ].map(([img, name, status]) => (
          <div
            key={name}
            className="list-group-item list-group-item-action d-flex align-items-start mb-2"
          >
            <div className="flex-shrink-0 me-3">
              <Image
                className="img-xs rounded-circle"
                src={`${ASSET_BASE}/img/profile-photos/${img}`}
                alt={name}
                width={32}
                height={32}
                loading="lazy"
              />
            </div>
            <div className="flex-grow-1">
              <a className="h6 d-block mb-0 stretched-link text-decoration-none" href="#">
                {name}
              </a>
              <small className="text-body-secondary">{status}</small>
            </div>
          </div>
        ))}
      </div>

      <h5 className="d-flex mt-5 px-3">
        Friends <span className="badge bg-success ms-auto">587 +</span>
      </h5>

      <div className="list-group list-group-borderless">
        <a className="list-group-item list-group-item-action" href="#">
          <span className="bg-success rounded-circle p-1 me-2 d-inline-block" />
          Joey K. Greyson
        </a>
        <a className="list-group-item list-group-item-action" href="#">
          <span className="bg-info rounded-circle p-1 me-2 d-inline-block" />
          Andrea Branden
        </a>
      </div>

      <div className="p-3 mt-5 rounded bg-info-subtle text-info-emphasis">
        <h5>News</h5>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit.
        </p>
        <small className="fst-italic">Last Update : Today 13:54</small>
      </div>
    </div>
  );
}
