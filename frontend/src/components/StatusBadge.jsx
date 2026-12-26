import { statusClasses } from '../utils/format.js';

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusClasses(status)}`}>
      {status}
    </span>
  );
}
