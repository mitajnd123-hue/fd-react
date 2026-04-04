'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import {
  getAuctionConfigurationById,
  updateAuctionConfiguration,
  
} from '@/hooks/auction/configuration/useAuctionConfiguration';
import { useAuctionConfigurationStore } from '@/stores/useAuctionConfigurationStore';
import { notification_alert } from '@/utils/notifications';
import { convertToNullableNumber, AUCTION_CONFIGURATION_ROUTES, getAuctionMessage, setAuctionGuardAlert, AUCTION_INVALID_ACCESS_MSG } from '@/hooks/auction/auctionHookUtils';
import {AuctionConfigurationItem} from './interface/auctionConfigurationInterface';

export function useAuctionConfigurationEdit() {
  const t = useTranslations();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { context, isInitialized, initializeContext, clearContext } = useAuctionConfigurationStore();

  // Set to true when intentionally leaving (cancel / save) to suppress
  // the effect from firing a second redirect when context becomes null.
  const isLeavingRef = useRef(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState<AuctionConfigurationItem | null>(null);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [touchedFields, setTouchedFields] = useState<Partial<Record<keyof AuctionConfigurationItem, boolean>>>({});
  const hasValidContext = Number(context?.auctionId || 0) > 0;
  const shouldRedirect = isInitialized && !isLeavingRef.current && !hasValidContext;

  useEffect(() => {
    // If not yet initialized, read from localStorage and re-run.
    if (!isInitialized) {
      initializeContext();
      return;
    }

    // Don't do anything if we're navigating away intentionally.
    if (isLeavingRef.current) return;

    const auctionId = Number(context?.auctionId || 0);

    // No valid id after initialization → alert once and redirect.
    if (shouldRedirect) {
      setAuctionGuardAlert(t('auction.notifications.error.invalidPageAccess'));
      router.replace(AUCTION_CONFIGURATION_ROUTES.list);
      return;
    }

    let ignore = false;
    setIsLoading(true);

      getAuctionConfigurationById(auctionId)
      .then((item) => {
        if (ignore) return;
        setForm({
          ...item,
          status: item.status?.trim() || 'ACTIVE',
          current_status: item.current_status?.trim() || 'START',
        });
      })
      .catch((error) => {
        if (ignore) return;
          notification_alert('danger', getAuctionMessage(error, t('auction.notifications.error.configurationUpdateFailed')));
      })
      .finally(() => {
        if (ignore) return;
        setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [context?.auctionId, isInitialized, shouldRedirect]);

  const canSubmit = useMemo(() => {
    if (!form) return false;
    if (!form.name?.trim()) return false;
    if (!form.year?.trim()) return false;
    if (form.point_per_team === null) return false;
    if (form.min_bid === null) return false;
    if (form.bid_increase_by === null) return false;
    if (!form.status?.trim()) return false;
    return true;
  }, [form]);

  const validationErrors = useMemo(() => {
    const errors: Record<string, string> = {};
    if (!form?.name?.trim()) errors.name = t('auction.validation.nameRequired');
    if (!form?.year?.trim()) errors.year = t('auction.validation.yearRequired');
    if (form?.point_per_team === null) errors.point_per_team = t('auction.validation.pointPerTeamRequired');
    if (form?.min_bid === null) errors.min_bid = t('auction.validation.minBidRequired');
    if (form?.bid_increase_by === null) errors.bid_increase_by = t('auction.validation.bidIncreaseByRequired');
    if (!form?.status?.trim()) errors.status = t('auction.validation.statusRequired');
    return errors;
  }, [form]);

  const visibleValidationErrors = useMemo(() => {
    if (submitAttempted) {
      return validationErrors;
    }

    const visible: Record<string, string> = {};
    const guardedFields: Array<keyof AuctionConfigurationItem> = [
      'name',
      'point_per_team',
      'min_bid',
      'bid_increase_by',
      'status',
    ];

    guardedFields.forEach((field) => {
      if (touchedFields[field] && validationErrors[field]) {
        visible[field] = validationErrors[field];
      }
    });

    return visible;
  }, [submitAttempted, touchedFields, validationErrors]);

  const setField = useCallback(<K extends keyof AuctionConfigurationItem>(field: K, value: AuctionConfigurationItem[K]) => {
    setForm((prev) => (prev ? { ...prev, [field]: value } : prev));
  }, []);

  const setNumberField = useCallback(
    <K extends keyof AuctionConfigurationItem>(field: K, value: string) => {
      setField(field, convertToNullableNumber(value) as AuctionConfigurationItem[K]);
    },
    [setField]
  );

  const touchField = useCallback((field: keyof AuctionConfigurationItem) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
  }, []);

  const onCancel = useCallback(() => {
    isLeavingRef.current = true;
    clearContext();
  }, [clearContext]);

  const onSave = useCallback(async () => {
    setSubmitAttempted(true);

    if (!form || !canSubmit) {
      const firstError = Object.values(validationErrors)[0] || 'Please fill required fields';
      notification_alert('danger', firstError, t('auction.notifications.error.error'));
      return;
    }

    try {
      setIsSaving(true);
      await updateAuctionConfiguration(form);
      notification_alert('success', t('auction.notifications.success.configurationUpdateSuccess'));
      queryClient.invalidateQueries({ queryKey: ['auction-configuration'] });
      isLeavingRef.current = true;
      clearContext();
      return true;
    } catch (error) {
      notification_alert('danger', getAuctionMessage(error, t('auction.notifications.error.configurationUpdateFailed')));
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [form, canSubmit, validationErrors, clearContext, queryClient, t]);

  return {
    isGuardChecking: !isInitialized,
    shouldBlockRender: shouldRedirect,
    isLoading,
    isSaving,
    form,
    canSubmit,
    validationErrors,
    getValidationErrors: visibleValidationErrors,
    setField,
    setNumberField,
    touchField,
    onCancel,
    onSave,
    routes: AUCTION_CONFIGURATION_ROUTES,
  };
}
