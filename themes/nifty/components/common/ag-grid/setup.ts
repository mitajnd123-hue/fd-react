import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';

import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';

let agGridSetupDone = false;

export const ensureAgGridSetup = () => {
  if (agGridSetupDone) return;

  ModuleRegistry.registerModules([AllCommunityModule]);
  agGridSetupDone = true;
};
