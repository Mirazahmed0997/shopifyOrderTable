import { ReactNode } from "react";


const CommonLayout = ({children}:{children: ReactNode}) => {
    return (
        <div className="min-h-screen flex flex-col">
            <div className="flex-1">{children}</div>
        </div>
    );
};

export default CommonLayout;