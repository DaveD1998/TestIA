import React from 'react';

interface BigBenProps {
  wrongGuesses: number;
}

const BigBen: React.FC<BigBenProps> = ({ wrongGuesses }) => {
  const parts = [
    // 1: Base
    <polygon key="1" points="110,480 190,480 200,450 100,450" fill="#D2B48C" />,
    // 2: Lower Body
    <rect key="2" x="115" y="350" width="70" height="100" fill="#D2B48C" />,
    // 3: Mid Body
    <rect key="3" x="120" y="250" width="60" height="100" fill="#D2B48C" />,
    // 4: Clock section base
    <polygon key="4" points="105,250 195,250 190,230 110,230" fill="#D2B48C" />,
    // 5: Clock Face 1
    <circle key="5" cx="150" cy="180" r="45" fill="#F0EAD6" stroke="#5C4033" strokeWidth="3" />,
    // 6: Clock Face 2 (details)
    <text key="6" x="150" y="145" textAnchor="middle" fontSize="12" fill="#5C4033" fontFamily="serif">XII</text>,
    // 7: Roof Base
    <polygon key="7" points="100,130 200,130 190,110 110,110" fill="#5C4033" />,
    // 8: Lower Spire
    <polygon key="8" points="120,110 180,110 165,60 135,60" fill="#B87333" />,
    // 9: Mid Spire
    <polygon key="9" points="135,60 165,60 155,30 145,30" fill="#B87333" />,
    // 10: Top Spire
    <polygon key="10" points="148,30 152,30 150,10" fill="#B87333" />
  ];

  return (
    <svg viewBox="0 0 300 500" className="w-full h-auto max-w-xs mx-auto" aria-label="Big Ben tower illustration">
      <g stroke="#5C4033" strokeWidth="1">
        {parts.slice(0, wrongGuesses).map(part => (
          <g key={(part.key || '').toString()} className="transition-opacity duration-500" style={{ opacity: 1 }}>
            {part}
          </g>
        ))}
      </g>
    </svg>
  );
};

export default BigBen;
