import { FormControl, FormHelperText, IconButton, InputAdornment, InputLabel, OutlinedInput } from "@mui/material";
import { useState } from "react";
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { checkPasswordStrength } from "../../utils/validate";

export default function PasswordInput({
    password, setPassword, error, setError, label, isValidateStrength
}) {
    const [showPassword, setShowPassword] = useState(false);

    const handleClickShowPassword = () => setShowPassword((show) => !show);

    const validateInput = (e) => {
        var value = e.target.value;
        setPassword(value)
        if (isValidateStrength) {
            if (!value) {
                setError("Vui lòng nhập mật khẩu");
            } else if (isValidateStrength) {
                console.log("isValidateStrength: ", isValidateStrength);
                const [strength, tips] = checkPasswordStrength(value);
                if (strength < 4) setError(tips);
                else setError("");
            }
            else {
                setError("")
            }
        }
    }

    const handleMouseDownPassword = (event) => {
        event.preventDefault();
    };

    const handleMouseUpPassword = (event) => {
        event.preventDefault();
    };


    return (
        <>
            <FormControl
                error={error != ""}
                sx={{ width: "100%" }} variant="outlined">
                <InputLabel htmlFor="outlined-adornment-password">{label}</InputLabel>
                <OutlinedInput
                    id="outlined-adornment-password"
                    type={showPassword ? 'text' : 'password'}
                    onChange={(e) => validateInput(e)}
                    value={password}
                    endAdornment={
                        <InputAdornment position="end">
                            <IconButton
                                aria-label={
                                    showPassword ? 'hide the password' : 'display the password'
                                }
                                onClick={handleClickShowPassword}
                                onMouseDown={handleMouseDownPassword}
                                onMouseUp={handleMouseUpPassword}
                                edge="end"
                            >
                                {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                        </InputAdornment>
                    }
                    label={label}
                />
                {error && (
                    <FormHelperText>{error}</FormHelperText>
                )}
            </FormControl>
        </>
    );
}