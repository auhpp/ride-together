import * as React from 'react';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import dayjs from 'dayjs';

export default function TimeInput({
    label, time, setTime
}) {
    const [error, setError] = React.useState("")

    return (
        <>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DemoContainer components={['TimePicker']}>
                    <TimePicker label={label}
                        value={time ? dayjs(`1970-01-01T${time}`) : null}
                        onChange={(value) => {
                            setTime(dayjs(value).format('HH:mm'))
                            if (!value) {
                                setError('Vui lòng chọn thời gian xuất phát');
                            }
                            else {
                                setError("")
                            }
                        }
                        }
                        slotProps={{
                            textField: {
                                helperText: error,
                                error: Boolean(error)
                            },
                        }}
                    />
                </DemoContainer>
            </LocalizationProvider>
        </>
    )
}