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

export interface ExperienceAgTablesData {
  id: number;
  emp_number: number;
  eexp_seqno: string;
  eexp_employer: string;
  eexp_jobtit: string;
  eexp_from_date: string;
  eexp_to_date: string;
  eexp_comments: string;
  actions?: string;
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
  firstName: string;
  middleName: string;
  lastName: string;
  displayName: string;
  dateOfBirth: string;
  gender: string;
  maritalStatus: string;
  bloodGroup: string;
  nationality: string;
  countryCode: string;
  languages: string[];
  countryList: { code: string; name: string }[];
}

export interface ProfileContactInfo {
  personalEmail: string;
  phone: string;
  emergencyContact: string;
  emergencyContactName: string;
  currentAddress: string;
  permanentAddress?: string;
  streetAddress1?: string;
  streetAddress2?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  countryCode: string;
  countryList: { code: string; name: string }[];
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
  gender?: string | number;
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
  experience: string;
  employmentType: string;
  workLocation: string;
  probationPeriod: string;
  confirmationDate: string;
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

export interface ContactInfoProps {
  data: ProfileContactInfo;
  onSaved?: (data: ProfileContactInfo) => void;
}

export interface EducationProps {
  education: ProfileEducationItem[];
}

export interface EmploymentInfoProps {
  data: ProfileEmploymentInfo;
}

export interface JobDetailsProps {
  jobData: ProfileJobDetails;
}

export interface OrganizationDetailsProps {
  orgData: ProfileOrganizationDetails;
}

export interface PersonalInfoProps {
  data: ProfilePersonalInfo;
  onSaved?: (data: ProfilePersonalInfo) => void;
}

export interface ProfileAvatarProps {
  name: string;
  avatarSrc: string;
  isUpdating?: boolean;
  previewSrc?: string | null;
  onPhotoupdated?: () => void | Promise<void>;
  onFileChange?: (event: React.ChangeEvent<HTMLInputElement>, onPhotoupdated?: () => void | Promise<void>) => Promise<void>;
}

export interface ProfileCardProps {
  employeeData: ProfileCardData;
  onPhotoupdated?: () => void | Promise<void>;
  isPhotoUpdating?: boolean;
  photoPreviewSrc?: string | null;
  onProfilePhotoChange?: (event: React.ChangeEvent<HTMLInputElement>, onPhotoupdated?: () => void | Promise<void>) => Promise<void>;
}

export interface SkillsProps {
  skills: ProfileEmployeeData['skills'];
}


export interface TabNavigationProps {
  activeMainTab: ProfileMainTab;
  activeSubTab: ProfileSubTab;
  setActiveMainTab: (tab: ProfileMainTab) => void;
  setActiveSubTab: (tab: ProfileSubTab) => void;
}

export interface TimelineProps {
  timeline: ProfileTimelineItem[];
}