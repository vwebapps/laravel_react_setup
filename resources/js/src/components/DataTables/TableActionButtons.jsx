import { useNavigate } from "react-router";
import VTooltip from "../vui/VTooltip";
import {Eye, SquarePen, Trash, HandHeartIcon, EllipsisVertical} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const iconBtns={
    'View':<Eye size='20'/>,
    'Edit':<SquarePen size='20'/>,
    'Edit Donor':<SquarePen size='20'/>,
    'Edit Donation':<SquarePen size='20'/>,
    'Delete':<Trash size='20'/>,
    'Donate':<HandHeartIcon size='20'/>
};

export default function TableActionButtons ({tactions,tdata}) {

    const navigate = useNavigate();
    let action_type=tactions?(tactions.type?tactions.type:'horizontal'):'';
    let actions=tactions?tactions.actions:[];

    const stop = (e) => {
        e.stopPropagation()
    }

    return (<>
        {
            action_type=='horizontal' && actions.length > 0 && 
            actions.map((action,aindex)=>{
                let rule=action?.rules?.(tdata);
                switch(action.type){
                    case "emit":
                        return(
                            rule &&
                            (
                                action.iconBtn
                                ?
                                    <VTooltip key={aindex} title={action.title}>
                                        <button onClick={(e)=>{e.stopPropagation();action.emit(tdata)}} className="cursor-pointer">
                                            {action.icon?action.icon:iconBtns[action.title]}
                                        </button>
                                    </VTooltip>
                                :
                                <button key={aindex} onClick={(e)=>{e.stopPropagation();action.emit(tdata)}}
                                    className={`whitespace-nowrap rounded cursor-pointer ml-2 px-3 text-xs py-1 ${action.className?action.className:'bg-zinc-200 text-gray-600'}`}
                                >
                                    {action.title}
                                </button>
                            )
                        )
                        break;
                    case "link":
                            return(
                                rule &&
                                (
                                    action.iconBtn
                                    ?
                                    <VTooltip key={aindex} title={action.title}>
                                        <a target="_blank" href={tdata[action.navigateValue]}>    
                                            {action.icon?action.icon:iconBtns[action.title]}    
                                        </a>
                                    </VTooltip>
                                    :
                                    <a target="_blank" href={tdata[action.navigateValue]} key={aindex} 
                                        className={`whitespace-nowrap rounded cursor-pointer ml-2 px-3 text-xs py-1 ${action.className?action.className:'bg-zinc-200 text-gray-600'}`}
                                    >
                                        {action.title}
                                    </a>
                                )
                            )
                            break;
                    default:
                            return(
                                rule && 
                                (
                                    action.iconBtn
                                    ?
                                    <VTooltip key={aindex} title={action.title}>
                                        <button onClick={(e) =>{navigate(action.navigateUrl+'/'+tdata[action.navigateValue])}} className="cursor-pointer">
                                            {action.icon?action.icon:iconBtns[action.title]}
                                        </button>
                                    </VTooltip>
                                    :
                                    <button key={aindex} onClick={(e) =>{navigate(action.navigateUrl+'/'+tdata[action.navigateValue])}}
                                        className={`whitespace-nowrap rounded cursor-pointer ml-2 px-3 text-xs py-1 ${action.className?action.className:'bg-zinc-200 text-gray-600'}`}
                                    >
                                        {action.title}
                                    </button>
                                )
                            )
                            break;
                }
            })
        }
        {
            action_type=='dropdown' && actions.length > 0 && 
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 px-2">
                        <EllipsisVertical />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuGroup>
                        {
                            actions.map((action,aindex)=>{
                                let rule=action?.rules?.(tdata);
                                switch(action.type){
                                    case "emit":
                                        return(
                                            rule && (
                                                <DropdownMenuItem key={aindex} onClick={(e)=>{e.stopPropagation();action.emit(tdata)}} className="cursor-pointer">
                                                    {action.title}
                                                </DropdownMenuItem>
                                            )
                                        )
                                    case "link":
                                        return(
                                            rule && (
                                                <DropdownMenuItem key={aindex} href={tdata[action.navigateValue]} className="cursor-pointer">
                                                    {action.title}
                                                </DropdownMenuItem>
                                            )
                                        )
                                    default:
                                        return(
                                            rule && (
                                                <DropdownMenuItem key={aindex} onClick={(e) =>{navigate(action.navigateUrl+'/'+tdata[action.navigateValue])}} className="cursor-pointer">
                                                    {action.title}
                                                </DropdownMenuItem>
                                            )
                                        )
                                }
                            })
                        }
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        }
    </>)

}