import React from 'react';

const Skeleton = ({ style, className = '' }) => (
  <div className={`skeleton ${className}`} style={style} aria-hidden="true"></div>
);

export default Skeleton;
