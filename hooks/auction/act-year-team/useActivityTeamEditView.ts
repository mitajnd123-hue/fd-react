"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useActivityTeamDetails, useUpdateActivityTeamLeadership } from "@/hooks/auction/act-year-team/useActivity";
import { useActivityTeamStore } from "@/stores/useActivityTeamStore";
import { notification_alert } from "@/utils/notifications";

export interface SelectOption {
  label: string;
  value: string;
}

export function useActivityTeamEditView() {
  const router = useRouter();
  const { context, isInitialized, initializeContext } = useActivityTeamStore();
  const lastErrorRef = useRef<string>("");

  useEffect(() => {
    if (isInitialized) return;
    initializeContext();
  }, [isInitialized, initializeContext]);

  const team = context?.team?.trim() || "";
  const year = context?.year?.trim() || "";

  useEffect(() => {
    if (!isInitialized || team) return;
    notification_alert("warning", "Session expired or invalid page access. Please select a team again.");
    router.replace('/act-year-team');
  }, [isInitialized, team, router]);

  const { data, isLoading, isError, error } = useActivityTeamDetails(team, year || undefined, 'edit');

  useEffect(() => {
    if (!isError) {
      lastErrorRef.current = "";
      return;
    }

    const message = error instanceof Error ? error.message : "Failed to load team data";
    if (lastErrorRef.current === message) return;

    lastErrorRef.current = message;
    notification_alert("danger", message);
  }, [isError, error]);

  const playerOptions = useMemo<SelectOption[]>(() => {
    const options =
      data?.players?.map((player) => ({
        label: player.full_name,
        value: player.emp_number ? String(player.emp_number) : "",
      })) || [];

    return [{ label: "Select player", value: "" }, ...options];
  }, [data]);

  const mentorOptions = useMemo<SelectOption[]>(() => {
    const options = (data?.all_mentors || []).map((mentor) => ({
      label: mentor.full_name || "N/A",
      value: mentor.emp_number ? String(mentor.emp_number) : "",
    }));

    return [{ label: "Select mentor", value: "" }, ...options];
  }, [data]);

  const [captain, setCaptain] = useState("");
  const [viceCaptain, setViceCaptain] = useState("");
  const [mentor, setMentor] = useState("");

  useEffect(() => {
    if (!data) return;
    setCaptain(data.captain_emp_number ? String(data.captain_emp_number) : "");
    setViceCaptain(data.vice_captain_emp_number ? String(data.vice_captain_emp_number) : "");
    setMentor(data.selected_team_mentor?.emp_number ? String(data.selected_team_mentor.emp_number) : "");
  }, [data]);

  const updateTeamMutation = useUpdateActivityTeamLeadership();
  const [isSaving, setIsSaving] = useState(false);

  const navigateToTeamList = () => {
    router.push('/act-year-team');
  };

  const saveLeadership = async () => {
    if (!team) return;

    if (!captain) {
      notification_alert("danger", "Please select a captain");
      return;
    }

    if (captain && viceCaptain && captain === viceCaptain) {
      notification_alert("danger", "Captain and vice captain cannot be the same player");
      return;
    }

    try {
      setIsSaving(true);
      await updateTeamMutation.mutateAsync({
        team,
        year: year || undefined,
        captain_emp_number: Number(captain),
        vice_captain_emp_number: viceCaptain ? Number(viceCaptain) : null,
        mentor_emp_number: mentor ? Number(mentor) : null,
      });

      notification_alert("success", "Team leadership updated successfully");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update team leadership";
      notification_alert("danger", message);
    } finally {
      setIsSaving(false);
    }
  };

  return {
    team,
    isLoading,
    playerOptions,
    mentorOptions,
    captain,
    setCaptain,
    viceCaptain,
    setViceCaptain,
    mentor,
    setMentor,
    isSaving,
    saveLeadership,
    navigateToTeamList,
  };
}
