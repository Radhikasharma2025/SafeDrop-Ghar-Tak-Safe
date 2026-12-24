import { useEffect, useRef } from 'react';
import L from 'leaflet';

interface MapViewProps {
  start: { lat: number; lng: number; label?: string };
  end: { lat: number; lng: number; label?: string };
  currentPos?: { lat: number; lng: number };
  routePoints?: { lat: number; lng: number }[];
  deviatedRoutePoints?: { lat: number; lng: number }[];
  isDeviated?: boolean;
  className?: string;
}

export default function MapView({
  start,
  end,
  currentPos,
  routePoints,
  deviatedRoutePoints,
  isDeviated,
  className,
}: MapViewProps) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      zoomControl: true,
      attributionControl: true,
    }).setView([(start.lat + end.lat) / 2, (start.lng + end.lng) / 2], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    markersRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = markersRef.current;
    if (!map || !group) return;

    group.clearLayers();

    const greenIcon = L.divIcon({
      html: '<div style="background:#16a34a;width:14px;height:14px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3)"></div>',
      className: '',
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    const redIcon = L.divIcon({
      html: '<div style="background:#dc2626;width:14px;height:14px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3)"></div>',
      className: '',
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    const blueIcon = L.divIcon({
      html: '<div style="background:#0d9488;width:12px;height:12px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3)"></div>',
      className: '',
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });

    // Start marker
    L.marker([start.lat, start.lng], { icon: greenIcon })
      .addTo(group)
      .bindPopup(start.label || 'Starting Point');

    // End marker
    L.marker([end.lat, end.lng], { icon: redIcon })
      .addTo(group)
      .bindPopup(end.label || 'Destination');

    // Planned route (dashed teal)
    if (routePoints && routePoints.length > 1) {
      L.polyline(routePoints.map((p) => [p.lat, p.lng]), {
        color: '#0d9488',
        weight: 4,
        opacity: 0.6,
        dashArray: '8, 8',
      }).addTo(group);
    }

    // Deviated route (orange solid)
    if (isDeviated && deviatedRoutePoints && deviatedRoutePoints.length > 1) {
      L.polyline(deviatedRoutePoints.map((p) => [p.lat, p.lng]), {
        color: '#ea580c',
        weight: 4,
        opacity: 0.8,
      }).addTo(group);
    }

    // Current position
    if (currentPos) {
      L.marker([currentPos.lat, currentPos.lng], { icon: blueIcon })
        .addTo(group)
        .bindPopup('Current Location (Simulated)');
    }

    // Fit bounds
    const bounds = L.latLngBounds([
      [start.lat, start.lng],
      [end.lat, end.lng],
    ]);
    if (currentPos) bounds.extend([currentPos.lat, currentPos.lng]);
    map.fitBounds(bounds, { padding: [40, 40] });
  }, [start, end, currentPos, routePoints, deviatedRoutePoints, isDeviated]);

  return <div ref={containerRef} className={className} />;
}
