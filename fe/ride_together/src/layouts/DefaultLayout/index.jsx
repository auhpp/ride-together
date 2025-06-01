import { Box } from "@mui/material";
import style from "./DefaultLayout.module.css";
import classNames from "classnames/bind";
import SideBar from "../components/SideBar";
const cn = classNames.bind(style);

const drawerWidth = 240;

export default function DefaultLayout({ children }) {
    return (
        <>
            <Box sx={{ display: 'flex' }}>
                {/* SIDE BAR */}
                <SideBar />
                {/* CONTENT */}
                <Box
                    className={cn("main")}
                    component="main"

                    sx={{ flexGrow: 1, p: 3, width: { sm: `calc(100% - ${drawerWidth}px)` } }}
                >
                    {children}
                </Box>
            </Box>
        </>
    );
}