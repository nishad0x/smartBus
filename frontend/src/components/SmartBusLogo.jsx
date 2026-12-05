import React from 'react';
import smartBusLogo from '../assets/smartbus-logo.png';

export default function SmartBusLogo({ className = "w-10 h-10" }) {
  return (
    <img
      src={smartBusLogo}
      alt="smartBus logo"
      className={`object-contain select-none ${className}`}
      draggable={false}
    />
  );
}
