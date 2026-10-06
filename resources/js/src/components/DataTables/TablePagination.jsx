import Select from '../vui/Select';
import { Button } from '@/components/ui/button';
import {ChevronLeft, ChevronRight} from "lucide-react";

function labelDisplayedRows({ from, to, count }) {
    return `${from}–${to} of ${count !== -1 ? count : `more than ${to}`}`;
}

export default function TablePagination({ rowsPerPageOptions = [10], rowsPerPage = 10, count = 0, page = 0, onPageChange, onRowsPerPageChange }) {

    const getLabelDisplayedRowsTo = () => {
        if (count === -1) {
            return (page + 1) * rowsPerPage;
        }
        return rowsPerPage === -1
            ? count
            : Math.min(count, (page + 1) * rowsPerPage);
    };

    return (<>
        <div className="flex justify-between gap-2 items-center">

            <div className='flex items-center gap-2'>
                <label className='hidden md:block'>Row Per Page</label>
                <select onChange={(e, newValue) => onRowsPerPageChange(e, newValue)} value={rowsPerPage} className={"h-10 appearance-none rounded-lg border bg-background px-4 pr-10 text-sm font-medium transition-colors hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring border-input"}>
                    {
                        rowsPerPageOptions.length > 0 &&
                        rowsPerPageOptions.map((perPage, index) => (
                            <option value={perPage} key={index}>{perPage}</option>
                        ))
                    }
                </select>
            </div>

            <div className='flex items-center gap-2'>
                <h1 className='mt-[2px]'>
                    {
                        labelDisplayedRows({
                            from: page * rowsPerPage + 1,
                            to: getLabelDisplayedRowsTo(),
                            count: count,
                        })
                    }
                </h1>

                <div className="flex justify-start gap-2">
                    <Button
                        size="sm"
                        color="neutral"
                        variant="outlined"
                        disabled={page === 0}
                        onClick={() => onPageChange(page - 1)}
                        sx={{ bgcolor: 'background.surface' }}
                    >
                        <ChevronLeft size={20} />
                    </Button>
                    <Button
                        size="sm"
                        color="neutral"
                        variant="outlined"
                        disabled={
                            count !== -1
                                ? page >= Math.ceil(count / rowsPerPage) - 1
                                : false
                        }
                        onClick={() => onPageChange(page + 1)}
                        sx={{ bgcolor: 'background.surface' }}
                    >
                        <ChevronRight size={20} />
                    </Button>
                </div>
            </div>
        </div>
    </>)

}