'use client';

interface MadeByBadgeProps {
  variant?: 'map' | 'editorial';
  className?: string;
}

const PORTFOLIO_URL = 'https://guysitsmewalid.xyz/';

export function WalidRamLogo({ className = 'h-4 w-auto' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 785 999"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M 551 377 L 553 382 L 559 388 L 564 391 L 571 393 L 586 393 L 592 391 L 592 388 L 579 380 L 567 377 Z M 417 97 L 277 85 L 153 159 L 97 294 L 135 424 L 219 484 L 308 486 L 209 430 L 169 338 L 199 240 L 276 184 L 387 191 L 507 301 L 482 238 L 416 177 L 335 151 L 260 162 L 204 197 L 155 267 L 146 355 L 182 434 L 162 418 L 123 314 L 149 209 L 226 133 L 342 107 L 431 132 L 501 188 L 546 256 L 565 336 L 678 453 L 656 477 L 529 412 L 593 580 L 575 646 L 532 697 L 545 603 L 456 474 L 485 374 L 431 339 L 501 348 L 500 328 L 395 306 L 452 383 L 436 488 L 219 553 L 144 604 L 119 667 L 154 629 L 149 713 L 105 762 L 80 918 L 151 918 L 135 889 L 180 809 L 284 730 L 334 732 L 247 811 L 316 918 L 369 918 L 283 821 L 365 729 L 412 731 L 456 918 L 518 918 L 492 882 L 517 729 L 571 695 L 630 756 L 591 852 L 562 860 L 569 903 L 608 870 L 655 749 L 586 674 L 617 574 L 577 473 L 661 502 L 703 443 L 590 325 L 528 178 Z M 530 697 L 531 696 L 532 697 L 531 698 Z M 443 511 L 461 537 L 509 588 L 525 624 L 522 657 L 488 730 L 471 870 L 449 785 L 424 660 L 408 707 L 301 708 L 311 671 L 306 632 L 296 667 L 271 709 L 229 750 L 164 788 L 113 876 L 130 778 L 156 753 L 171 722 L 177 690 L 180 626 L 191 605 L 210 588 L 248 570 Z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

export function MadeByBadge({ variant = 'map', className = '' }: MadeByBadgeProps) {
  if (variant === 'editorial') {
    return (
      <a
        href={PORTFOLIO_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Made by Walid — Open portfolio in a new tab"
        title="Made by Walid · guysitsmewalid.xyz"
        className={`group inline-flex items-center gap-2 rounded-full border border-[#103b32]/15 bg-[#103b32]/[0.04] px-3 py-1.5 text-[11.5px] font-medium text-[#2c4a41] transition-all hover:border-[#103b32]/35 hover:bg-[#103b32] hover:text-[#f9fbf5] ${className}`}
      >
        <span className="tracking-[0.02em]">Made by</span>
        <WalidRamLogo className="h-[17px] w-auto transition-transform duration-200 group-hover:scale-110" />
      </a>
    );
  }

  return (
    <a
      href={PORTFOLIO_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Made by Walid — Open portfolio in a new tab"
      title="Made by Walid · guysitsmewalid.xyz"
      className={`group pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/22 bg-[#0a241d]/52 px-3 py-1.5 text-[11px] font-medium text-white/90 shadow-[0_6px_20px_rgba(4,20,15,0.28)] backdrop-blur-md transition-all hover:border-[#ffbd54]/60 hover:bg-[#0d3027]/78 hover:text-white ${className}`}
    >
      <span className="tracking-[0.02em] text-white/80 transition-colors group-hover:text-white">
        Made by
      </span>
      <WalidRamLogo className="h-[17px] w-auto text-white transition-all duration-200 group-hover:scale-110 group-hover:text-[#ffbd54]" />
    </a>
  );
}
