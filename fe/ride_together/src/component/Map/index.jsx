import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

export default function Map({ start, end, onRouteChange, savedRoute }) {
    const [routes, setRoutes] = useState([]);
    const [selectedRouteIndex, setSelectedRouteIndex] = useState(0);
    const [summaries, setSummaries] = useState([]);

    const startIcon = L.icon({
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
        iconSize: [32, 32],
        iconAnchor: [16, 32],
    });

    const endIcon = L.icon({
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/1673/1673221.png',
        iconSize: [32, 32],
        iconAnchor: [16, 32],
    });

    useEffect(() => {
        async function fetchTomTomRoutes() {
            if (!start || !end) return;

            if (savedRoute?.length > 0) {
                // Convert to [lat, lng] format
                const coords = savedRoute.map(p => [p.latitude, p.longitude]);
                setRoutes([coords]);
                setSummaries([null]); // Không có distance/duration từ backend
                setSelectedRouteIndex(0);
                return;
            }

            const url = `https://api.tomtom.com/routing/1/calculateRoute/${start.latitude},${start.longitude}:${end.latitude},${end.longitude}/json?maxAlternatives=2&key=${process.env.REACT_APP_TOM_TOM_KEY}`;

            try {
                const res = await fetch(url);
                const data = await res.json();

                const routesCoords = data.routes.map(route =>
                    route.legs.flatMap(leg =>
                        leg.points.map(p => [p.latitude, p.longitude])
                    )
                );

                const summaries = data.routes.map(route => ({
                    distance: route.summary.lengthInMeters,
                    duration: route.summary.travelTimeInSeconds
                }));

                setRoutes(routesCoords);
                setSummaries(summaries);
                setSelectedRouteIndex(0);
            } catch (err) {
                console.error("Failed to fetch TomTom routes", err);
            }
        }

        fetchTomTomRoutes();
    }, [start, end]);

    console.log("route ", routes)

    useEffect(() => {
        if (routes.length > 0 && typeof onRouteChange === 'function') {
            onRouteChange(selectedRouteIndex, summaries[selectedRouteIndex], routes[selectedRouteIndex]);
        }
    }, [selectedRouteIndex]);

    const selectedSummary = summaries[selectedRouteIndex];

    return (
        <div style={{ position: 'relative' }}>
            {selectedSummary && (
                <div style={{
                    position: 'absolute',
                    top: 10,
                    left: 50,
                    background: 'white',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                    zIndex: 1000,
                    fontSize: '14px',
                }}>
                    <strong>Khoảng cách:</strong> {(selectedSummary.distance / 1000).toFixed(2)} km<br />
                    <strong>Thời gian:</strong> {(selectedSummary.duration / 60).toFixed(1)} phút
                </div>
            )}

            {start?.latitude && end?.latitude && (
                <MapContainer
                    center={[start.latitude, start.longitude]}
                    zoom={14}
                    style={{
                        height: '400px', width: '100%', borderRadius: '8px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                    }}
                >
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution="&copy; OpenStreetMap contributors"
                    />
                    <Marker position={[start.latitude, start.longitude]} icon={startIcon} />
                    <Marker position={[end.latitude, end.longitude]} icon={endIcon} />

                    {routes.map((route, index) => {
                        if (index === selectedRouteIndex) return null;

                        const info = summaries[index];
                        return (
                            <Polyline
                                key={`alt-${index}`}
                                positions={route}
                                pathOptions={{
                                    color: '#6BA8FF',
                                    weight: 6,
                                    opacity: 0.9,
                                    dashArray: '5',
                                    lineCap: 'round'
                                }}
                                eventHandlers={{
                                    click: () => setSelectedRouteIndex(index)
                                }}
                            >
                                <Tooltip permanent direction="center">
                                    {(info.distance / 1000).toFixed(1)} km - {(info.duration / 60).toFixed(0)} phút
                                </Tooltip>
                            </Polyline>
                        );
                    })}

                    {routes[selectedRouteIndex] && (
                        <Polyline
                            key={`selected`}
                            positions={routes[selectedRouteIndex]}
                            pathOptions={{
                                color: '#1A73E8',
                                weight: 7,
                                opacity: 1,
                                lineCap: 'round'
                            }}
                        />
                    )}
                </MapContainer>
            )}
        </div>
    );
}
