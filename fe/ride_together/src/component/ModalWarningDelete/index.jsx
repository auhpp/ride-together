import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography
} from '@mui/material';

export default function ModalWarningDelete({ show, setShow, onCLickAgree, message }) {
    return (
        <Dialog open={show}
            onClose={() => setShow(false)}
            fullWidth={true}
            maxWidth={"xs"}
            
        >
            <DialogTitle>
                <Typography variant="h6" color="error">
                    Cảnh báo!
                </Typography>
            </DialogTitle>

            <DialogContent>
                <Typography>
                    {message ?? "Bạn có chắc chắn xóa?"}
                </Typography>
            </DialogContent>

            <DialogActions>
                <Button
                    color="inherit"
                    size="large"
                    onClick={() => setShow(false)}
                >
                    Hủy
                </Button>
                <Button
                    variant="contained"
                    color="error"
                    size="large"
                    onClick={onCLickAgree}
                >
                    Đồng ý
                </Button>
            </DialogActions>
        </Dialog>
    );
}
