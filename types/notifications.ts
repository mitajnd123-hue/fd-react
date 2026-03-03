/**
 * Notification System Type Definitions
 * 
 * This file provides comprehensive TypeScript types for the notification system
 */

// ============================================
// CORE TYPES
// ============================================

export namespace Notifications {
  /**
   * Notification types
   */
  export enum NotificationType {
    SUCCESS = 'success',
    ERROR = 'error',
    WARNING = 'warning',
    INFO = 'info',
    DANGER = 'danger', // Alias for error
  }

  /**
   * Notification display positions
   */
  export enum NotificationPosition {
    TOP_RIGHT = 'top-right',
    TOP_LEFT = 'top-left',
    BOTTOM_RIGHT = 'bottom-right',
    BOTTOM_LEFT = 'bottom-left',
    TOP_CENTER = 'top-center',
    BOTTOM_CENTER = 'bottom-center',
  }

  /**
   * Notification styling themes
   */
  export enum NotificationTheme {
    LIGHT = 'light',
    DARK = 'dark',
    SUCCESS = 'success',
    ERROR = 'error',
    WARNING = 'warning',
    INFO = 'info',
  }

  /**
   * Base notification configuration
   */
  export interface BaseConfig {
    /** Duration in milliseconds before auto-close. 0 = never auto-close */
    duration?: number;
    /** Position on screen */
    position?: NotificationPosition;
    /** CSS class name for styling */
    className?: string;
    /** Callback when notification closes */
    onClose?: () => void;
    /** Enable/disable animations */
    animated?: boolean;
  }

  /**
   * Notification display options
   */
  export interface DisplayOptions extends BaseConfig {
    /** Notification type/style */
    type?: NotificationType;
    /** Title/label for the notification */
    title?: string;
    /** Icon to display (if library supports it) */
    icon?: string;
    /** Allow user interaction before closing */
    blocking?: boolean;
  }

  /**
   * API notification configuration
   */
  export interface ApiConfig {
    /** Show success notifications */
    showSuccess?: boolean;
    /** Show error notifications */
    showError?: boolean;
    /** Custom title for success notifications */
    successTitle?: string;
    /** Custom title for error notifications */
    errorTitle?: string;
    /** Position for notifications */
    position?: NotificationPosition;
    /** Custom success message to override API message */
    successMessage?: string;
    /** Custom error message to override API error */
    errorMessage?: string;
    /** Success notification duration */
    successDuration?: number;
    /** Error notification duration */
    errorDuration?: number;
  }

  /**
   * Validation error format
   */
  export type ValidationErrors = Record<string, string[]>;

  /**
   * API response with notifications support
   */
  export interface ApiResponseWithMessage {
    success: boolean;
    message?: string;
    error?: string;
    data?: any;
    errors?: ValidationErrors;
    statusCode?: number;
  }
}

// ============================================
// HOOK TYPES
// ============================================

export interface INotificationHook {
  // Basic notification methods
  show(
    message: string,
    type?: Notifications.NotificationType,
    title?: string,
    position?: Notifications.NotificationPosition
  ): void;

  success(
    message: string,
    title?: string,
    position?: Notifications.NotificationPosition
  ): void;

  error(
    message: string,
    title?: string,
    position?: Notifications.NotificationPosition
  ): void;

  warning(
    message: string,
    title?: string,
    position?: Notifications.NotificationPosition
  ): void;

  info(
    message: string,
    title?: string,
    position?: Notifications.NotificationPosition
  ): void;

  // Special notification methods
  banner(
    message: string,
    type?: Notifications.NotificationType,
    title?: string
  ): void;

  bottom(
    message: string,
    type?: Notifications.NotificationType,
    title?: string,
    position?: Notifications.NotificationPosition
  ): void;

  loading(message?: string, title?: string): void;

  // API-specific methods
  handleApiSuccess(
    message?: string,
    config?: Notifications.ApiConfig
  ): void;

  handleApiError(
    error: Error | string,
    config?: Notifications.ApiConfig
  ): void;

  handleApiResponse<T>(
    response: any,
    config?: Notifications.ApiConfig
  ): T | null;

  withNotification<T>(
    apiFn: () => Promise<T>,
    config?: Notifications.ApiConfig
  ): Promise<T | null>;

  showValidationErrors(
    errors: Notifications.ValidationErrors,
    config?: Notifications.ApiConfig
  ): void;

  // Utility methods
  clear(): void;
}

// ============================================
// API ERROR TYPES
// ============================================

export class NotificationError extends Error {
  constructor(
    message: string,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = 'NotificationError';
  }
}

export interface ApiErrorInfo {
  message: string;
  code?: string;
  statusCode?: number;
  errors?: Notifications.ValidationErrors;
  originalError?: Error;
}

// ============================================
// REQUEST/RESPONSE TYPES
// ============================================

export interface NotificationAwareRequest {
  notification?: Notifications.ApiConfig;
}

export interface NotificationAwareResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: Notifications.ValidationErrors;
  statusCode?: number;
}

// ============================================
// CALLBACK TYPES
// ============================================

export type NotificationCallback = () => void;
export type NotificationErrorCallback = (error: ApiErrorInfo) => void;
export type NotificationSuccessCallback = (message?: string) => void;

// ============================================
// PROVIDER TYPES
// ============================================

export interface NotificationProviderConfig {
  defaultPosition?: Notifications.NotificationPosition;
  defaultDuration?: number;
  enableAnimations?: boolean;
  onError?: NotificationErrorCallback;
  onSuccess?: NotificationSuccessCallback;
}

// ============================================
// UTILITY TYPES
// ============================================

/**
 * Helper type to extract notification config from component props
 */
export type WithNotificationProps<T = {}> = T & {
  notificationConfig?: Notifications.ApiConfig;
};

/**
 * Helper type for API handlers with notification support
 */
export type NotificationAwareHandler<T = any, R = any> = (
  input: T,
  notification: INotificationHook
) => Promise<R>;

/**
 * Type guard for checking if response has message property
 */
export function hasMessage(obj: any): obj is { message: string } {
  return typeof obj === 'object' && typeof obj.message === 'string';
}

/**
 * Type guard for checking if error is validation error
 */
export function isValidationError(
  obj: any
): obj is { errors: Notifications.ValidationErrors } {
  return (
    typeof obj === 'object' &&
    obj.errors &&
    typeof obj.errors === 'object' &&
    !Array.isArray(obj.errors)
  );
}

/**
 * Type guard for notification type
 */
export function isNotificationType(value: any): value is Notifications.NotificationType {
  return Object.values(Notifications.NotificationType).includes(value);
}

/**
 * Type guard for notification position
 */
export function isNotificationPosition(value: any): value is Notifications.NotificationPosition {
  return Object.values(Notifications.NotificationPosition).includes(value);
}

// ============================================
// GENERIC RESPONSE WRAPPER
// ============================================

/**
 * Generic wrapper for any API response with notification support
 */
export class ApiResponseWrapper<T = any> implements Notifications.ApiResponseWithMessage {
  success: boolean = false;
  data?: T;
  message?: string;
  error?: string;
  errors?: Notifications.ValidationErrors;
  statusCode?: number;

  constructor(init: Partial<ApiResponseWrapper<T>>) {
    Object.assign(this, init);
  }

  isSuccess(): this is { success: true; data: T } {
    return this.success === true;
  }

  isError(): this is { success: false; error: string } {
    return this.success === false;
  }

  hasValidationErrors(): this is { errors: Notifications.ValidationErrors } {
    return this.errors !== undefined && Object.keys(this.errors).length > 0;
  }

  getErrorMessage(): string {
    return this.error || 'An unknown error occurred';
  }

  getValidationErrorMessage(): string {
    if (!this.errors) return '';
    return Object.entries(this.errors)
      .map(([field, msgs]) => `${field}: ${msgs.join(', ')}`)
      .join('\n');
  }
}

// ============================================
// CONFIGURATION BUILDER
// ============================================

/**
 * Fluent builder for creating notification configurations
 */
export class NotificationConfigBuilder {
  private config: Notifications.ApiConfig = {
    showSuccess: true,
    showError: true,
  };

  withSuccessTitle(title: string): this {
    this.config.successTitle = title;
    return this;
  }

  withErrorTitle(title: string): this {
    this.config.errorTitle = title;
    return this;
  }

  withPosition(position: Notifications.NotificationPosition): this {
    this.config.position = position;
    return this;
  }

  withSuccessMessage(message: string): this {
    this.config.successMessage = message;
    return this;
  }

  withErrorMessage(message: string): this {
    this.config.errorMessage = message;
    return this;
  }

  showSuccess(show: boolean = true): this {
    this.config.showSuccess = show;
    return this;
  }

  showError(show: boolean = true): this {
    this.config.showError = show;
    return this;
  }

  withSuccessDuration(ms: number): this {
    this.config.successDuration = ms;
    return this;
  }

  withErrorDuration(ms: number): this {
    this.config.errorDuration = ms;
    return this;
  }

  build(): Notifications.ApiConfig {
    return { ...this.config };
  }
}
