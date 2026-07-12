import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

export function formatDate(
  value: string | Date | null | undefined,
  format: string = 'YYYY-MM-DD'
): string {
  if (!value) return '-';
  return dayjs(value).format(format);
}

export function formatDateTime(
  value: string | Date | null | undefined,
  showSeconds: boolean = false
): string {
  if (!value) return '-';
  const format = showSeconds ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD HH:mm';
  return dayjs(value).format(format);
}

export function formatRelativeTime(
  value: string | Date | null | undefined
): string {
  if (!value) return '-';
  const now = dayjs();
  const target = dayjs(value);
  const diffMinutes = now.diff(target, 'minute');

  if (diffMinutes < 1) return '刚刚';
  if (diffMinutes < 60) return `${diffMinutes}分钟前`;

  const diffHours = now.diff(target, 'hour');
  if (diffHours < 24) return `${diffHours}小时前`;

  const diffDays = now.diff(target, 'day');
  if (diffDays < 7) return `${diffDays}天前`;

  return dayjs(value).format('YYYY-MM-DD');
}
