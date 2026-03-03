import { ASSET_BASE } from "@/themes/nifty/utils/assets";

export const boxedBgData = {
  blurred: Array.from({ length: 16 }, (_, i) =>
    `${ASSET_BASE}/premium/boxed-bg/blurred/thumbs/${i + 1}.jpg`
  ),
  polygon: Array.from({ length: 16 }, (_, i) =>
    `${ASSET_BASE}/premium/boxed-bg/polygon/thumbs/${i + 1}.jpg`
  ),
  abstract: Array.from({ length: 16 }, (_, i) =>
    `${ASSET_BASE}/premium/boxed-bg/abstract/thumbs/${i + 1}.jpg`
  ),
};
