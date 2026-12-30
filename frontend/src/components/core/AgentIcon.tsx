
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
    large: 360,
  } as const;

  return (
    <div
      style={{
        width: sizeMap[size],
        height: size === 'large' ? 100 : 'auto',
        maxWidth: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        margin: '0 auto',
        flexShrink: 0,
      }}
    >
      <img
        src={pdcLogo}
        alt={alt}
        style={{
          width: '100%',
          height: 'auto',
          objectFit: 'contain',
          background: 'transparent',
          border: 'none',
          borderRadius: 0,
          boxShadow: 'none',
          display: 'block',
        }}
      />
    </div>
  );
}
