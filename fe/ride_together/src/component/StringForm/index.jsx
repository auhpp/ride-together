import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from "@mui/material";
import React from "react";

export default function StringForm({
    open, setOpen, value, label, setValue, handleSubmit, placeholder
}) {
    const handleClose = () => {
        setOpen(false)
    }
    return (
        <>
            <React.Fragment>
                <Dialog
                    open={open}
                    onClose={handleClose}
                    maxWidth="sm"
                    fullWidth
                    slotProps={{
                        paper: {
                            component: 'form',
                            onSubmit: (event) => {
                                event.preventDefault();
                                const formData = new FormData(event.currentTarget);
                                const formJson = Object.fromEntries(formData.entries());
                                const email = formJson.email;
                                console.log(email);
                                handleClose();
                            },
                        },
                    }}
                >
                    <DialogTitle>{label}</DialogTitle>
                    <DialogContent>
                        <TextField
                            required
                            margin="dense"
                            id="name"
                            name="email"
                            label={placeholder}
                            type="Text"
                            fullWidth
                            multiline
                            onChange={(e) => setValue(e.target.value)}
                            value={value}
                            variant="outlined"
                        />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleClose} color="inherit">Hủy</Button>
                        <Button onClick={handleSubmit} color="error" variant="contained">Cập nhật</Button>
                    </DialogActions>
                </Dialog>
            </React.Fragment>
        </>
    )
}