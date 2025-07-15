import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { Grid } from '@mui/material';
import DoubleArrowIcon from '@mui/icons-material/DoubleArrow';
import { useNavigate } from 'react-router-dom';
import DeleteIcon from '@mui/icons-material/Delete';
import BorderColorIcon from '@mui/icons-material/BorderColor';
import { routes } from '../../config/routes';
import { deleteRouteSubscription } from '../../services/routeSubscriptionService';

export default function RouteSubscriptionItem({
    routeSubscription, isUpdate, setIsUpdate
}) {
    const navigate = useNavigate();

    const handleDeleteRouteSubscription = async () => {
        const data = await deleteRouteSubscription({ id: routeSubscription.id })
        if (data.code == 200) {
            setIsUpdate(!isUpdate)
        }
    }
    return (
        <>
            <Card
                sx={{ minWidth: 275 }}>
                <CardContent>
                    <Grid container>
                        <Grid size={4}>
                            <Typography fontWeight={"bold"}>{routeSubscription?.startLocation}</Typography>
                        </Grid>
                        <Grid size={3} justifyContent={"center"} textAlign={"center"}>
                            <DoubleArrowIcon />
                        </Grid>
                        <Grid size={4}>
                            <Typography fontWeight={"bold"}>{routeSubscription?.endLocation}</Typography>
                        </Grid>
                        <Grid size={1} container spacing={2} alignItems={"center"}>
                            <DeleteIcon className='pointer' onClick={() => handleDeleteRouteSubscription()} />
                            <BorderColorIcon
                                className='pointer'
                                onClick={() => navigate(routes.createRouteSubscription, { state: { routeSubscription: routeSubscription } })} />
                        </Grid>
                    </Grid>

                </CardContent>
            </Card>
        </>
    )
}