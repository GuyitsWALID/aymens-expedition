import {
  Camera,
  Castle,
  Compass,
  Flame,
  Landmark,
  Mountain,
  Sparkles,
  Sun,
  Tent,
  Trees,
  Waves,
  type LucideProps,
} from 'lucide-react';
import type { PinIconId } from '../types/atlas';

export const PIN_ICON_OPTIONS: Array<{ id: PinIconId; label: string }> = [
  { id: 'compass', label: 'Compass' },
  { id: 'waves', label: 'Lake / Water' },
  { id: 'castle', label: 'Castle' },
  { id: 'landmark', label: 'Sanctuary' },
  { id: 'flame', label: 'Volcanic' },
  { id: 'sparkles', label: 'Culture' },
  { id: 'mountain', label: 'Highlands' },
  { id: 'tent', label: 'Camp' },
  { id: 'camera', label: 'Photo Spot' },
  { id: 'tree', label: 'Forest' },
  { id: 'sun', label: 'Desert Sun' },
];

interface PinIconProps extends LucideProps {
  icon: PinIconId;
}

export function PinIcon({ icon, ...props }: PinIconProps) {
  switch (icon) {
    case 'compass':
      return <Compass {...props} />;
    case 'waves':
      return <Waves {...props} />;
    case 'castle':
      return <Castle {...props} />;
    case 'landmark':
      return <Landmark {...props} />;
    case 'flame':
      return <Flame {...props} />;
    case 'sparkles':
      return <Sparkles {...props} />;
    case 'mountain':
      return <Mountain {...props} />;
    case 'tent':
      return <Tent {...props} />;
    case 'camera':
      return <Camera {...props} />;
    case 'tree':
      return <Trees {...props} />;
    case 'sun':
      return <Sun {...props} />;
    default:
      return <Compass {...props} />;
  }
}
