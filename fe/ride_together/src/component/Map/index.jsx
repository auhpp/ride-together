import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

export default function Map({ start, end }) {
    const [routeCoords, setRouteCoords] = useState([]);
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
    const [summary, setSummary] = useState(null);

    useEffect(() => {
        //Get route of start location and end location and get duration/distance info
        async function fetchRoute() {
            if (!start || !end) return;

            //body request
            const body = {
                coordinates: [
                    [start.longitude, start.latitude],
                    [end.longitude, end.latitude]
                ],
                options: {
                    avoid_borders: "all",
                    avoid_features: ["ferries"]
                },
                preference: "shortest"
            };

            try {
                //call api geojson of ORS
                const res = await fetch(
                    'https://api.openrouteservice.org/v2/directions/driving-car/geojson',
                    {
                        method: 'POST',
                        headers: {
                            'Authorization': process.env.REACT_APP_ORS_KEY,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(body)
                    }
                );

                const data = await res.json();
                const coords =
                    data.features?.[0]?.geometry?.coordinates?.map(
                        ([lon, lat]) => [lat, lon]
                    ) || [];
                const summaryData = data.features?.[0]?.properties?.summary;
                setRouteCoords(coords);
                setSummary(summaryData);
            } catch (err) {
                console.error('Fetch ORS failed', err);
            }
        }

        fetchRoute();
    }, [start, end]);

    return (
        <>
            <div style={{ position: 'relative' }}>
                {/*  duration/distance info */}
                {summary && (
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
                        <strong>Khoảng cách:</strong> {(summary.distance / 1000).toFixed(2)} km<br />
                        <strong>Thời gian: </strong>
                        {(summary.duration > 3600 ? summary.duration / 3600 : summary.duration / 60).toFixed(1)}
                        {summary.duration > 3600 ? " giờ" : " phút"}
                    </div>
                )}
                {start?.latitude && start?.longitude && end?.latitude && end?.longitude && (
                    <MapContainer
                        center={[start.latitude, start.longitude]}
                        zoom={14}
                        style={{
                            height: '300px', width: '100%', borderRadius: '8px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                        }}
                    >
                        <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution="&copy; OpenStreetMap contributors"
                        />
                        <Marker position={[start.latitude, start.longitude]} icon={startIcon} />
                        <Marker position={[end.latitude, end.longitude]} icon={endIcon} />
                        {routeCoords.length > 0 && (
                            <>
                                <Polyline
                                    positions={routeCoords}
                                    pathOptions={{
                                        color: 'rgba(0, 0, 139, 0.5)',
                                        weight: 10, opacity: 0.7, lineCap: 'round'
                                    }}
                                />
                                <Polyline
                                    positions={routeCoords}
                                    pathOptions={{
                                        color: '#4285F4', weight: 6, opacity: 1,
                                        dashArray: '10,6', lineCap: 'round'
                                    }}
                                />
                            </>
                        )}
                    </MapContainer>
                )}
            </div>
        </>
    )
}
