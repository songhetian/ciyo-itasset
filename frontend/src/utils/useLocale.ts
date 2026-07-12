import { useStore } from '../store';
import defaultLocale from '../locale';

function useLocale(locale = null) {
  const { lang } = useStore();

  return (locale || defaultLocale)[lang] || {};
}

export default useLocale;
