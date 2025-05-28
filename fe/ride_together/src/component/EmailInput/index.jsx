import { TextField } from "@mui/material";
import { useState } from "react";
import { isEmail } from "../../utils/validate";

export default function EmailInput(
    { email, setEmail, error, setError }
) {
    const validateInput = (e) => {
        var value = e.target.value;
        setEmail(value)
        setError("")
        if (!value)
            setError("Vui lòng nhập email")
        else if (!isEmail(value)) setError("Sai định dạng email")
    }

    return (
        <>
            <TextField style={{ width: "100%" }}
                error={error !== ""}
                value={email}
                type="email"
                label="Email" variant="outlined"
                helperText={error}
                onChange={validateInput}
            />
        </>
    );
}