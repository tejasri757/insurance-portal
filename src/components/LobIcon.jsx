import {
  TruckIcon,
  HomeIcon,
  BuildingOffice2Icon,
  UserIcon,
} from '@heroicons/react/24/outline';

const ICONS = {
  AUTO: TruckIcon,
  HOME: HomeIcon,
  COMMERCIAL: BuildingOffice2Icon,
  WORKERS_COMP: UserIcon,
};

export default function LobIcon({ lob, className = 'entity-icon' }) {
  const Icon = ICONS[lob] ?? TruckIcon;
  return <Icon className={className} aria-hidden="true" />;
}
