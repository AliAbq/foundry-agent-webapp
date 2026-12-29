import { Avatar } from '@fluentui/react-components';
import pdcLogo from './PDC_Entra_Logo.png';

interface AgentIconProps {
  alt?: string;
  size?: 'small' | 'medium' | 'large';
  logoUrl?: string;
}

export function AgentIcon({
  alt = "PDC-AI Assistant",
  size = 'medium',
  logoUrl
}: AgentIconProps) {
  const sizeMap = {
    small: 32,
    medium: 40,
    large: 48,
  } as const;

  return (
    <Avatar
      aria-label={alt}
      image={{
        src: logoUrl || pdcLogo,
        style: {
          objectFit: 'contain',
          padding: '4px',
        },
      }}
      size={sizeMap[size]}
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #95C13D',
      }}
    />
  );
}
