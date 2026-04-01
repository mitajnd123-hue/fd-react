'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import Card from '../../../ui-element/Card';
import Button from '../../../ui-element/Button';
import BallSpinLoading from "@/themes/nifty/components/common/BallSpinLoading";
import { useEmployeeById, useEmployeeCreateData, useUpdateEmployee, EmployeeUpdateData } from '@/hooks/employee/useEmployee';
import {
    mapApiFieldErrors,
    normalizeDateForForm,
    normalizeEmployeeInputValue,
    normalizeOptions,
    resolveSelectValue,
    validateEmployeeFormData,
} from '../employee-shared/formUtils';

const normalizeGenderValue = (value: unknown): string => {
    const normalized = String(value ?? '').trim().toLowerCase();
    if (normalized === '1' || normalized === 'male' || normalized === 'm') return 'Male';
    if (normalized === '2' || normalized === 'female' || normalized === 'f') return 'Female';
    if (normalized) return 'Others';
    return '';
};

const normalizeMaritalStatusValue = (value: unknown): string => {
    const normalized = String(value ?? '').trim().toLowerCase();
    if (!normalized) return '';

    if (['1', 'single', 'unmarried'].includes(normalized)) return 'single';
    if (['2', 'married'].includes(normalized)) return 'married';
    if (['3', 'divorced'].includes(normalized)) return 'divorced';
    if (['4', 'widowed', 'widow'].includes(normalized)) return 'widowed';

    return normalized;
};

const initialFormData: EmployeeUpdateData = {
    employeeCode: '',
    firstName: '',
    middleName: '',
    lastName: '',
    nickName: '',
    gender: '',
    maritalStatus: '',
    dob: '',
    joiningDate: '',
    lastAppraisalDate: '',
    nextAppraisalDate: '',
    jobTitle: '',
    jobCategory: '',
    eeoCategoryCode: '',
    workStation: '',
    streetAddress1: '',
    streetAddress2: '',
    city: '',
    country: '',
    nationality: '',
    state: '',
    zipCode: '',
    mobileNumber: '',
    workTelephone: '',
    workEmail: '',
    reportsTo: '',
    status: 'active',
};

export default function EmployeeEdit() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const employeeId = searchParams.get('id');

    const { data: employee, isLoading, error } = useEmployeeById(employeeId || '');
    const { data: createData, isLoading: createDataLoading } = useEmployeeCreateData();
    const updateMutation = useUpdateEmployee();

    const jobTitleOptions = useMemo(
        () => normalizeOptions(createData?.jobTitle),
        [createData?.jobTitle]
    );
    const jobCategoryOptions = useMemo(
        () => normalizeOptions(createData?.jobcategoryList),
        [createData?.jobcategoryList]
    );
    const workStationOptions = useMemo(
        () => normalizeOptions(createData?.workstationList),
        [createData?.workstationList]
    );
    const countryOptions = useMemo(
        () => normalizeOptions(createData?.countryList),
        [createData?.countryList]
    );
    const provinceOptions = useMemo(
        () => normalizeOptions(createData?.provinceList),
        [createData?.provinceList]
    );
    const nationalityOptions = useMemo(
        () => normalizeOptions(createData?.nationalityList),
        [createData?.nationalityList]
    );
    const maritalStatusOptions = useMemo(
        () => [
            { value: 'single', label: 'Single' },
            { value: 'married', label: 'Married' },
            { value: 'divorced', label: 'Divorced' },
            { value: 'widowed', label: 'Widowed' },
        ],
        []
    );
    const genderOptions = useMemo(
        () => [
            { value: 'Male', label: 'Male' },
            { value: 'Female', label: 'Female' },
            { value: 'Others', label: 'Others' },
        ],
        []
    );

    const [formData, setFormData] = useState<EmployeeUpdateData>(initialFormData);
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});
    const [submitError, setSubmitError] = useState<string>('');
    const [submitSuccess, setSubmitSuccess] = useState<string>('');

    useEffect(() => {
        if (!employee) return;
        setFormData(prev => ({
            ...prev,
            employeeCode: employee.employeeCode || '',
            firstName: employee.firstName || '',
            middleName: employee.middleName || '',
            lastName: employee.lastName || '',
            nickName: employee.nickName || '',
            gender: resolveSelectValue(normalizeGenderValue(employee.gender), genderOptions),
            maritalStatus: resolveSelectValue(normalizeMaritalStatusValue(employee.maritalStatus), maritalStatusOptions),
            dob: normalizeDateForForm(employee.dob || ''),
            joiningDate: normalizeDateForForm(employee.joiningDate || ''),
            lastAppraisalDate: normalizeDateForForm(employee.lastAppraisalDate || ''),
            nextAppraisalDate: normalizeDateForForm(employee.nextAppraisalDate || ''),
            jobTitle: resolveSelectValue(employee.jobTitle, jobTitleOptions),
            jobCategory: resolveSelectValue(employee.jobCategory, jobCategoryOptions),
            eeoCategoryCode: employee.eeoCategoryCode || employee.jobCategory || '',
            workStation: resolveSelectValue(employee.workStation, workStationOptions),
            streetAddress1: employee.streetAddress1 || '',
            streetAddress2: employee.streetAddress2 || '',
            city: employee.city || '',
            country: resolveSelectValue(employee.country, countryOptions),
            nationality: resolveSelectValue(employee.nationality, nationalityOptions),
            state: resolveSelectValue(employee.state, provinceOptions),
            zipCode: employee.zipCode || '',
            workEmail: employee.email || '',
            mobileNumber: employee.phone || '',
            workTelephone: employee.workTelephone || '',
            status: employee.status || 'active',
        }));
    }, [
        employee,
        jobTitleOptions,
        jobCategoryOptions,
        workStationOptions,
        countryOptions,
        nationalityOptions,
        provinceOptions,
        maritalStatusOptions,
        genderOptions,
    ]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const nextValue = normalizeEmployeeInputValue(name, value);

        // Keep Job Category and EEO Category Code aligned (both map to backend `eeo_cat_code`).
        if (name === 'jobCategory') {
            setFormData(prev => ({ ...prev, jobCategory: nextValue, eeoCategoryCode: nextValue }));
        } else {
            setFormData(prev => ({ ...prev, [name]: nextValue }));
        }
        if (formErrors[name]) {
            setFormErrors(prev => {
                const nextErrors = { ...prev };
                delete nextErrors[name];
                return nextErrors;
            });
        }
    };

    const validateForm = () => {
        const nextErrors = validateEmployeeFormData(formData, {
            requireStatus: false,
            requireMobileNumber: false,
            requireWorkEmail: false,
        });

        setFormErrors(nextErrors);

        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitError('');
        setSubmitSuccess('');

        if (!employeeId) {
            setSubmitError('Employee ID is missing');
            return;
        }

        if (!validateForm()) {
            return;
        }

        try {
            await updateMutation.mutateAsync({ id: employeeId, data: formData });
            setSubmitSuccess('Employee updated successfully!');
            setTimeout(() => {
                router.push('/org/employee-list');
            }, 2000);
        } catch (error) {
            const { submitError: message, fieldErrors } = mapApiFieldErrors(error);
            if (Object.keys(fieldErrors).length > 0) {
                setFormErrors(fieldErrors);
            }
            setSubmitError(message || 'Failed to update employee');
        }
    };

    const handleCancel = () => {
        router.push('/org/employee-list');
    };

    if (!employeeId) {
        return (
            <div className="content__boxed">
                <PageHeader
                    title="Error"
                    breadcrumbs={[
                        { label: <i className="pli-home" aria-label="Home"></i>, url: '/' },
                        { label: 'ORG', url: '#' },
                        { label: 'Employee Edit', active: true }
                    ]}
                />
                <Card>
                    <div className="card-body">
                        <div className="alert alert-danger">
                            <strong>Error:</strong> Employee ID is required
                        </div>
                        <Button className="btn btn-secondary" onClick={handleCancel}>
                            Back to List
                        </Button>
                    </div>
                </Card>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="content__boxed">
                <PageHeader
                    title="Edit Employee"
                    breadcrumbs={[
                        { label: <i className="pli-home" aria-label="Home"></i>, url: '/' },
                        { label: 'ORG', url: '#' },
                        { label: 'Employee List', url: '/org/employee-list' },
                        { label: 'Edit', active: true }
                    ]}
                />
                <Card>
                    <div className="card-body text-center py-5">
                        <BallSpinLoading />
                        <p className="mt-3">Loading employee data...</p>
                    </div>
                </Card>
            </div>
        );
    }

    if (error || !employee) {
        return (
            <div className="content__boxed">
                <PageHeader
                    title="Error"
                    breadcrumbs={[
                        { label: <i className="pli-home" aria-label="Home"></i>, url: '/' },
                        { label: 'ORG', url: '#' },
                        { label: 'Employee List', url: '/org/employee-list' },
                        { label: 'Edit', active: true }
                    ]}
                />
                <Card>
                    <div className="card-body">
                        <div className="alert alert-danger">
                            <strong>Error:</strong> {error instanceof Error ? error.message : 'Failed to load employee'}
                        </div>
                        <Button className="btn btn-secondary" onClick={handleCancel}>
                            Back to List
                        </Button>
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <div className="content__boxed">
            <PageHeader
                title="Edit Employee"
                breadcrumbs={[
                    { label: <i className="pli-home" aria-label="Home"></i>, url: '/' },
                    { label: 'ORG', url: '#' },
                    { label: 'Employee List', url: '/org/employee-list' },
                    { label: 'Edit', active: true }
                ]}
            />

            <Card>
                <div className="card-body">
                    <h5 className="card-title mb-4">Employee Information</h5>

                    {submitError && (
                        <div className="alert alert-danger alert-dismissible fade show" role="alert">
                            <strong>Error:</strong> {submitError}
                            <button
                                type="button"
                                className="btn-close"
                                onClick={() => setSubmitError('')}
                                aria-label="Close"
                            ></button>
                        </div>
                    )}

                    {submitSuccess && (
                        <div className="alert alert-success alert-dismissible fade show" role="alert">
                            <strong>Success:</strong> {submitSuccess}
                            <button
                                type="button"
                                className="btn-close"
                                onClick={() => setSubmitSuccess('')}
                                aria-label="Close"
                            ></button>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label htmlFor="employeeCode" className="form-label">Employee Code <span className="text-danger">*</span></label>
                                <input
                                    type="text"
                                    className={`form-control ${formErrors.employeeCode ? 'is-invalid' : ''}`}
                                    id="employeeCode"
                                    name="employeeCode"
                                    value={formData.employeeCode}
                                    onChange={handleInputChange}
                                    placeholder="Enter employee code"
                                />
                                {formErrors.employeeCode && (
                                    <div className="invalid-feedback">{formErrors.employeeCode}</div>
                                )}
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="status" className="form-label">Status </label>
                                <select
                                    className={`form-select ${formErrors.status ? 'is-invalid' : ''}`}
                                    id="status"
                                    name="status"
                                    value={formData.status}
                                    onChange={handleInputChange}
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                                {formErrors.status && (
                                    <div className="invalid-feedback">{formErrors.status}</div>
                                )}
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="jobTitle" className="form-label">Job Title</label>
                                <select
                                    className="form-select"
                                    id="jobTitle"
                                    name="jobTitle"
                                    value={formData.jobTitle || ''}
                                    onChange={handleInputChange}
                                    disabled={createDataLoading}
                                >
                                    <option value="">Select Job Title</option>
                                    {jobTitleOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="jobCategory" className="form-label">Job Category</label>
                                <select
                                    className="form-select"
                                    id="jobCategory"
                                    name="jobCategory"
                                    value={formData.jobCategory || ''}
                                    onChange={handleInputChange}
                                    disabled={createDataLoading}
                                >
                                    <option value="">Select Job Category</option>
                                    {jobCategoryOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="firstName" className="form-label">First Name <span className="text-danger">*</span></label>
                                <input
                                    type="text"
                                    className={`form-control ${formErrors.firstName ? 'is-invalid' : ''}`}
                                    id="firstName"
                                    name="firstName"
                                    value={formData.firstName}
                                    onChange={handleInputChange}
                                    placeholder="Enter first name"
                                />
                                {formErrors.firstName && (
                                    <div className="invalid-feedback">{formErrors.firstName}</div>
                                )}
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="eeoCategoryCode" className="form-label">EEO Category Code</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="eeoCategoryCode"
                                    name="eeoCategoryCode"
                                    value={formData.eeoCategoryCode || ''}
                                    onChange={handleInputChange}
                                    placeholder="Enter EEO category code"
                                />
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="middleName" className="form-label">Middle Name</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="middleName"
                                    name="middleName"
                                    value={formData.middleName || ''}
                                    onChange={handleInputChange}
                                    placeholder="Enter middle name"
                                />
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="workStation" className="form-label">Work Station</label>
                                <select
                                    className="form-select"
                                    id="workStation"
                                    name="workStation"
                                    value={formData.workStation || ''}
                                    onChange={handleInputChange}
                                    disabled={createDataLoading}
                                >
                                    <option value="">Select Work Station</option>
                                    {workStationOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="lastName" className="form-label">Last Name <span className="text-danger">*</span></label>
                                <input
                                    type="text"
                                    className={`form-control ${formErrors.lastName ? 'is-invalid' : ''}`}
                                    id="lastName"
                                    name="lastName"
                                    value={formData.lastName}
                                    onChange={handleInputChange}
                                    placeholder="Enter last name"
                                />
                                {formErrors.lastName && (
                                    <div className="invalid-feedback">{formErrors.lastName}</div>
                                )}
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="streetAddress1" className="form-label">Street Address 1</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="streetAddress1"
                                    name="streetAddress1"
                                    value={formData.streetAddress1 || ''}
                                    onChange={handleInputChange}
                                    placeholder="Enter street address"
                                />
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="nickName" className="form-label">Nickname</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="nickName"
                                    name="nickName"
                                    value={formData.nickName || ''}
                                    onChange={handleInputChange}
                                    placeholder="Enter nickname"
                                />
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="streetAddress2" className="form-label">Street Address 2</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="streetAddress2"
                                    name="streetAddress2"
                                    value={formData.streetAddress2 || ''}
                                    onChange={handleInputChange}
                                    placeholder="Enter street address"
                                />
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="gender" className="form-label">Gender</label>
                                <select
                                    className="form-select"
                                    id="gender"
                                    name="gender"
                                    value={formData.gender || ''}
                                    onChange={handleInputChange}
                                >
                                    <option value="">Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Others">Others</option>
                                </select>
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="city" className="form-label">City</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="city"
                                    name="city"
                                    value={formData.city || ''}
                                    onChange={handleInputChange}
                                    placeholder="Enter city"
                                />
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="maritalStatus" className="form-label">Marital Status</label>
                                <select
                                    className="form-select"
                                    id="maritalStatus"
                                    name="maritalStatus"
                                    value={formData.maritalStatus || ''}
                                    onChange={handleInputChange}
                                >
                                    <option value="">Select Status</option>
                                    <option value="single">Single</option>
                                    <option value="married">Married</option>
                                    <option value="divorced">Divorced</option>
                                    <option value="widowed">Widowed</option>
                                </select>
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="country" className="form-label">Country</label>
                                <select
                                    className="form-select"
                                    id="country"
                                    name="country"
                                    value={formData.country || ''}
                                    onChange={handleInputChange}
                                    disabled={createDataLoading}
                                >
                                    <option value="">Select Country</option>
                                    {countryOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="nationality" className="form-label">Nationality</label>
                                <select
                                    className="form-select"
                                    id="nationality"
                                    name="nationality"
                                    value={formData.nationality || ''}
                                    onChange={handleInputChange}
                                    disabled={createDataLoading}
                                >
                                    <option value="">Select Nationality</option>
                                    {nationalityOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="dob" className="form-label">Date of Birth</label>
                                <input
                                    type="date"
                                    className={`form-control ${formErrors.dob ? 'is-invalid' : ''}`}
                                    id="dob"
                                    name="dob"
                                    value={formData.dob || ''}
                                    onChange={handleInputChange}
                                />
                                {formErrors.dob && (
                                    <div className="invalid-feedback">{formErrors.dob}</div>
                                )}
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="state" className="form-label">State / Province</label>
                                <select
                                    className="form-select"
                                    id="state"
                                    name="state"
                                    value={formData.state || ''}
                                    onChange={handleInputChange}
                                    disabled={createDataLoading}
                                >
                                    <option value="">Select State / Province</option>
                                    {provinceOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="joiningDate" className="form-label">Joining Date <span className="text-danger">*</span></label>
                                <input
                                    type="date"
                                    className={`form-control ${formErrors.joiningDate ? 'is-invalid' : ''}`}
                                    id="joiningDate"
                                    name="joiningDate"
                                    value={formData.joiningDate}
                                    onChange={handleInputChange}
                                />
                                {formErrors.joiningDate && (
                                    <div className="invalid-feedback">{formErrors.joiningDate}</div>
                                )}
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="zipCode" className="form-label">Zip / Postal Code</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="zipCode"
                                    name="zipCode"
                                    value={formData.zipCode || ''}
                                    onChange={handleInputChange}
                                    placeholder="Enter zip/postal code"
                                />
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="lastAppraisalDate" className="form-label">Last Appraisal Date</label>
                                <input
                                    type="date"
                                    className={`form-control ${formErrors.lastAppraisalDate ? 'is-invalid' : ''}`}
                                    id="lastAppraisalDate"
                                    name="lastAppraisalDate"
                                    value={formData.lastAppraisalDate || ''}
                                    onChange={handleInputChange}
                                />
                                {formErrors.lastAppraisalDate && (
                                    <div className="invalid-feedback">{formErrors.lastAppraisalDate}</div>
                                )}
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="mobileNumber" className="form-label">Mobile Number </label>
                                <input
                                    type="tel"
                                    className={`form-control ${formErrors.mobileNumber ? 'is-invalid' : ''}`}
                                    id="mobileNumber"
                                    name="mobileNumber"
                                    value={formData.mobileNumber || ''}
                                    onChange={handleInputChange}
                                    placeholder="Enter mobile number"
                                />
                                {formErrors.mobileNumber && (
                                    <div className="invalid-feedback">{formErrors.mobileNumber}</div>
                                )}
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="nextAppraisalDate" className="form-label">Next Appraisal Date</label>
                                <input
                                    type="date"
                                    className={`form-control ${formErrors.nextAppraisalDate ? 'is-invalid' : ''}`}
                                    id="nextAppraisalDate"
                                    name="nextAppraisalDate"
                                    value={formData.nextAppraisalDate || ''}
                                    onChange={handleInputChange}
                                />
                                {formErrors.nextAppraisalDate && (
                                    <div className="invalid-feedback">{formErrors.nextAppraisalDate}</div>
                                )}
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="workTelephone" className="form-label">Work Telephone</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="workTelephone"
                                    name="workTelephone"
                                    value={formData.workTelephone || ''}
                                    onChange={handleInputChange}
                                    placeholder="Enter work telephone"
                                />
                            </div>

                            <div className="col-md-6">
                                <label htmlFor="workEmail" className="form-label">Work Email</label>
                                <input
                                    type="email"
                                    className={`form-control ${formErrors.workEmail ? 'is-invalid' : ''}`}
                                    id="workEmail"
                                    name="workEmail"
                                    value={formData.workEmail || ''}
                                    onChange={handleInputChange}
                                    placeholder="Enter work email"
                                />
                                {formErrors.workEmail && (
                                    <div className="invalid-feedback">{formErrors.workEmail}</div>
                                )}
                            </div>
                        </div>

                        <div className="d-flex gap-2 mt-4">
                            <Button
                                type="submit"
                                className="btn btn-primary"
                                disabled={updateMutation.isPending}
                            >
                                {updateMutation.isPending ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                        Updating...
                                    </>
                                ) : (
                                    <>
                                        <i className="pli-save me-2"></i>
                                        Update Employee
                                    </>
                                )}
                            </Button>
                            <Button
                                type="button"
                                className="btn btn-secondary"
                                onClick={handleCancel}
                                disabled={updateMutation.isPending}
                            >
                                <i className="pli-close me-2"></i>
                                Cancel
                            </Button>
                        </div>
                    </form>
                </div>
            </Card>
        </div>
    );
}
