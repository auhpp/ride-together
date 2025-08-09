import { FormControl, FormHelperText, Input, InputAdornment, InputLabel, List, ListItem, ListItemText, Paper, IconButton } from "@mui/material";
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ClearIcon from '@mui/icons-material/Clear';
import axios from "axios";
import { useRef, useState } from "react";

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
    const [addresses, setAddresses] = useState([]);
    const [inputValue, setInputValue] = useState(location?.name ?? "");
    const [error, setError] = useState("");
    const debounceRef = useRef(null);

    const handleClear = () => {
        setInputValue("");
        setAddresses([]);
        setLocation({
            name: "",
            longitude: "",
            latitude: ""
        });
        if (require) {
            setError("Nhập thông tin");
        } else {
            setError("");
        }
    };

    const inputChange = (e) => {
        const { value } = e.target;
        setInputValue(value);
        if (require) {
            setLocation("");
            if (!value) setError("Nhập thông tin");
            else setError("");
        }

        const tomtomApiUrl = process.env.REACT_APP_TOM_TOM_API;
        const tomtomKey = process.env.REACT_APP_TOM_TOM_KEY;

        if (debounceRef.current) clearTimeout(debounceRef.current);

        if (value !== "") {
            debounceRef.current = setTimeout(() => {
                const encodedValue = encodeURIComponent(value);
                axios.get(`${tomtomApiUrl}/geocode/` + encodedValue + ".json", {
                    params: {
                        key: tomtomKey,
                        text: value,
                        language: 'vi-VN',
                        countrySet: 'VN'
                    }
                }).then(res => {
                    const addresses = res.data.results.map(it => ({
                        name: cleanAddress(it.address.freeformAddress),
                        longitude: it.position.lon,
                        latitude: it.position.lat,
                    }));
                    setAddresses(addresses);
                });
            }, 200);
        } else {
            setAddresses([]);
        }
    };

    const handleSelectAddress = (address) => {
        setLocation(address);
        setInputValue(address.name);
        setAddresses([]);
    };

    return (
        <div style={{ position: "relative" }}>
            <FormControl fullWidth sx={{ m: 1 }} variant="standard">
                <InputLabel
                    error={error !== ""}
                    htmlFor="standard-adornment-amount"
                >
                    {label}
                </InputLabel>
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
                    endAdornment={
                        inputValue && (
                            <InputAdornment position="end">
                                <IconButton
                                    aria-label="clear location"
                                    onClick={handleClear}
                                    edge="end"
                                    size="small"
                                >
                                    <ClearIcon fontSize="small" />
                                </IconButton>
                            </InputAdornment>
                        )
                    }
                    error={error !== ""}
                />
                {error && (
                    <FormHelperText style={{ color: "#d32f2f" }}>{error}</FormHelperText>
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
    );
}
