import * as React from 'react';
import Avatar from '@mui/material/Avatar';
import AvatarGroup from '@mui/material/AvatarGroup';
import { Grid, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getImage } from '../../services/imageService';

export default function GroupAvatars({
    users, width, height, name
}) {
    const [avatarSrcs, setAvatarSrcs] = React.useState([]);
    //get image
    React.useEffect(() => {
        (async () => {
            if (users) {
                users.forEach(async element => {
                    if (element) {
                        const avatarUrl = element.avatar;
                        const lastSlashIndex = avatarUrl.lastIndexOf("/");
                        const fileName = avatarUrl.substring(lastSlashIndex + 1);
                        const image = await getImage({
                            folder: "AVATAR",
                            fileName: fileName,
                            userEmail: element.email
                        });
                        if (image) {
                            setAvatarSrcs(prev => [...prev, image]);
                        }
                    }
                });
            }
        })();
    }, []
    )
    return (
        <>
            {
                users &&
                <Grid container direction={"column"} justifyContent={"center"} alignItems={"center"}>
                    {
                        name &&
                        <Typography fontWeight={"bold"}>{name}</Typography>
                    }
                    <AvatarGroup max={users.length + 1}>
                        {
                            avatarSrcs?.map(
                                it => (
                                    <Avatar sx={{ width: width, height: height }} alt="Remy Sharp" src={it} />
                                )
                            )
                        }
                    </AvatarGroup>
                </Grid>
            }
        </>
    );
}