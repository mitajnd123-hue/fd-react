/**
 * Notification System - Awesome Notifications Integration
 * Displays toast notifications with dynamic API messages and close button
 */

export type NotificationType = 'success' | 'warning' | 'danger' | 'info';
export type NotificationPosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';

const notificationDuration = process.env.NEXT_PUBLIC_NOTIFICATION_DURATION_MS
  ? Number(process.env.NEXT_PUBLIC_NOTIFICATION_DURATION_MS)
  : 10000;

function getAWN(): any {
  if (typeof window === 'undefined') return null;
  return (window as any).AWN;
}

function createCloseButton(notification: any): void {
  if (!notification) return;

  try {
    const closeButton = document.createElement('span');
    closeButton.innerHTML = '×';
    closeButton.className = 'awn-toast-close';
    closeButton.style.cursor = 'pointer';
    closeButton.style.fontSize = '24px';
    closeButton.style.fontWeight = '300';
    closeButton.style.position = 'absolute';
    closeButton.style.top = '8px';
    closeButton.style.right = '8px';
    closeButton.style.opacity = '0.5';
    closeButton.setAttribute('tabindex', '0');

    closeButton.onmouseover = () => { closeButton.style.opacity = '1'; };
    closeButton.onmouseout = () => { closeButton.style.opacity = '0.5'; };
    closeButton.onclick = () => notification.remove();
    closeButton.onkeydown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        notification.remove();
      }
    };

    notification.appendChild(closeButton);
  } catch (error) {
    console.error('Error creating close button:', error);
  }
}

/**
 * Show notification with theme icon and close button (configurable duration)
 */
export function notification_alert(
  alert_style: NotificationType = 'success',
  msg: string = '',
  title: string = '',
  position: NotificationPosition = 'top-right'
): void {
  const AWN = getAWN();
  if (!AWN) return;

  try {
    const notifier = new AWN({
      position,
      durations: { global: notificationDuration }
    });

    let notification = null;

    switch (alert_style) {
      case 'success':
        notification = notifier.success(msg, { labels: { success: title } });
        break;
      case 'warning':
        notification = notifier.warning(msg, { labels: { warning: title } });
        break;
      case 'danger':
        notification = notifier.alert(msg, { labels: { alert: title } });
        break;
      default:
        notification = notifier.info(msg, { labels: { info: title } });
    }

    if (notification) {
      createCloseButton(notification);
    }
  } catch (error) {
    console.error('Notification error:', error);
  }
}

/**
 * Show banner notification with container and theme icon (configurable duration)
 */
export function notification_banner(
  alert_style: NotificationType = 'success',
  msg: string = '',
  title: string = ''
): void {
  const AWN = getAWN();
  if (!AWN) return;

  try {
    const container = document.getElementById('notification-container');
    
    const notifier = new AWN({
      position: 'top-right' as NotificationPosition,
      durations: { global: notificationDuration },
      container
    });

    let notification = null;

    switch (alert_style) {
      case 'success':
        notification = notifier.success(msg, { labels: { success: title } });
        break;
      case 'warning':
        notification = notifier.warning(msg, { labels: { warning: title } });
        break;
      case 'danger':
        notification = notifier.alert(msg, { labels: { alert: title } });
        break;
      default:
        notification = notifier.info(msg, { labels: { info: title } });
    }

    if (notification) {
      createCloseButton(notification);
    }
  } catch (error) {
    console.error('Banner notification error:', error);
  }
}

/**
 * Show bottom positioned notification with theme icon
 */
export function notification_bottom(
  alert_style: NotificationType = 'success',
  msg: string = '',
  title: string = '',
  position: NotificationPosition = 'bottom-right'
): void {
  const AWN = getAWN();
  if (!AWN) return;

  try {
    const notifier = new AWN({
      position,
      durations: { global: notificationDuration }
    });

    let notification = null;

    switch (alert_style) {
      case 'success':
        notification = notifier.success(msg, { labels: { success: title } });
        break;
      case 'warning':
        notification = notifier.warning(msg, { labels: { warning: title } });
        break;
      case 'danger':
        notification = notifier.alert(msg, { labels: { alert: title } });
        break;
      default:
        notification = notifier.info(msg, { labels: { info: title } });
    }

    if (notification) {
      createCloseButton(notification);
    }
  } catch (error) {
    console.error('Bottom notification error:', error);
  }
}
