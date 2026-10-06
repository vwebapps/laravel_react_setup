import { useState } from "react";
import DocViewModal from "@/components/vui/Dialogs/DocViewModal";
import Badges from "./Badges";

export default function RenderCell({ row, data }) {

    const [openDocViewModal, setOpenDocViewModal] = useState(false);

    if(row.type == 'image'){
        if(data[row.column]){
            return(<>
                <div className="flex justify-center items-center">
                    <img
                        src={data[row.column]}
                        alt={data[row.column]}
                        className="size-10 rounded-full object-cover cursor-pointer"
                        onClick={() => setOpenDocViewModal(true)}
                    />
                </div>
                <DocViewModal 
                    open={openDocViewModal} 
                    onClose={() => setOpenDocViewModal(false)} 
                    docData={{type: 'image', url: data[row.column]}} 
                />
            </>) 
        }
        else{
            return (
                <div className="flex justify-center items-center">
                    <div className="size-10 rounded-full bg-muted" />
                </div>
            )
        }
    }
    if(row.badge){
        return <Badges type={row.badge} value={data[row.column]} />
    }
    return data[row.column]
}