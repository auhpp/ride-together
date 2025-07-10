import { Box, Drawer, CssBaseline, AppBar, Toolbar, Container } from '@mui/material';
import Sidebar from '../components/admin/Sidebar';
import Header from '../components/admin/Header';

const drawerWidth = 240;

export default function DefaultAdminLayout({ children }) {
    return (
        <Box sx={{ display: 'flex' }}>
            <CssBaseline />

            <AppBar
                color="default"
                position="fixed"
                sx={{
                    backgroundColor: "white",
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    ml: { sm: `${drawerWidth}px` },
                    boxShadow: "rgba(0, 0, 0, 0.05) 0px 6px 24px 0px, rgba(0, 0, 0, 0.08) 0px 0px 0px 1px",
                }}
            >
                <Toolbar>
                    <Header />
                </Toolbar>
            </AppBar>

            <Drawer
                variant="permanent"
                sx={{
                    width: drawerWidth,
                    flexShrink: 0,
                    [`& .MuiDrawer-paper`]: {
                        width: drawerWidth,
                        boxSizing: 'border-box',
                        borderRight: '1px solid #ddd'
                    },
                }}
            >
                <Toolbar />
                <Box sx={{ overflow: 'auto' }}>
                    <Sidebar />
                </Box>
            </Drawer>

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                }}
            >
                <Toolbar />
                <Container maxWidth="xl">
                    {children}
                </Container>
            </Box>
        </Box>
    );
}
