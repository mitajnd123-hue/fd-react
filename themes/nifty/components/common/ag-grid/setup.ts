import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import { ASSET_BASE } from '../../../utils/assets';
 
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';
 
const AG_TABLES_STYLESHEET_ID = 'nifty-ag-tables-stylesheet';
 
let agGridSetupDone = false;
 
export const ensureAgGridSetup = () => {
  if (agGridSetupDone) return;
 
  if (typeof document !== 'undefined' && !document.getElementById(AG_TABLES_STYLESHEET_ID)) {
    const link = document.createElement('link');
    link.id = AG_TABLES_STYLESHEET_ID;
    link.rel = 'stylesheet';
    link.href = `${ASSET_BASE}/css/agtables/ag-tables.css`;
    document.head.appendChild(link);
  }
 
  ModuleRegistry.registerModules([AllCommunityModule]);
  agGridSetupDone = true;
};