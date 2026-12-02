import React from 'react';
import {
  Scale,
  FileCheck,
  Handshake,
  Receipt,
  Calculator,
  Building2,
  ShieldCheck,
  Briefcase,
  Layers,
  LucideIcon,
} from 'lucide-react';

export const SERVICE_ICON_OPTIONS: { key: string; label: string; Icon: LucideIcon }[] = [
  { key: 'layers', label: 'Layers', Icon: Layers },
  { key: 'scale', label: 'Compliance', Icon: Scale },
  { key: 'file-check', label: 'Audit', Icon: FileCheck },
  { key: 'handshake', label: 'Corporate', Icon: Handshake },
  { key: 'receipt', label: 'Taxation', Icon: Receipt },
  { key: 'calculator', label: 'Accounting', Icon: Calculator },
  { key: 'building-2', label: 'Entity', Icon: Building2 },
  { key: 'shield-check', label: 'Advisory', Icon: ShieldCheck },
  { key: 'briefcase', label: 'Business', Icon: Briefcase },
];

interface ServiceIconProps {
  icon?: string;
  className?: string;
}

export const ServiceIcon: React.FC<ServiceIconProps> = ({ icon, className = 'w-4 h-4' }) => {
  if (icon && icon.startsWith('data:image/')) {
    return (
      <img
        src={icon}
        alt="Service icon"
        className={`${className} object-contain rounded-sm`}
      />
    );
  }

  const matched = SERVICE_ICON_OPTIONS.find((opt) => opt.key === icon);
  const IconComponent = matched ? matched.Icon : Layers;
  return <IconComponent className={className} />;
};

