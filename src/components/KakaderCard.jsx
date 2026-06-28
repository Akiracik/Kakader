import React, { forwardRef } from 'react';
import './cards.css';

const KakaderCard = forwardRef(({ data }, ref) => {
  return (
    <div className="kakader-card-image" ref={ref}>
      {/* Dynamic Texts overlaying the cleanly erased areas */}
      <div className="dynamic-text name-text">{data.name.toUpperCase()}</div>
      <div className="dynamic-text surname-text">{data.surname.toUpperCase()}</div>
      <div className="dynamic-text no-text">{data.memberNo}</div>

      {data.photo && (
        <div className="photo-overlay">
          <img src={data.photo} alt="Profile" className="photo" />
        </div>
      )}
    </div>
  );
});

KakaderCard.displayName = 'KakaderCard';

export default KakaderCard;
