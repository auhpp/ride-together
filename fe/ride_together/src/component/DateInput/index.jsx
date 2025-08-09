import * as React from 'react';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { PickersActionBar } from "@mui/x-date-pickers/PickersActionBar";
import dayjs from 'dayjs';
import { Button } from '@mui/material';
function CustomActionBar(props) {
    const { onClear, ...other } = props;
    return (
        <PickersActionBar
            {...other}
            actions={['clear']}
            componentsProps={{
                clearButton: {
                    onClick: onClear
                }
            }}
        />
    );
}
export default function DateInput(
    { label, date, setDate, isValidate }
) {
    const [error, setError] = React.useState("")

    return (
        <>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DemoContainer components={['DatePicker']}>
                    <DatePicker
                        label={label}
                        sx={{ width: "100%" }}
                        format="DD/MM/YYYY"
                        value={date ? dayjs(date) : null}
                        onChange={(value) => {
                            if (isValidate) {
                                if (!value) {
                                    setError('Vui lòng chọn thời gian xuất phát');
                                } else {
                                    setError("");
                                }
                            }
                            setDate(value ? dayjs(value).format('YYYY-MM-DD') : null);
                        }}
                        slotProps={{
                            textField: {
                                helperText: error,
                                error: Boolean(error)
                            },
                        }}
                        slots={{
                            actionBar: (ownerState) => (
                                <CustomActionBar
                                    {...ownerState}
                                    onClear={() => setDate(null)}
                                />
                            )
                        }}
                    />
                </DemoContainer>
            </LocalizationProvider>
        </>
    )
}