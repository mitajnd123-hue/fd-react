'use client';

import { useState, useEffect, useRef } from 'react';
import { getCurrentUser, UserProfile } from '@/services/userService';
import { useRouter } from 'next/navigation';
import { useCurrentUser, useUserStore } from '@/stores/useUserStore';
import { decryptIfEnabled } from '@/utils/enAndDecUtils';
import { API_ENDPOINTS } from '@/routes/apiEndpoints';
import { ASSET_BASE } from '@/themes/nifty/utils/assets';
import { notification_alert } from '@/utils/notifications';

export type ProfileMainTab = 'about' | 'profile' | 'job';
export type ProfileSubTab = 'summary' | 'timeline' | 'jobDetails' | 'previousJobExperience';

export type ProfileTimelineType = 'promotion' | 'appraisal' | 'confirmation' | 'joining' | 'anniversary';

export interface ProfileTimelineItem {
  date: string;
  title: string;
  description: string;
  type: ProfileTimelineType;
}

export interface ProfileCardData {
  name: string;
  position: string;
  status: string;
  email: string;
  location: string;
  employeeId: string;
  avatarSrc: string;
  businessUnit: string;
  department: string;
  reportingManager: {
    name: string;
    avatar: string;
  };
}

export interface ProfileEmploymentInfo {
  dateOfJoining: string;
  experience: string;
  designation: string;
  employmentType: string;
  workLocation: string;
  probationPeriod: string;
  confirmationDate: string;
}

export interface ProfilePersonalInfo {
  dateOfBirth: string;
  gender: string;
  maritalStatus: string;
  bloodGroup: string;
  nationality: string;
  languages: string[];
}

export interface ProfileContactInfo {
  personalEmail: string;
  phone: string;
  emergencyContact: string;
  emergencyContactName: string;
  currentAddress: string;
  permanentAddress?: string;
}

export interface ProfileEducationItem {
  degree: string;
  field: string;
  institution: string;
  year: string;
}

export interface ProfileManagerInfo {
  name: string;
  avatar: string;
  jobTitle?: string;
  email?: string;
  status?: string;
  location?: string;
  department?: string;
  businessUnit?: string;
  secondaryJobTitle?: string;
}

export interface ProfileOrganizationDetails {
  businessUnit: string;
  department: string;
  location: string;
  costCenter: string;
  legalEntity: string;
  dottedLineManager: string;
  directReports: number | string;
  directReportingManager: ProfileManagerInfo;
  indirectReportingManager: ProfileManagerInfo;
}

export interface ProfileJobDetails {
  employeeNumber: number | string;
  dateOfJoining: string;
  jobTitle: string;
  inProbation: string;
  noticePeriod: string;
  workerType: string;
  timeType: string;
  contractStatus: string;
  payBand: string;
  payGrade: string;
}

export interface ProfileEmployeeData extends ProfileCardData {
  summary: ProfileEmploymentInfo;
  personalInfo: ProfilePersonalInfo;
  contactInfo: ProfileContactInfo;
  skills: string[];
  education: ProfileEducationItem[];
  timeline: ProfileTimelineItem[];
  organizationDetails: ProfileOrganizationDetails;
  jobDetails: ProfileJobDetails;
}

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
    const token = typeof window !== 'undefined'
      ? localStorage.getItem('access_token')
      : null;

    const headers: Record<string, string> = {};

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
    const formData = new FormData();
    formData.append('photo', photo);

    const response = await fetch(API_ENDPOINTS.USER.UPDATE_PHOTO, {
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

  const displayName = viewUser
    ? (viewUser.employee?.full_name ||
      (viewUser.firstName && viewUser.lastName
        ? `${viewUser.firstName} ${viewUser.lastName}`
        : viewUser.username))
    : 'Guest User';

  const profileImage = viewUser?.employee?.profile_picture?.startsWith('data:image')
    ? viewUser.employee.profile_picture
    : `${ASSET_BASE}/img/profile-photos/1.png`;

  const reportingManager = viewUser?.reporting?.directManager;
  const reportingManagerImage = reportingManager?.profile_picture?.startsWith('data:image')
    ? reportingManager.profile_picture
    : `${ASSET_BASE}/img/profile-photos/2.png`;

  const managerOfManager = viewUser?.reporting?.indirectManager;
  const managerOfManagerImage = managerOfManager?.profile_picture?.startsWith('data:image')
    ? managerOfManager.profile_picture
    : `${ASSET_BASE}/img/profile-photos/2.png`;

  const userLocation = viewUser?.employee?.city_code && viewUser?.employee?.provin_code
    ? `${viewUser.employee.city_code}, ${viewUser.employee.provin_code}`
    : viewUser?.employee?.city_code || viewUser?.employee?.provin_code || 'N/A';

  const userGender = viewUser?.employee?.emp_gender === 1 ? 'Male' : viewUser?.employee?.emp_gender === 2 ? 'Female' : 'N/A';

  const employee = viewUser?.employee;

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
      nationality: viewUser?.employee?.nation_code || 'N/A',
      languages: ['English', 'Hindi', 'Gujarati'],
    },
    contactInfo: {
      personalEmail: viewUser?.email || 'N/A',
      phone: viewUser?.employee?.emp_mobile || 'N/A',
      emergencyContact: '+91 98765 43211',
      emergencyContactName: 'Kumar Patel',
      currentAddress: address,
      permanentAddress: address,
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
    }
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
  };
}
