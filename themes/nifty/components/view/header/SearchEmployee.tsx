
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAttendanceOrg, getInitials, getAvatarColor, type Employee } from "@/hooks/useAttendanceOrg";
import { useAttendanceEmployeeStore } from "@/stores/useAttendanceEmployeeStore";

export default function SearchEmployee() {
    const [query, setQuery] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const { data, isLoading, isError, isFetched } = useAttendanceOrg();
    const employees = data?.employees ?? [];
    const canViewDropdown = data?.canViewDropdown ?? false;

    const { selectedEmployee, setSelectedEmployee, clearSelectedEmployee } = useAttendanceEmployeeStore();
    const router = useRouter();
    const pathname = usePathname();
    const isAttendancePage = pathname.endsWith('/attendance');

    useEffect(() => {
        if (!isAttendancePage) {
            clearSelectedEmployee();
            setQuery("");
            setIsOpen(false);
        }
    }, [isAttendancePage, clearSelectedEmployee]);

    const filteredEmployees = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();

        if (!normalizedQuery) {
            return employees;
        }

        return employees.filter((employee) =>
            employee.name.toLowerCase().includes(normalizedQuery)
        );
    }, [employees, query]);

    const handleEmployeeSelect = (employee: Employee) => {
        setSelectedEmployee(employee);
        setIsOpen(false);
        setQuery("");
        if (!isAttendancePage) {
            router.push('/attendance');
        }
    };

    const buttonLabel = selectedEmployee?.name ?? "Search Employee";
    if (isFetched && !isLoading && !isError && !canViewDropdown) {
        return null;
    }

    return (
        <div className="dropdown">
            <button
                type="button"
                className="btn btn-outline-primary btn-sm d-flex align-items-center gap-2 px-4 py-2 fw-semibold rounded-lg border border-primary-subtle hover-shadow"
                data-bs-toggle="dropdown"
                aria-expanded={isOpen}
                onClick={() => setIsOpen((previous) => !previous)}
            >
                <i className="pli-magnifi-glass fs-6"></i>
                <span className="text-truncate attn-searchButtonLabel">{buttonLabel}</span>
                <i className="pli-arrow-down-2 ms-2"></i>
            </button>

            <ul
                className="dropdown-menu border-0 rounded-lg shadow-lg mt-2 attn-searchDropdownMenu"
            >
                <li className="p-3 border-bottom">
                    <div className="d-flex align-items-center justify-content-between mb-3">
                        <h6 className="mb-0 fw-bold">Find Employee</h6>
                        <span className="badge bg-primary rounded-circle d-flex align-items-center justify-content-center attn-searchCountBadge">
                            {filteredEmployees.length}
                        </span>
                    </div>

                    <div className="input-group input-group-sm rounded-lg overflow-hidden">
                        <span className="input-group-text border border-secondary-subtle">
                            <i className="pli-magnifi-glass text-primary"></i>
                        </span>
                        <input
                            type="text"
                            className="form-control border-secondary-subtle focus-ring border-radius-0"
                            placeholder="Search by name..."
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            autoFocus
                        />
                    </div>
                </li>

                {isLoading ? (
                    <li className="text-center py-4 text-body-secondary">Loading employees...</li>
                ) : isError ? (
                    <li className="text-center py-4 text-danger">Failed to load employees</li>
                ) : filteredEmployees.length > 0 ? (
                    <li className="py-2">
                        {filteredEmployees.map((employee, index) => {
                            const isSelected = selectedEmployee?.id === employee.id;
                            return (
                                <button
                                    key={employee.id}
                                    type="button"
                                    className={`dropdown-item d-flex align-items-center gap-3 px-3 py-2 text-decoration-none border-0 rounded-0 transition-all ${isSelected
                                            ? "attn-searchItemSelected"
                                            : index % 2 === 0
                                                ? "attn-searchItemDefault"
                                                : "attn-searchItemAlternate"
                                        }`}
                                    onClick={() => handleEmployeeSelect(employee)}
                                >
                                    <span
                                        className={`d-flex align-items-center justify-content-center rounded-circle fw-bold text-white flex-shrink-0 bg-${getAvatarColor(employee.name)} attn-searchAvatar`}
                                    >
                                        {getInitials(employee.name)}
                                    </span>
                                    <div className="text-start flex-grow-1">
                                        <div className="fw-semibold text-dark text-truncate">{employee.name}</div>
                                        <small className="text-secondary">ID: {employee.id}</small>
                                    </div>
                                    {isSelected && (
                                        <i className="pli-check text-primary small"></i>
                                    )}
                                </button>
                            );
                        })}
                    </li>
                ) : (
                    <li className="text-center py-5">
                        <div className="mb-2">
                            <i className="psi-magnifi-glass fs-3 text-secondary-subtle opacity-50"></i>
                        </div>
                        <div className="text-secondary fw-500">No employee found</div>
                        <small className="text-secondary-subtle">Try a different search term</small>
                    </li>
                )}
            </ul>
        </div>
    );
}