import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import React, { } from 'react';
import { Grid, Rating } from '@mui/material';
import RateReviewIcon from '@mui/icons-material/RateReview';
import { useNavigate } from 'react-router-dom';
import { createReview } from "../../services/reviewService";
import { routes } from '../../config/routes';
export default function ReviewForm({
    open, setOpen, onConfirm, ridePost
}) {
    const [rating, setRating] = React.useState(5);
    const [comment, setComment] = React.useState("");

    //Handling when close create review form
    const handleClose = () => {
        setOpen(false);
        navigate(routes.trip + "?type=2&totalPage=0&currentPage=1&pageSize=10&status=COMPLETE")
    };

    const navigate = useNavigate()

    //handling create a review
    async function handleSubmit() {
        try {
            if (rating != 0 && ridePost) {
                const data = await createReview({
                    comment: comment, rating: rating,
                    ridePostId: ridePost.id
                })
                if (data.code == 201) {
                    navigate(routes.trip + "?type=2&totalPage=0&currentPage=1&pageSize=10&status=COMPLETE")
                }
            }
        } catch (error) {
            console.error("Error updating user info:", error);
        }
    };

    return (
        <>
            <React.Fragment>
                <Dialog
                    open={open}
                    onClose={handleClose}
                    maxWidth="sm"
                    fullWidth
                >
                    <DialogTitle alignItems={"center"} display={"flex"} columnGap={1}>
                        <RateReviewIcon />
                        <span>
                            Đánh giá tài xế
                        </span>
                    </DialogTitle>
                    <DialogContent>
                        <Grid container size={12} marginBottom={1} alignItems={"center"}>
                            <Rating
                                name="simple-controlled"
                                value={rating}
                                size='large'
                                onChange={(event, newValue) => {
                                    setRating(newValue);
                                }}

                            />
                        </Grid>
                        <Grid container size={12} marginBottom={1} alignItems={"center"}>
                            <TextField
                                required
                                margin="dense"
                                id="name"
                                name="email"
                                label="Lời đánh giá"
                                type="Text"
                                fullWidth
                                multiline
                                onChange={(e) => setComment(e.target.value)}
                                rows={4}
                                value={comment}
                                variant="outlined"
                            />
                        </Grid>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleClose} color='inherit'>Hủy</Button>
                        <Button onClick={handleSubmit} color='error' variant='contained'>Đánh giá</Button>
                    </DialogActions>
                </Dialog>
            </React.Fragment>
        </>
    )
}