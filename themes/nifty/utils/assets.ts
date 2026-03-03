import { getAssetBase } from "../../utils/assetPath";

const ASSET_THEME = process.env.NEXT_PUBLIC_ACTIVE_THEME;

export const ASSET_BASE = getAssetBase(ASSET_THEME);
