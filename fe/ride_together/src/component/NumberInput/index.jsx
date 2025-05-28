import { FormControl, IconButton, InputAdornment, InputLabel, OutlinedInput, TextField } from "@mui/material";


export default function NumberInput({
    number, setNumber
}) {
    return (
        <>
            <TextField style={{ width: "100%" }}
                type="email"
                label="OTP" variant="outlined"
                onChange={(e) => setNumber(e.target.value)}
            />
        </>
    );
}