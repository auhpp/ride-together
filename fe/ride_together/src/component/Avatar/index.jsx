import * as React from 'react';
import AvatarMaterial from '@mui/material/Avatar';
import ButtonBase from '@mui/material/ButtonBase';
import { Alert, Badge, Button, Grid, styled } from '@mui/material';
import classNames from "classnames/bind";
import style from "./Avatar.module.css";
import { isValidImage } from '../../utils/validate';
import { uploadAvatar } from '../../services/userService';
import { getImage } from '../../services/imageService';
const cn = classNames.bind(style);

const StyledBadge = styled(Badge)(({ theme }) => ({
    '& .MuiBadge-badge': {
        backgroundColor: '#44b700',
        color: '#44b700',
        boxShadow: `0 0 0 2px ${theme.palette.background.paper}`
    }
}));

export default function Avatar(
    { isEdit, width, height, setAvatarSrc, avatarSrc, isOnline, user }
) {
    // const [avatarSrc, setAvatarSrc] = React.useState(undefined);
    const [error, setError] = React.useState(false)
    const [userAvatarSrc, setUserAvatarSrc] = React.useState(undefined)

    // //Get user info and get image
    React.useEffect(() => {
        (async () => {
            try {
                if (user) {
                    const avatarUrl = user.avatar;
                    const lastSlashIndex = avatarUrl.lastIndexOf("/");
                    const fileName = avatarUrl.substring(lastSlashIndex + 1);

                    console.log("fileName =", fileName);

                    const image = await getImage({
                        folder: "AVATAR",
                        fileName: fileName,
                        userEmail: user.email
                    });

                    console.log("image", image);

                    if (image) {
                        setUserAvatarSrc(image);
                    }
                }
            } catch (error) {
                console.error("Error fetching avatar:", error);
                setUserAvatarSrc(undefined);
            }
        })();
    }, [user]);

    //Change user avatar
    async function handleAvatarChange(event) {
        const file = event.target.files?.[0];
        if (file) {
            // Read the file as a data URL
            const reader = new FileReader();
            reader.onload = () => {
                setAvatarSrc(reader.result);
            };
            reader.readAsDataURL(file);
            //Validate file
            const valid = isValidImage(file)
            if (valid) {
                try {
                    setError(false)
                    const data = await uploadAvatar(file);
                    console.log(data)
                    if (data.code !== 200) {
                        setError(true)
                        setAvatarSrc(undefined)
                    }
                } catch (error) {
                    setError(true)
                    setAvatarSrc(undefined)
                }
            }
            else {
                setError(true)
            }
        }
    };
    return (
        <>
            <Grid className={cn("avatar")} marginRight={1}>
                <Grid size={12} >
                    <ButtonBase
                        component="label"
                        role={undefined}
                        tabIndex={-1}
                        aria-label="Avatar image"
                        sx={{
                            borderRadius: '40px',
                            '&:has(:focus-visible)': {
                                outline: '2px solid',
                                outlineOffset: '2px',
                            },
                        }}
                    >
                        {
                            isOnline ? (
                                <StyledBadge
                                    overlap="circular"
                                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                    variant="dot"
                                >
                                    <AvatarMaterial alt="Remy Sharp"
                                        sx={{ width: width, height: height }} src={avatarSrc} />
                                </StyledBadge>
                            ) : (
                                <>
                                    <AvatarMaterial sx={{ width: width, height: height }} alt="Upload new avatar"
                                        src={user ? userAvatarSrc : avatarSrc} />
                                </>
                            )
                        }
                        {
                            isEdit && (
                                <input
                                    type="file"
                                    accept=".jpg, .jpeg, .png"
                                    style={{
                                        border: 0,
                                        clip: 'rect(0 0 0 0)',
                                        height: '1px',
                                        margin: '-1px',
                                        overflow: 'hidden',
                                        padding: 0,
                                        position: 'absolute',
                                        whiteSpace: 'nowrap',
                                        width: '1px',
                                    }}
                                    id='upload-avatar-img-input'
                                    onChange={handleAvatarChange}
                                />
                            )
                        }
                    </ButtonBase>
                </Grid>
                {
                    isEdit && (
                        <Grid size={12}
                            marginTop={1} className={cn("content-bottom")}>
                            <Button className={cn('choose-img-btn')}
                                variant='outlined' color='inherit' sx={{ "marginBottom": "6px", "padding": "0" }}>
                                <label className={cn('label-btn')} htmlFor="upload-avatar-img-input">
                                    Chọn ảnh
                                </label>
                            </Button>
                            <div className={cn("note")}>
                                <p>Dụng lượng file tối đa 1 MB</p>
                                <p>Định dạng: .JPEG, .PNG</p>
                            </div>
                            {
                                error &&
                                <Alert severity="error">Ảnh sai định dạng hoặc vượt quá dung lượng</Alert>
                            }
                        </Grid>
                    )
                }
            </Grid>
        </>
    )
}