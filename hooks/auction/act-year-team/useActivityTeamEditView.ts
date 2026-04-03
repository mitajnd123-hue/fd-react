"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useActivityTeamDetails, useUpdateActivityTeamLeadership } from "@/hooks/auction/act-year-team/useActivity";
import { ACTIVITY_TEAM_ROUTES, getAuctionMessage, setAuctionGuardAlert, AUCTION_INVALID_ACCESS_MSG } from "@/hooks/auction/auctionHookUtils";
import { useActivityTeamStore } from "@/stores/useActivityTeamStore";
import { notification_alert } from "@/utils/notifications";
import { SelectOption } from "./interface/activityTeamEditViewInterface";

export function useActivityTeamEditView() {
  const router = useRouter();
  const { context, isInitialized, initializeContext, clearContext } = useActivityTeamStore();
  const lastErrorRef = useRef<string>("");

  useEffect(() => {
    if (isInitialized) return;
    initializeContext();
  }, [isInitialized, initializeContext]);

  const team = context?.team?.trim() || "";
  const year = context?.year?.trim() || "";

  useEffect(() => {
    if (!isInitialized || team) return;
    setAuctionGuardAlert(AUCTION_INVALID_ACCESS_MSG);
    router.replace(ACTIVITY_TEAM_ROUTES.list);
  }, [isInitialized, team, router]);

  const { data, isLoading, isError, error } = useActivityTeamDetails(team, year || undefined, 'edit');

  useEffect(() => {
    if (!isError) {
      lastErrorRef.current = "";
      return;
    }

    const message = getAuctionMessage(error, 'Failed to load team data');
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
  const isSaving = updateTeamMutation.isPending;

  const saveLeadership = async () => {
    if (!team) return;
    if (isSaving) return;

    if (!captain) {
      notification_alert("danger", "Please select a captain");
      return;
    }

    if (captain && viceCaptain && captain === viceCaptain) {
      notification_alert("danger", "Captain and vice captain cannot be the same player");
      return;
    }

    try {
      await updateTeamMutation.mutateAsync({
        team,
        year: year || undefined,
        captain_emp_number: Number(captain),
        vice_captain_emp_number: viceCaptain ? Number(viceCaptain) : null,
        mentor_emp_number: mentor ? Number(mentor) : null,
      });

      notification_alert("success", "Team leadership updated successfully");
    } catch (err) {
      notification_alert("danger", getAuctionMessage(err, 'Failed to update team leadership'));
    }
  };

  return {
    isGuardChecking: !isInitialized,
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
    routes: ACTIVITY_TEAM_ROUTES,
    clearContext,
  };
}
