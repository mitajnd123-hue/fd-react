import BoxedBgHeader from "./BoxedBgHeader";
import BoxedBgCategory from "./BoxedBgCategory";
import { boxedBgData } from "./boxedBg.data";

export default function BoxedBgOffcanvas() {
  return (
    <div
      id="_dm-boxedBgContent"
      className="_dm-boxbg offcanvas offcanvas-bottom"
      data-bs-scroll="true"
      tabIndex={-1}
    >
      <div className="offcanvas-body px-4">

        <BoxedBgHeader />

        <div id="_dm-boxedBgContainer" className="row mt-3">
          <BoxedBgCategory
            title="Blurred"
            images={boxedBgData.blurred}
          />

          <BoxedBgCategory
            title="Polygon & Geometric"
            images={boxedBgData.polygon}
            extraClass="mb-4"
          />

          <BoxedBgCategory
            title="Abstract"
            images={boxedBgData.abstract}
          />
        </div>

      </div>
    </div>
  );
}
