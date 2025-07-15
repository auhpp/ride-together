import style from "./Driver.module.css";
import classNames from "classnames/bind";
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import CardActionArea from '@mui/material/CardActionArea';
import { useNavigate } from "react-router-dom";
import { Stack } from "@mui/material";
import DriveEtaIcon from '@mui/icons-material/DriveEta';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import { routes } from "../../config/routes";
import MinorCrashIcon from '@mui/icons-material/MinorCrash';
const cn = classNames.bind(style);

const cards = [
    {
        id: 1,
        icon: <DriveEtaIcon sx={{ fontSize: 32, color: "primary.main" }} />,
        title: 'Đăng chuyến',
        description: 'Tạo chuyến xe mới',
        route: routes.createRidePost
    },
    {
        id: 2,
        icon: <PeopleAltIcon sx={{ fontSize: 32, color: "primary.main" }} />,
        title: 'Tìm khách',
        description: 'Tìm hành khách đi chung',
        route: routes.searchRideRequest
    },
    {
        id: 3,
        icon: <MinorCrashIcon sx={{ fontSize: 32, color: "primary.main" }} />,
        title: 'Đăng ký tuyến',
        description: 'Đăng ký để nhận thông báo khi có khách tìm chuyến',
        route: routes.createRouteSubscription
    },
];

export default function Driver() {
    const navigate = useNavigate();

    return (
        <Box
            sx={{
                width: '100%',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                gap: 2,
                padding: 3,
            }}
        >
            {cards.map((card, index) => (
                <Card
                    key={card.id}
                    sx={{
                        borderRadius: 2,
                        boxShadow: 2,
                        transition: '0.2s',
                        '&:hover': {
                            boxShadow: 4,
                            transform: 'translateY(-3px)',
                        },
                    }}
                >
                    <CardActionArea
                        onClick={() => {
                            navigate(card.route);
                        }}
                        sx={{
                            paddingY: 1.5,
                            '&[data-active]': {
                                backgroundColor: 'action.selected',
                                '&:hover': {
                                    backgroundColor: 'action.hover'
                                },
                            }, height: "100%"
                        }}
                    >
                        <CardContent sx={{ paddingX: 2 }}>
                            <Stack spacing={1} alignItems="center">
                                {card.icon}
                                <Typography variant="subtitle1" fontWeight="bold" textAlign="center">
                                    {card.title}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" textAlign="center">
                                    {card.description}
                                </Typography>
                            </Stack>
                        </CardContent>
                    </CardActionArea>
                </Card>
            ))}
        </Box>
    );
}
