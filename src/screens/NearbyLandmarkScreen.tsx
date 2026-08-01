import React from 'react';
import { LandmarkRadarScreen } from './LandmarkRadarScreen';
import { FlightSchedule, Airport } from '../types';
import airportsData from '../data/airports.json';
import { estimateFlightDurationMs } from '../flight/durationEstimate';

const airports: Airport[] = airportsData as Airport[];

interface NearbyLandmarkScreenProps {
  onBack?: () => void;
}

export const NearbyLandmarkScreen: React.FC<NearbyLandmarkScreenProps> = ({
  onBack = () => {},
}) => {
  const defaultSchedule: FlightSchedule = {
    id: 'default',
    flightNumber: 'KE703',
    origin: airports[0],
    destination: airports[2],
    departureUtcMs: Date.now(),
    totalDurationMs: estimateFlightDurationMs(
      airports[0].lat,
      airports[0].lng,
      airports[2].lat,
      airports[2].lng
    ),
  };

  return <LandmarkRadarScreen schedule={defaultSchedule} onBackToSetup={onBack} />;
};

export default NearbyLandmarkScreen;
