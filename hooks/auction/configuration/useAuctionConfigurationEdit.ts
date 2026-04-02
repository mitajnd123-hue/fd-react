'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';

import {
  getAuctionConfigurationById,
  updateAuctionConfiguration,
  
} from '@/hooks/auction/configuration/useAuctionConfiguration';
import { useAuctionConfigurationStore } from '@/stores/useAuctionConfigurationStore';
import { notification_alert } from '@/utils/notifications';
import {AuctionConfigurationItem} from './interface/auctionConfigurationInterface';

const AUCTION_CONFIGURATION_ROUTES = {
  list: '/auction/config',
} as const;

const toNullableNumber = (value: string): number | null => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
};

export function useAuctionConfigurationEdit() {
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
    if (!auctionId || auctionId <= 0) {
      notification_alert('danger', 'Invalid configuration id');
      router.replace('/auction/config');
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
        notification_alert('danger', error instanceof Error ? error.message : 'Failed to load configuration');
      })
      .finally(() => {
        if (ignore) return;
        setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [context?.auctionId, isInitialized]);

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
    if (!form?.name?.trim()) errors.name = 'Name cannot be blank.';
    if (!form?.year?.trim()) errors.year = 'Year cannot be blank.';
    if (form?.point_per_team === null) errors.point_per_team = 'Point Per Team cannot be blank.';
    if (form?.min_bid === null) errors.min_bid = 'Min Bid cannot be blank.';
    if (form?.bid_increase_by === null) errors.bid_increase_by = 'Bid Increase By cannot be blank.';
    if (!form?.status?.trim()) errors.status = 'Status cannot be blank.';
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
      setField(field, toNullableNumber(value) as AuctionConfigurationItem[K]);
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
      notification_alert('danger', firstError);
      return;
    }

    try {
      setIsSaving(true);
      await updateAuctionConfiguration(form);
      queryClient.invalidateQueries({ queryKey: ['auction-configuration'] });
      isLeavingRef.current = true;
      clearContext();
      return true;
    } catch (error) {
      notification_alert('danger', error instanceof Error ? error.message : 'Failed to update configuration');
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [form, canSubmit, validationErrors, clearContext]);

  return {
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
