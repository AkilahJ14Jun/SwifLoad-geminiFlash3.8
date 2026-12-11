'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

export interface LocationPoint {
  lat: number;
  lng: number;
  label?: string;
  name?: string;
  vehicleCategory?: string;
  vehicleModel?: string;
  vehicleNumber?: string;
  markerColor?: 'amber' | 'red';
  currentStatus?: string;
  isOnline?: boolean;
}

export interface LeafletMapProps {
  /** Optional pickup location */
  pickup?: LocationPoint | null;
  /** Optional drop/delivery location */
  drop?: LocationPoint | null;
  /** Optional single driver/courier current GPS position */
  driver?: LocationPoint | null;
  /** Optional multiple fleet drivers for radar & telematics view */
  drivers?: LocationPoint[];
  /** Route orientation: connects driver->pickup or pickup->drop */
  targetDestination?: 'pickup' | 'drop';
  /** Optional service zones for admin / operations */
  zones?: Array<{ id: string; name: string; center: { lat: number; lng: number }; radiusKm: number; isActive: boolean }>;
  /** Optional interactive mode */
  interactive?: boolean;
  onMapClick?: (coords: { lat: number; lng: number }) => void;
  /** Default map center when no coordinates are supplied (Coimbatore default: 11.0168, 76.9558) */
  center?: { lat: number; lng: number };
  defaultCenter?: [number, number];
  /** Default initial zoom level */
  zoom?: number;
  defaultZoom?: number;
  /** Tailwind or CSS classes for container sizing */
  className?: string;
  /** Whether to auto-fit bounds on coordinate changes */
  autoFitBounds?: boolean;
}

export default function LeafletMap({
  pickup,
  drop,
  driver,
  drivers = [],
  targetDestination = 'pickup',
  zones = [],
  interactive = false,
  onMapClick,
  center,
  defaultCenter = [11.0168, 76.9558], // Coimbatore, Tamil Nadu
  zoom,
  defaultZoom = 13,
  className = 'h-64 w-full rounded-2xl',
  autoFitBounds,
}: LeafletMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<{ [key: string]: L.Marker | L.Polyline | L.Circle }>({});
  const hasFittedBoundsRef = useRef<boolean>(false);
  const userInteractedRef = useRef<boolean>(false);

  // 1. Initialize Map instance once on client mount
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter: [number, number] = center
      ? [center.lat, center.lng]
      : defaultCenter;
    const initialZoom = zoom ?? defaultZoom;

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: initialZoom,
      zoomControl: true,
      scrollWheelZoom: true,
      dragging: true,
      touchZoom: true,
      doubleClickZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    if (interactive && onMapClick) {
      map.on('click', (e: L.LeafletMouseEvent) => {
        onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng });
      });
    }

    // Retain user's manual zoom & pan position so re-renders don't reset view
    map.on('zoomstart', () => {
      userInteractedRef.current = true;
    });
    map.on('dragstart', () => {
      userInteractedRef.current = true;
    });

    mapRef.current = map;

    // Invalidate container size after mount layout
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 200);

    const handleResize = () => {
      map.invalidateSize();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // 2. React to coordinate changes: update markers, polylines, and bounds
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear previous markers, circles & polylines
    Object.values(markersRef.current).forEach((m) => m.remove());
    markersRef.current = {};

    const bounds: L.LatLngExpression[] = [];

    // Red pulsing glow icon for Driver / Courier GPS (matching MicroService-SwiftLoad)
    const driverIcon = L.divIcon({
      className: 'driver-marker',
      html: `<div style="background-color: #ef4444; width: 22px; height: 22px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(239, 68, 68, 0.8); display: flex; align-items: center; justify-content: center; color: white; font-size: 11px;">🚛</div>`,
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    });

    // Emerald green icon for Pickup / Origin
    const pickupIcon = L.divIcon({
      className: 'pickup-marker',
      html: `<div style="background-color: #10b981; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 8px rgba(16, 185, 129, 0.8); display: flex; align-items: center; justify-content: center; color: white; font-size: 10px;">🟢</div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    // Electric blue icon for Drop / Destination
    const dropIcon = L.divIcon({
      className: 'drop-marker',
      html: `<div style="background-color: #3b82f6; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 8px rgba(59, 130, 246, 0.8); display: flex; align-items: center; justify-content: center; color: white; font-size: 10px;">🏁</div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    // Render Service Zones (if provided)
    if (zones && zones.length > 0) {
      zones.forEach((zone, idx) => {
        if (!zone.isActive) return;
        const circle = L.circle([zone.center.lat, zone.center.lng], {
          radius: zone.radiusKm * 1000,
          color: '#3b82f6',
          fillColor: '#93c5fd',
          fillOpacity: 0.12,
          weight: 1.5,
          dashArray: '4, 6',
        }).addTo(map);
        circle.bindTooltip(`<b>${zone.name}</b><br/>Radius: ${zone.radiusKm} km`, {
          permanent: false,
          direction: 'top',
        });
        markersRef.current[`zone_${zone.id || idx}`] = circle;
      });
    }

    // Render Single Driver GPS Marker
    if (driver) {
      const isRed = driver.markerColor === 'red';
      const drvMarker = L.marker([driver.lat, driver.lng], {
        icon: isRed
          ? driverIcon
          : L.divIcon({
              className: 'driver-marker',
              html: `<div style="background-color: #f59e0b; width: 22px; height: 22px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 8px rgba(245, 158, 11, 0.8); display: flex; align-items: center; justify-content: center; color: white; font-size: 11px;">🚛</div>`,
              iconSize: [22, 22],
              iconAnchor: [11, 11],
            }),
        zIndexOffset: 1000,
      })
        .addTo(map)
        .bindPopup(`<b>Driver Location (GPS)</b><br/>${driver.label || 'En route'}`);
      markersRef.current['driver'] = drvMarker;
      bounds.push([driver.lat, driver.lng]);
    }

    // Render Multiple Fleet Drivers (Live Fleet Radar Telematics)
    if (drivers && drivers.length > 0) {
      drivers.forEach((d, idx) => {
        const isBusy = d.currentStatus === 'BUSY';
        const bg = isBusy ? '#ef4444' : '#f59e0b';
        const shadow = isBusy ? 'rgba(239, 68, 68, 0.8)' : 'rgba(245, 158, 11, 0.8)';
        const fleetIcon = L.divIcon({
          className: 'fleet-driver-marker',
          html: `<div style="background-color: ${bg}; width: 24px; height: 24px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px ${shadow}; display: flex; align-items: center; justify-content: center; color: white; font-size: 11px; cursor: pointer;">🚛</div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const m = L.marker([d.lat, d.lng], { icon: fleetIcon, zIndexOffset: 500 })
          .addTo(map)
          .bindPopup(`
            <div style="font-family: inherit; font-size: 12px; min-width: 150px; padding: 2px;">
              <div style="font-weight: 700; color: #0f172a; margin-bottom: 2px;">${d.name || d.label || `Driver ${idx + 1}`}</div>
              <div style="color: #64748b; font-size: 11px; margin-bottom: 4px;">${d.vehicleModel || 'Commercial Vehicle'} ${d.vehicleNumber ? `• ${d.vehicleNumber}` : ''}</div>
              <span style="background-color: ${isBusy ? '#fee2e2' : '#fef3c7'}; color: ${isBusy ? '#991b1b' : '#92400e'}; padding: 2px 6px; border-radius: 9999px; font-weight: 600; font-size: 10px;">
                ${d.currentStatus || 'ONLINE'}
              </span>
            </div>
          `);
        markersRef.current[`driver_${idx}`] = m;
        bounds.push([d.lat, d.lng]);
      });
    }

    // Render Pickup Marker
    if (pickup) {
      const pMarker = L.marker([pickup.lat, pickup.lng], { icon: pickupIcon })
        .addTo(map)
        .bindPopup(`<b>Pickup:</b> ${pickup.label || 'Origin'}`);
      markersRef.current['pickup'] = pMarker;
      bounds.push([pickup.lat, pickup.lng]);
    }

    // Render Drop Marker
    if (drop) {
      const dMarker = L.marker([drop.lat, drop.lng], { icon: dropIcon })
        .addTo(map)
        .bindPopup(`<b>Drop:</b> ${drop.label || 'Destination'}`);
      markersRef.current['drop'] = dMarker;
      bounds.push([drop.lat, drop.lng]);
    }

    // Draw Dashed Route Polyline
    const polylineCoords: [number, number][] = [];
    if (driver && targetDestination === 'pickup' && pickup) {
      polylineCoords.push([driver.lat, driver.lng], [pickup.lat, pickup.lng]);
    } else if (driver && targetDestination === 'drop' && drop) {
      polylineCoords.push([driver.lat, driver.lng], [drop.lat, drop.lng]);
    } else if (pickup && drop) {
      polylineCoords.push([pickup.lat, pickup.lng], [drop.lat, drop.lng]);
    }

    if (polylineCoords.length > 1) {
      const routeLine = L.polyline(polylineCoords, {
        color: '#10b981',
        weight: 4,
        dashArray: '6, 8',
      }).addTo(map);
      markersRef.current['route'] = routeLine;
    }

    // Auto-fit viewport to active points:
    // When center is explicitly provided, respect center and do NOT auto-fit bounds unless autoFitBounds=true
    const shouldFitBounds = autoFitBounds !== undefined
      ? autoFitBounds
      : (!center && (pickup || drop));

    if (shouldFitBounds && bounds.length > 1 && !userInteractedRef.current && !hasFittedBoundsRef.current) {
      map.fitBounds(L.latLngBounds(bounds), { padding: [40, 40] });
      hasFittedBoundsRef.current = true;
    } else if (center && !userInteractedRef.current && !hasFittedBoundsRef.current) {
      map.setView([center.lat, center.lng], zoom ?? defaultZoom);
      hasFittedBoundsRef.current = true;
    }
  }, [pickup, drop, driver, drivers, targetDestination, zones, center, zoom, defaultZoom, autoFitBounds]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div ref={containerRef} className="w-full h-full min-h-[250px]" tabIndex={0} />
    </div>
  );
}
