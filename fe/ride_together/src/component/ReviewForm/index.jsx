import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import React, { useEffect } from 'react';
import { Grid, Rating, Typography } from '@mui/material';
import RateReviewIcon from '@mui/icons-material/RateReview';
import { useNavigate } from 'react-router-dom';
import { createReview } from "../../services/reviewService";
import { routes } from '../../config/routes';
import { getImage } from '../../services/imageService';
import Avatar from '../Avatar';
import StarRateIcon from '@mui/icons-material/StarRate';
import classNames from 'classnames/bind';
import style from "./ReviewForm.module.css"
const cn = classNames.bind(style)

export default function ReviewForm({
    open, setOpen, onConfirm, ridePost, booking, setUpdate
}) {
    const [rating, setRating] = React.useState(5);
    const [comment, setComment] = React.useState("");
    const [avatarSrc, setAvatarSrc] = React.useState(undefined);

    //Handling when close create review form
    const handleClose = () => {
        setOpen(false);
        // navigate(routes.trip + "?type=2&totalPage=0&currentPage=1&pageSize=10&status=COMPLETE")
    };

    const navigate = useNavigate()
    useEffect(() => {
        (async () => {
            if (ridePost) {
                const avatarUrl = ridePost.user.avatar;
                const lastSlashIndex = avatarUrl.lastIndexOf("/");
                const fileName = avatarUrl.substring(lastSlashIndex + 1);
                const image = await getImage({
                    folder: "AVATAR",
                    fileName: fileName,
                    userEmail: ridePost.user.email
                });
                if (image) {
                    setAvatarSrc(image);
                }
            }
        })();
    }, []
    )
    //handling create a review
    async function handleSubmit() {
        try {
            if (rating != 0 && booking) {
                const data = await createReview({
                    comment: comment, rating: rating,
                    bookingId: booking.id
                })
                if (data.code == 201) {
                    setUpdate(new Date())
                    setOpen(false)
                    // if (isNavigate)
                    // navigate(routes.trip + "?type=2&totalPage=0&currentPage=1&pageSize=10&status=COMPLETE")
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
                        <Grid
                            paddingBlock={2}
                            paddingLeft={4}
                            container alignItems={"center"} >
                            <Grid size={2}>
                                <Avatar
                                    setAvatarSrc={setAvatarSrc}
                                    avatarSrc={avatarSrc}
                                />
                            </Grid>
                            <Grid size={5}>
                                <Typography fontWeight={"bold"}>
                                    {ridePost.user.fullName}
                                </Typography>
                            </Grid>
                            <Grid size={2} container spacing={1} alignItems={"center"}>
                                <Grid size="auto">
                                    <StarRateIcon className={cn('star')} />
                                </Grid>
                                <Grid size="auto">
                                    <Typography className={cn('rating')} fontWeight={"bold"}>
                                        {ridePost.user.rating.toFixed(1)}
                                    </Typography>
                                </Grid>
                            </Grid>
                        </Grid>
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