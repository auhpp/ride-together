import * as React from 'react';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';

export default function DateInput(
    { label, date, setDate }
) {
    const [error, setError] = React.useState("")

    return (
        <>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DemoContainer components={['DatePicker']}>
                    <DatePicker label={label}
                        readOnly={setDate ? false : true}
                        format="DD/MM/YYYY"
                        value={date ? dayjs(date) : null}
                        defaultValue={dayjs(new Date())}
                        onChange={(value) => {
                            setDate(dayjs(value).format('YYYY-MM-DD'))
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