'use client';

import { useState, useEffect, useRef } from 'react';
import { getCurrentUser, UserProfile } from '@/services/userService';
import { useRouter } from 'next/navigation';
import { useCurrentUser, useUserStore } from '@/stores/useUserStore';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { ASSET_BASE } from '@/themes/nifty/utils/assets';
import { notification_alert } from '@/utils/notifications';
import { getAccessToken } from '@/utils/auth';
import { fetchWithAuthGuard } from '@/utils/httpClient';
import type { ProfileEmployeeData, ProfilePersonalInfo, ProfileContactInfo } from './interface/userProfileInterface';

export function useUserProfile() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isProfilePhotoUpdating, setIsProfilePhotoUpdating] = useState(false);
  const [profilePhotoPreviewSrc, setProfilePhotoPreviewSrc] = useState<string | null>(null);
  const profilePhotoBlobUrlRef = useRef<string | null>(null);
  const router = useRouter();
  const { updateUser } = useUserStore();
  const currentUser = useCurrentUser();

  useEffect(() => {
    fetchUserProfile();
  }, []);

  useEffect(() => {
    return () => {
      if (profilePhotoBlobUrlRef.current) {
        URL.revokeObjectURL(profilePhotoBlobUrlRef.current);
        profilePhotoBlobUrlRef.current = null;
      }
    };
  }, []);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getCurrentUser();
      const decryptedData = decryptIfEnabled(response.data);
      if ('success' in response && response.success && decryptedData) {
        setUser(decryptedData);
        updateUser(decryptedData);
        setError(null);
      } else if ('error' in response) {
        const errorMsg = response.error || 'Failed to load user profile';
        setError(errorMsg);

        // Only redirect to login if it's a 401
        if (response.statusCode === 401) {
          setTimeout(() => {
            router.push('/login');
          }, 1000);
        }
      } else {
        setError('Invalid response structure');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const refreshProfile = () => {
    fetchUserProfile();
  };

  const updateProfilePhoto = async (photo: File) => {
    const token = getAccessToken();

    const headers: Record<string, string> = {};

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
    const formData = new FormData();
    formData.append('photo', photo);

    const response = await fetchWithAuthGuard(API_ENDPOINTS.USER.UPDATE_PHOTO, {
      method: 'POST',
      headers,
      body: formData,
    });

    const data = await response.json().catch(() => null);
    if (data.ok) {
      notification_alert('success', data?.message || '');
    }
    if (!response.ok) {
      // notification_alert('danger', data?.message || 'Failed to upload profile photo');
      throw new Error(data?.message || 'Failed to upload profile photo');
    }

    return data;
  };

  const handleProfilePhotoFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
    onPhotoupdated?: () => void | Promise<void>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (profilePhotoBlobUrlRef.current) {
      URL.revokeObjectURL(profilePhotoBlobUrlRef.current);
    }

    const previewUrl = URL.createObjectURL(file);
    profilePhotoBlobUrlRef.current = previewUrl;
    setProfilePhotoPreviewSrc(previewUrl);
    setIsProfilePhotoUpdating(true);

    try {
      const result = await updateProfilePhoto(file);
      notification_alert('success', result.message || 'Profile photo updated.');
      await Promise.resolve(onPhotoupdated?.());
      setProfilePhotoPreviewSrc(null);
    } catch (uploadError) {
      setProfilePhotoPreviewSrc(null);
      const message = uploadError instanceof Error ? uploadError.message : 'Failed to update profile photo';
      notification_alert('danger', message, 'Error');
    } finally {
      setIsProfilePhotoUpdating(false);
      event.target.value = '';
    }
  };

  const viewUser = (user || currentUser) as any;
  const displayName = viewUser?.employee?.emp_firstname && viewUser?.employee?.emp_lastname
    ? `${viewUser.employee.emp_firstname} ${viewUser.employee.emp_lastname}`
    : viewUser?.employee?.full_name || viewUser?.username || 'Guest User';

  const profileImage = viewUser?.employee?.profile_picture
    ? `${viewUser?.employee?.profile_picture}`
    : `${ASSET_BASE}/img/profile-photos/1.png`;

  const reportingManager = viewUser?.reporting?.directManager;
  const reportingManagerImage = reportingManager?.profile_picture
    ? reportingManager.profile_picture
    : `${ASSET_BASE}/img/profile-photos/2.png`;

  const managerOfManager = viewUser?.reporting?.indirectManager;
  const managerOfManagerImage = managerOfManager?.profile_picture
    ? managerOfManager.profile_picture
    : `${ASSET_BASE}/img/profile-photos/2.png`;

  const userLocation = viewUser?.employee?.city_code && viewUser?.employee?.provin_code
    ? `${viewUser.employee.city_code}, ${viewUser.employee.provin_code}`
    : 'Ahmedabad, GJ';

  const userGender = viewUser?.employee?.emp_gender === 1 ? 'Male' : viewUser?.employee?.emp_gender === 2 ? 'Female' : 'N/A';

  const employee = viewUser?.employee;

  // Transform countryList from object to array format
  const transformCountryList = (countryObj: Record<string, string> | undefined) => {
    if (!countryObj || typeof countryObj !== 'object') {
      return [];
    }
    return Object.entries(countryObj).map(([code, name]) => ({
      code,
      name,
    }));
  };

  const countryListArray = transformCountryList(viewUser?.countryList);

  const address = employee?.emp_street1 &&
    employee?.emp_street2 &&
    employee?.city_code &&
    employee?.coun_code &&
    employee?.emp_zipcode
    ? `${employee.emp_street1}, ${employee.emp_street2}, ${employee.city_code}, ${employee.coun_code}, ${employee.emp_zipcode}`
    : 'N/A';

  const firstName = reportingManager?.emp_firstname ?? '';
  const lastName = reportingManager?.emp_lastname ?? '';
  const managerFirstName = managerOfManager?.emp_firstname ?? '';
  const managerLastName = managerOfManager?.emp_lastname ?? '';

  const employeeData: ProfileEmployeeData = {
    name: displayName,
    position: viewUser?.employee?.job_title_code || 'N/A',
    status: viewUser?.reporting?.status || 'Not In Yet',
    email: viewUser?.employee?.emp_work_email || viewUser?.email || '',
    location: userLocation,
    employeeId: viewUser?.employee?.employee_id || 'N/A',
    avatarSrc: profileImage,
    businessUnit: 'NuWave Communication pvt ltd.',
    department: viewUser?.reporting?.empData?.name || 'N/A',
    reportingManager: {
      name: (firstName || lastName)
        ? `${firstName} ${lastName}`.trim()
        : '',
      avatar: reportingManagerImage,
    },
    summary: {
      dateOfJoining: viewUser?.employee?.joined_date || 'N/A',
      experience: viewUser?.employee?.experience || 'N/A',
      designation: viewUser?.employee?.job_title_code || 'N/A',
      employmentType: 'Full Time',
      workLocation: viewUser?.employee?.city_code ? `${viewUser.employee.city_code} Office` : 'Ahmedabad Office',
      probationPeriod: 'Completed',
      confirmationDate: 'N/A',
    },
    personalInfo: {
      dateOfBirth: viewUser?.employee?.emp_birthday || 'N/A',
      gender: userGender,
      maritalStatus: viewUser?.employee?.emp_marital_status || 'N/A',
      bloodGroup: 'O+',
      nationality: viewUser?.employee?.coun_code || 'N/A',
      languages: ['English', 'Hindi', 'Gujarati'],
      firstName: viewUser?.employee?.emp_firstname || 'N/A',
      middleName: viewUser?.employee?.emp_middle_name || 'N/A',
      lastName: viewUser?.employee?.emp_lastname || 'N/A',
      displayName: displayName,
      countryList: countryListArray,
      countryCode: viewUser?.employee?.cou_code || 'N/A',
    },
    contactInfo: {
      personalEmail: viewUser?.employee?.emp_work_email || 'N/A',
      phone: viewUser?.employee?.emp_mobile || 'N/A',
      emergencyContact: '+91 98765 43211',
      emergencyContactName: 'Kumar Patel',
      currentAddress: address,
      permanentAddress: address,
      streetAddress1: employee?.emp_street1 || 'N/A',
      streetAddress2: employee?.emp_street2 || 'N/A',
      city: employee?.city_code || 'N/A',
      postalCode: employee?.emp_zipcode || 'N/A',
      country: employee?.coun_code || 'N/A',
      countryList: countryListArray,
      countryCode: viewUser?.employee?.cou_code || 'N/A',
    },
    skills: [
      'JavaScript', 'TypeScript', 'React', 'Next.js',
      'Node.js', 'PHP', 'MySQL', 'MongoDB',
      'Git', 'Docker', 'AWS', 'Team Leadership'
    ],
    education: [
      {
        degree: 'Bachelor of Engineering',
        field: 'Computer Science',
        institution: 'Gujarat Technological University',
        year: '2017',
      },
    ],
    timeline: Array.isArray(viewUser?.timeline) ? viewUser.timeline : [],
    organizationDetails: {
      businessUnit: 'NuWave Communication pvt ltd.',
      department: viewUser?.reporting?.empData?.name || 'N/A',
      location: viewUser?.employee?.city_code ? `${viewUser.employee.city_code} Office` : 'Ahmedabad Office',
      costCenter: 'N/A',
      legalEntity: 'NuWave Communication Private Limited',
      dottedLineManager: 'N/A',
      directReportingManager: {
        name: (firstName || lastName)
          ? `${firstName} ${lastName}`.trim()
          : '',
        avatar: reportingManagerImage,
        jobTitle: reportingManager?.job_title || 'N/A',
        email: reportingManager?.emp_work_email || 'N/A',
        status: viewUser?.reporting?.directManagerStatus || 'N/A',
        location: viewUser?.employee?.city_code ? `${viewUser.employee.city_code} Office` : 'Ahmedabad Office',
        department: viewUser?.reporting?.empData?.name || 'N/A',
        businessUnit: 'NuWave Communication pvt ltd.',
        secondaryJobTitle: 'N/A',
      },
      indirectReportingManager: {
        name: (managerFirstName || managerLastName)
          ? `${managerFirstName} ${managerLastName}`.trim()
          : '',
        avatar: managerOfManagerImage,
        jobTitle: managerOfManager?.job_title || 'N/A',
        email: managerOfManager?.emp_work_email || 'N/A',
        status: viewUser?.reporting?.indirectManagerStatus || 'N/A',
        location: viewUser?.employee?.city_code ? `${viewUser.employee.city_code} Office` : 'Ahmedabad Office',
        department: viewUser?.reporting?.empData?.name || 'N/A',
        businessUnit: 'NuWave Communication pvt ltd.',
        secondaryJobTitle: 'N/A',
      },
      directReports: viewUser?.reporting?.directReportCount ?? 'N/A',
    },
    jobDetails: {
      employeeNumber: viewUser?.employee?.employee_id || 'N/A',
      dateOfJoining: viewUser?.employee?.joined_date || 'N/A',
      jobTitle: viewUser?.employee?.job_title_code || 'N/A',
      inProbation: 'No',
      noticePeriod: 'Default Notice Period (2 Months)',
      workerType: 'No',
      timeType: '-',
      contractStatus: 'Not Applicable',
      payBand: 'Not Set',
      payGrade: '-',
      experience: viewUser?.employee?.total_experience || viewUser?.employee?.experience || 'N/A',
      employmentType: 'Full Time',
      workLocation: viewUser?.employee?.city_code ? `${viewUser.employee.city_code} Office` : 'Ahmedabad Office',
      probationPeriod: 'Completed',
      confirmationDate: 'N/A',
    }
  };

  const updatePersonalInfoLocally = (info: ProfilePersonalInfo) => {
    setUser((prev) => {
      if (!prev || !prev.employee) return prev;
      const genderMap: Record<string, number> = { '1': 1, '2': 2, '3': 3 };
      return {
        ...prev,
        employee: {
          ...prev.employee,
          emp_firstname: info.firstName,
          emp_middle_name: info.middleName,
          emp_lastname: info.lastName,
          emp_birthday: info.dateOfBirth,
          emp_gender: genderMap[info.gender] ?? prev.employee.emp_gender,
          emp_marital_status: info.maritalStatus,
          cou_code: info.countryCode,
        },
      };
    });
  };

  const updateContactInfoLocally = (info: ProfileContactInfo) => {
    setUser((prev) => {
      if (!prev || !prev.employee) return prev;
      return {
        ...prev,
        employee: {
          ...prev.employee,
          emp_work_email: info.personalEmail,
          emp_mobile: info.phone,
          emp_street1: info.streetAddress1 ?? prev.employee.emp_street1,
          emp_street2: info.streetAddress2 ?? prev.employee.emp_street2,
          city_code: info.city ?? prev.employee.city_code,
          emp_zipcode: info.postalCode ?? prev.employee.emp_zipcode,
          coun_code: info.countryCode,
        },
      };
    });
  };

  return {
    user,
    employeeData,
    loading,
    error,
    isProfilePhotoUpdating,
    profilePhotoPreviewSrc,
    handleProfilePhotoFileChange,
    refreshProfile,
    updateProfilePhoto,
    updatePersonalInfoLocally,
    updateContactInfoLocally,
  };
}
