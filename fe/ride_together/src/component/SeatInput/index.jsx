import { FormControl, FormHelperText, Input, InputAdornment, InputLabel } from "@mui/material";
import PeopleIcon from '@mui/icons-material/People';
import { useState } from "react";
export default function SeatInput({
    seat, setSeat, disable
}) {
    const [error, setError] = useState("")
    
    const inputChange = (e) => {
        setSeat(e.target.value)
        if (!e.target.value) {
            setError("Nhập số chỗ ngồi")
        }
        else {
            setError("")
        }
    }
    return (
        <>
            <FormControl fullWidth sx={{ m: 1 }} variant="standard">
                <InputLabel
                    error={error != ""}
                    htmlFor="standard-adornment-amount">Chỗ ngồi</InputLabel>
                <Input
                    value={seat}
                    type=""
                    id="standard-adornment-amount"
                    startAdornment={<InputAdornment position="start"><PeopleIcon /></InputAdornment>}
                    endAdornment={<InputAdornment position="start">Chỗ</InputAdornment>}
                    error={error != ""}
                    disabled={disable}
                    onChange={inputChange}
                />
                {error && (
                    <FormHelperText style={{ "color": "#d32f2f" }}>{error}</FormHelperText>
                )}
            </FormControl>
        </>
    )
}