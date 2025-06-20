import style from "./Driver.module.css";
import classNames from "classnames/bind";
import * as React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import CardActionArea from '@mui/material/CardActionArea';
import AddBoxIcon from '@mui/icons-material/AddBox';
import { routes } from "../../config/routes";
import { useNavigate } from "react-router-dom";

const cn = classNames.bind(style);
const cards = [
    {
        id: 1,
        title: <AddBoxIcon />,
        description: 'Đăng chuyến',
        route: routes.createRidePost
    },
];

export default function Driver() {
    const [selectedCard, setSelectedCard] = React.useState(0);
    const navigate = useNavigate()
    return (
        <Box
            sx={{
                width: '100%',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(min(200px, 100%), 1fr))',
                gap: 2,
                padding: 3
            }}
        >
            {cards.map((card, index) => (
                <Card>
                    <CardActionArea
                        onClick={() => {
                            setSelectedCard(index)
                            navigate(card.route)
                        }}
                        data-active={selectedCard === index ? '' : undefined}
                        sx={{
                            height: '100%',
                            '&[data-active]': {
                                backgroundColor: 'action.selected',
                                '&:hover': {
                                    backgroundColor: 'action.selectedHover',
                                },
                            },
                        }}
                    >
                        <CardContent sx={{ height: '100%' }}>
                            <Typography variant="h5" component="div">
                                {card.title}
                            </Typography>
                            <Typography variant="body1" color="text.secondary">
                                {card.description}
                            </Typography>
                        </CardContent>
                    </CardActionArea>
                </Card>
            ))}
        </Box>
    );
}