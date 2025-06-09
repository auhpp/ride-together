import { Grid } from "@mui/material";
import Avatar from "../Avatar";
import { getImage } from "../../services/imageService";
import React from "react";

export default function CustomerItem({
    customer
}) {
    const [avatarSrc, setAvatarSrc] = React.useState(undefined);
    
    //get image
    React.useEffect(() => {
        (async () => {
            if (customer) {
                const avatarUrl = customer.avatar;
                const lastSlashIndex = avatarUrl.lastIndexOf("/");
                const fileName = avatarUrl.substring(lastSlashIndex + 1);
                const image = await getImage({
                    folder: "AVATAR",
                    fileName: fileName,
                    userEmail: customer.email
                });
                if (image) {
                    setAvatarSrc(image);
                }
            }
        })();
    }, []
    )
    return (
        <>
            <Grid container size={9}>
                <Grid
                    container
                    justifyContent={"center"}
                    size={2}
                    alignItems={"center"}
                >
                    <Avatar
                        avatarSrc={avatarSrc}
                    />
                </Grid>
                <Grid size={9}>
                    <div>{customer.fullName}</div>
                    <div>{customer.email}</div>
                </Grid>
            </Grid>
        </>
    )
}