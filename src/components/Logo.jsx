import React from 'react';

export default function Logo({ 
  onlyIcon = false, 
  size = 'medium', 
  layout = 'horizontal', // 'horizontal' | 'vertical'
  variant = 'default',   // 'default' | 'dark' | 'white'
  antOnly = false
}) {
  // Sizing definitions
  const dimensions = {
    small: { icon: 38, text: '1.1rem', subtext: '0.65rem', height: 38 },
    medium: { icon: 48, text: '1.5rem', subtext: '0.8rem', height: 48 },
    large: { icon: 80, text: '2.2rem', subtext: '1.0rem', height: 80 }
  };

  const dim = dimensions[size] || dimensions.medium;

  // Render the uploaded blue ant logo image
  const renderAntIcon = () => (
    <img 
      src="/assets/ant_logo.png" 
      alt="Labour Edu Logo" 
      style={{
        width: `${dim.icon}px`,
        height: `${dim.icon}px`,
        borderRadius: '11px',
        objectFit: 'cover',
        boxShadow: '0 3px 12px rgba(0, 82, 255, 0.18)',
        display: 'block'
      }}
    />
  );

  if (onlyIcon || antOnly) {
    return renderAntIcon();
  }

  // Text colors based on variant
  const textPrimaryColor = variant === 'white' ? '#FFFFFF' : '#0B0E1E';
  const sloganAccentColor = '#0052FF';

  return (
    <div className={`logo-lockup logo-${layout} logo-variant-${variant}`} style={{
      display: 'flex',
      flexDirection: layout === 'vertical' ? 'column' : 'row',
      alignItems: 'center',
      gap: layout === 'vertical' ? '0.75rem' : '0.75rem',
      textAlign: layout === 'vertical' ? 'center' : 'left'
    }}>
      {/* Blue Ant Logo Image */}
      {renderAntIcon()}

      {/* Brand Text Elements */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        lineHeight: 1.15
      }}>
        {/* Title: LABOUR EDU */}
        <span style={{
          fontFamily: "'Outfit', 'Poppins', sans-serif",
          fontWeight: 800,
          fontSize: dim.text,
          letterSpacing: '-0.03em',
          color: textPrimaryColor
        }}>
          LABOUR <span style={{ color: sloganAccentColor }}>EDU</span>
        </span>
        
        {/* Slogan: Work Made Simple */}
        <span style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontWeight: 600,
          fontSize: dim.subtext,
          letterSpacing: '-0.01em',
          marginTop: '0.15rem',
          display: 'flex',
          alignItems: 'center',
          gap: '3px'
        }}>
          <span style={{ height: '1px', width: '8px', backgroundColor: sloganAccentColor, display: 'inline-block' }}></span>
          <span style={{ color: '#0052FF' }}>Work</span>
          <span style={{ color: '#10B981' }}>Made</span>
          <span style={{ color: '#FFC700' }}>Simple.</span>
          <span style={{ height: '1px', width: '8px', backgroundColor: '#FFC700', display: 'inline-block' }}></span>
        </span>
      </div>
    </div>
  );
}
