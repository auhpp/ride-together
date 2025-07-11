import { FormControl, FormHelperText, Input, InputAdornment, InputLabel, List, ListItem, ListItemText, Paper } from "@mui/material";
import LocationOnIcon from '@mui/icons-material/LocationOn';
import axios from "axios";
import { useEffect, useState } from "react";
import { useRef } from 'react';

function cleanAddress(raw) {
    const parts = raw.split(',').map(p => p.trim());

    if (/^(\d{5})(,\s*\d{5})*$/.test(parts[parts.length - 1])) {
        parts.pop();
    }

    if (parts.length >= 2 && parts[parts.length - 1] === parts[parts.length - 2]) {
        parts.pop();
    }

    return parts.join(', ');
}

export default function LocationInput({
    label, location, setLocation, require
}) {
    const [addresses, setAddresses] = useState([])
    const [inputValue, setInputValue] = useState(location?.name ?? "");
    const [error, setError] = useState("")

    const debounceRef = useRef(null);

    //Handling address suggestions when entering values
    const inputChange = (e) => {
        const { value } = e.target;
        if (require) {
            setInputValue(value)
            setLocation("")
            if (!value) setError("Nhập thông tin")
            else setError("")
        }

        // const apiUrl = process.env.REACT_APP_ORS_API;
        // const orsKey = process.env.REACT_APP_ORS_KEY;
        const tomtomApiUrl = process.env.REACT_APP_TOM_TOM_API;
        const tomtomKey = process.env.REACT_APP_TOM_TOM_KEY;


        if (debounceRef.current) clearTimeout(debounceRef.current);

        if (value !== "") {
            debounceRef.current = setTimeout(() => {
                //Call api auto complete of ORS
                // axios.get(`${apiUrl}/autocomplete`, {
                //     params: {
                //         api_key: orsKey,
                //         text: value,
                //         'boundary.country': 'VN',
                //         layers: 'address,venue,street,locality'
                //     }
                // }).then(res => {
                //     console.log("res ", res)
                //     const addresses = res.data.features.map(address => {
                //         const props = address.properties;

                //         const nameParts = [
                //             props.locality,
                //             props.county,
                //             props.region
                //         ].filter(Boolean);

                //         const name = nameParts.join(', ');

                //         return {
                //             name,
                //             longitude: address.geometry.coordinates[0],
                //             latitude: address.geometry.coordinates[1],
                //         };
                //     });

                //     setAddresses(addresses);
                // });

                //Call api auto complete of Tom Tom
                const encodedValue = encodeURIComponent(value);
                axios.get(`${tomtomApiUrl}/geocode/` + encodedValue + ".json", {
                    params: {
                        key: tomtomKey,
                        text: value,
                        language: 'vi-VN',
                        countrySet: 'VN'
                    }
                }).then(res => {
                    console.log("res = ", res)
                    const addresses = res.data.results.map(it => {
                        return {
                            name: cleanAddress(it.address.freeformAddress),
                            longitude: it.position.lon,
                            latitude: it.position.lat,
                        };
                    });

                    setAddresses(addresses);
                });
            }, 300);
        } else {
            setAddresses([]);
        }
    };

    //Handling when select an address
    const handleSelectAddress = (address) => {
        setLocation(address);
        setInputValue(address.name);
        setAddresses([]);
    };
    return (
        <>
            <div style={{ position: "relative" }}>
                <FormControl fullWidth sx={{ m: 1 }} variant="standard">
                    <InputLabel
                        error={error != ""}
                        htmlFor="standard-adornment-amount">{label}</InputLabel>
                    <Input
                        id="standard-adornment-amount"
                        placeholder="Nhập xã, huyện, tỉnh"
                        onChange={inputChange}
                        value={inputValue}
                        readOnly={setLocation ? false : true}
                        startAdornment={
                            <InputAdornment position="start">
                                <LocationOnIcon />
                            </InputAdornment>
                        }
                        error={error != ""}
                    />
                    {error && (
                        <FormHelperText style={{ "color": "#d32f2f" }}>{error}</FormHelperText>
                    )}
                </FormControl>

                {addresses.length > 0 && (
                    <Paper
                        elevation={3}
                        style={{
                            position: "absolute",
                            zIndex: 10,
                            top: 60,
                            left: 8,
                            right: -10,
                            maxHeight: 200,
                            overflowY: "auto"
                        }}
                    >
                        <List>
                            {addresses.map((address, index) => (
                                <ListItem
                                    key={index}
                                    button
                                    onClick={() => handleSelectAddress(address)}
                                >
                                    <ListItemText primary={address.name} />
                                </ListItem>
                            ))}
                        </List>
                    </Paper>
                )}
            </div>
        </>
    )
}