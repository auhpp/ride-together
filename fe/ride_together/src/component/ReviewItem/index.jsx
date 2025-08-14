import { Grid, Rating, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { getImage } from "../../services/imageService";
import React from "react";
import Avatar from "../Avatar";
import { formatDateTime } from "../../utils/formatDate";
import { routes } from "../../config/routes";

export default function ReviewItem({
    review
}) {
    const [avatarSrc, setAvatarSrc] = React.useState(undefined);
    const navigate = useNavigate();

    //get image
    React.useEffect(() => {
        (async () => {
            if (review) {
                const avatarUrl = review.user.avatar;
                const lastSlashIndex = avatarUrl.lastIndexOf("/");
                const fileName = avatarUrl.substring(lastSlashIndex + 1);
                const image = await getImage({
                    folder: "AVATAR",
                    fileName: fileName,
                    userEmail: review.user.email
                });
                if (image) {
                    setAvatarSrc(image);
                }
            }
        })();
    }, [review]
    )
    return (
        <>
            {
                review && (
                    <Grid container>
                        <Grid size={1} onClick={() => navigate(routes.profile.replace(":id", review.user.id))}>
                            <Avatar
                                avatarSrc={avatarSrc}
                                setAvatarSrc={setAvatarSrc}
                                isEdit={false}
                            />
                        </Grid>
                        <Grid size={11}>
                            <Rating
                                size="small"
                                name="read-only" value={review.rating} readOnly />
                            <Grid container alignItems={"center"}>
                                <Typography
                                    onClick={() => navigate(routes.profile.replace(":id", review.user.id))}
                                    fontSize={"14px"}
                                    style={{ "cursor": "pointer" }}
                                    paddingRight={1}
                                    borderRight={1} borderColor={"silver"}>{review.user.fullName}</Typography>
                                <Typography
                                    fontSize={"14px"}
                                    paddingLeft={1}>{formatDateTime(review.createdAt)}</Typography>
                            </Grid>
                            <Typography
                                marginTop={1}
                            >{review.comment}</Typography>
                        </Grid>
                    </Grid>
                )
            }
        </>
    )
}