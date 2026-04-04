"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useActivityTeamDetails, useUpdateActivityTeamLeadership } from "@/hooks/auction/act-year-team/useActivity";
import { ACTIVITY_TEAM_ROUTES, getAuctionMessage, setAuctionGuardAlert } from "@/hooks/auction/auctionHookUtils";
import { useActivityTeamStore } from "@/stores/useActivityTeamStore";
import { notification_alert } from "@/utils/notifications";
import { SelectOption } from "./interface/activityTeamEditViewInterface";

export function useActivityTeamEditView() {
  const t = useTranslations();
  const router = useRouter();
  const { context, isInitialized, initializeContext, clearContext } = useActivityTeamStore();
  const lastErrorRef = useRef<string>("");

  useEffect(() => {
    if (isInitialized) return;
    initializeContext();
  }, [isInitialized, initializeContext]);

  const team = context?.team?.trim() || "";
  const year = context?.year?.trim() || "";
  const hasValidContext = Boolean(team);
  const shouldRedirect = isInitialized && !hasValidContext;

  useEffect(() => {
    if (!shouldRedirect) return;
    setAuctionGuardAlert(t('auction.notifications.error.invalidPageAccess'));
    router.replace(ACTIVITY_TEAM_ROUTES.list);
  }, [shouldRedirect, router, t]);

  const { data, isLoading, isError, error } = useActivityTeamDetails(team, year || undefined, 'edit');

  useEffect(() => {
    if (!isError) {
      lastErrorRef.current = "";
      return;
    }

    const message = getAuctionMessage(error, t('auction.notifications.error.failedToLoadTeamData'));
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

    return [{ label: `${t('form.choose')} ${t('auction.actYearTeam.players')}`, value: "" }, ...options];
  }, [data, t]);

  const mentorOptions = useMemo<SelectOption[]>(() => {
    const options = (data?.all_mentors || []).map((mentor) => ({
      label: mentor.full_name || "N/A",
      value: mentor.emp_number ? String(mentor.emp_number) : "",
    }));

    return [{ label: `${t('form.choose')} ${t('auction.actYearTeam.mentor')}`, value: "" }, ...options];
  }, [data, t]);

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
      notification_alert("danger", t('auction.notifications.error.noCaptainSelected'));
      return;
    }

    if (captain && viceCaptain && captain === viceCaptain) {
      notification_alert("danger", t('auction.notifications.error.sameCaptainViceCaptain'));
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

      notification_alert("success", t('auction.notifications.success.teamLeadershipUpdateSuccess'));
    } catch (err) {
      notification_alert("danger", getAuctionMessage(err, t('auction.notifications.error.teamLeadershipUpdateFailed')));
    }
  };

  return {
    isGuardChecking: !isInitialized,
    shouldBlockRender: shouldRedirect,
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
