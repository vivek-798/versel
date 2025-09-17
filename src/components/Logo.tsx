import { cn } from '@/lib/utils';
import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
      className={cn(props.className)}
    >
      <path d="M12 22c-2 0-4-1-4.5-2.5s-1.5-4-3-5.5-2.5-4-2.5-6.5C2 3.5 6.5 2 12 2s10 1.5 10 7c0 2.5-1 4.5-2.5 6s-2 3.5-3 5.5-2.5 2.5-4.5 2.5z"></path>
      <path d="M12 22V12"></path>
      <path d="M12 12c4-2 6-4 6-6"></path>
      <path d="M12 12c-4-2-6-4-6-6"></path>
    </svg>
  );
}
