import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface EmployeeEditState {
  selectedEmployeeId: string | number | null;
  setSelectedEmployeeId: (id: string | number | null) => void;
}

export const useEmployeeEditStore = create<EmployeeEditState>()(
  persist(
    (set) => ({
      selectedEmployeeId: null,
      setSelectedEmployeeId: (id) => set({ selectedEmployeeId: id }),
    }),
    {
      name: 'employee-edit-store',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
