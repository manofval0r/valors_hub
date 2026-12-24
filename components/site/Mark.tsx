import { piece } from '@/lib/pieces';

export const MARK_PATH = piece(5, 13, 38, 38, { top: 1, right: 1, bottom: 0, left: 0 }, 34);

/** One piece of the board. Also the favicon, see app/icon.svg. */
export default function Mark({ size = 34 }: { size?: number }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 56 56" aria-hidden="true">
      <path d={MARK_PATH} />
    </svg>
  );
}
