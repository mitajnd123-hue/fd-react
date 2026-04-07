"use client";

import { useState } from "react";
import ProfileCard from "./ProfileCard";
import TabNavigation from "./TabNavigation";
import EmploymentInfo from "./EmploymentInfo";
import PersonalInfo from "./PersonalInfo";
import ContactInfo from "./ContactInfo";
import Timeline from "./Timeline";
import OrganizationDetails from "./OrganizationDetails";
import JobDetails from "./JobDetails";
import { useUserProfile } from "@/hooks/profile/useUserProfile";
import {ProfileMainTab, ProfileSubTab} from "@/hooks/profile/interface/userProfileInterface";

export default function Profile() {
    const {
        employeeData,
        refreshProfile,
        isProfilePhotoUpdating,
        profilePhotoPreviewSrc,
        handleProfilePhotoFileChange,
    } = useUserProfile();
    const [activeMainTab, setActiveMainTab] = useState<ProfileMainTab>("about");
    const [activeSubTab, setActiveSubTab] = useState<ProfileSubTab>("summary");

    return (
        <>
            <ProfileCard
                employeeData={employeeData}
                onPhotoupdated={refreshProfile}
                isPhotoUpdating={isProfilePhotoUpdating}
                photoPreviewSrc={profilePhotoPreviewSrc}
                onProfilePhotoChange={handleProfilePhotoFileChange}
            />

            <TabNavigation
                activeMainTab={activeMainTab}
                activeSubTab={activeSubTab}
                setActiveMainTab={setActiveMainTab}
                setActiveSubTab={setActiveSubTab}
            />

            {activeMainTab === "about" && activeSubTab === "summary" && (
                <div className="card shadow-sm border-0">
                    <div className="card-body p-5 text-center">
                        <i className="pli-file-text display-1 text-muted mb-3"></i>
                        <h4 className="text-muted">Summary Information</h4>
                        <p className="text-muted">Employee summary information will be displayed here</p>
                    </div>
                </div>
            )}

            {activeMainTab === "about" && activeSubTab === "timeline" && (
                <Timeline timeline={employeeData.timeline} />
            )}

            {activeMainTab === "profile" && (
                <div className="row g-4">
                    {/* <div className="col-md-6">
                        <EmploymentInfo data={employeeData.summary} />
                    </div> */}
                    <div className="col-md-6">
                        <PersonalInfo data={employeeData.personalInfo} onSaved={refreshProfile} />
                    </div>
                    <div className="col-md-6">
                        <ContactInfo data={employeeData.contactInfo} onSaved={refreshProfile} />
                    </div>
                </div>
            )}

            {activeMainTab === "job" && activeSubTab === "jobDetails" && (
                <div className="row g-4">
                    <div className="col-md-6">
                        <JobDetails jobData={employeeData.jobDetails} />
                    </div>
                    <div className="col-md-6">
                        <OrganizationDetails orgData={employeeData.organizationDetails} />
                    </div>
                </div>
            )}

            {activeMainTab === "job" && activeSubTab === "previousJobExperience" && (
                <div className="card shadow-sm border-0">
                    <div className="card-body p-5 text-center">
                        <i className="pli-file-text display-1 text-muted mb-3"></i>
                        <h4 className="text-muted">Previous Job Experience</h4>
                        <p className="text-muted">Employee previous job experience information will be displayed here</p>
                    </div>
                </div>
            )}
        </>
    );
}
