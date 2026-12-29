import pdcLogo from './PDC_Entra_Logo.png';

interface AgentIconProps {
  alt?: string;
  size?: 'small' | 'medium' | 'large';
  logoUrl?: string;
}

export function AgentIcon({
  alt = "PDC-AI Assistant",
  size = 'medium',
}: AgentIconProps) {
  const sizeMap = {
    small: 40,
    medium: 80,
    large: 180,
  } as const;

  return (
    <img
      src={pdcLogo}
      alt={alt}
      style={{
        width: sizeMap[size],
        height: 'auto',
        maxWidth: '100%',
        objectFit: 'contain',
        background: 'transparent',
        border: 'none',
        borderRadius: 0,
        boxShadow: 'none',
        display: 'block',
        margin: '0 auto',
      }}
    />
  );
}
