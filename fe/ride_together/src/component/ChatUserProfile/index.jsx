import { Button, Grid, Typography } from "@mui/material";
import Avatar from "../Avatar";
import style from "./ChatUserProfile.module.css";
import classNames from "classnames/bind";
import { useEffect, useState } from "react";
import { getImage } from "../../services/imageService";
import { useNavigate } from "react-router-dom";
import { routes } from "../../config/routes";

const cn = classNames.bind(style);

export default function ChatUserProfile({
    userReceive
}) {
    const [avatarSrc, setAvatarSrc] = useState("")
    const navigate = useNavigate()
    console.log("us r", userReceive)
    //get image
    useEffect(() => {
        (async () => {
            if (userReceive) {
                const avatarUrl = userReceive.avatar;
                const lastSlashIndex = avatarUrl.lastIndexOf("/");
                const fileName = avatarUrl.substring(lastSlashIndex + 1);
                const image = await getImage({
                    folder: "AVATAR",
                    fileName: fileName,
                    userEmail: userReceive.email
                });
                if (image) {
                    setAvatarSrc(image);
                }
            }
        })();
    }, [userReceive]
    )

    return (
        <>
            <Grid
                container
                justifyContent={"center"}
                size={12}
                alignItems={"center"}
                textAlign={"center"}
            >
                <Avatar avatarSrc={avatarSrc}
                    width={96} height={96}
                />
            </Grid>
            <Grid size={12}
                textAlign={"center"}
            >
                <Typography className={cn("name")} fontWeight={"bold"} marginBottom={1}
                >{userReceive?.fullName}</Typography>
                <Button
                    onClick={() => navigate(routes.profile.replace(":id", userReceive?.id))}
                    variant="contained" color="info" size="small">
                    <Typography textTransform={"none"}
                    >
                        Xem trang cá nhân
                    </Typography>
                </Button>
            </Grid>
        </>
    )
}