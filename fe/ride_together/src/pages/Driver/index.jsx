import style from "./Driver.module.css";
import classNames from "classnames/bind";
import * as React from 'react';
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
];

export default function Driver() {
    const [selectedCard, setSelectedCard] = React.useState(0);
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
                            setSelectedCard(index);
                            navigate(card.route);
                        }}
                        data-active={selectedCard === index ? '' : undefined}
                        sx={{
                            paddingY: 1.5,
                            '&[data-active]': {
                                backgroundColor: 'action.selected',
                                '&:hover': {
                                    backgroundColor: 'action.hover'
                                },
                            }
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
