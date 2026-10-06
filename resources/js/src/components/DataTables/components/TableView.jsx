
import Badges from "./Badges";
import RenderCell from "./RenderCell";

export default function TableView({ 
    showLoader, 
    tableData, 
    rows, 
    actionButtons, 
    orderBy, 
    order, 
    handleSort, 
    filterTemplate,
    TableActionButtons,
    TableDataLoader,
    columnFilter
}) {

    const displayRows = rows.filter((row) => !row.filterOnly);

    return(<>
        <div className="overflow-x-auto shadow-lg border border-gray-300 sm:rounded-lg">
            <table className="w-full text-sm">
                <thead className="bg-muted/50 border-b">
                    <tr>

                        {
                            actionButtons.align == 'left' &&
                            <th className="px-4 py-3 text-left font-medium"></th>
                        }

                        {
                            displayRows.map((row, rindex) => {
                                const active = orderBy === row.column;
                                return (
                                    <th key={rindex} className="px-4 py-3 text-left font-medium whitespace-nowrap">
                                        <a href="#" onClick={() => handleSort(row.column)} className={`flex justify-center items-center gap-1 ${active ? 'text-blue-500' : ''}`} style={row.style?.('')}>
                                            <span>{row.title}</span>
                                            <svg fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className={`size-4 transition duration-200 transform ${active ? 'opacity-100' : 'opacity-0'} ${active && order === 'desc' ? 'rotate-180' : ''}`}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18" />
                                            </svg>
                                        </a>
                                    </th>
                                )
                            })
                        }

                        {
                            actionButtons.align == '' || actionButtons.align == 'right' &&
                            <th className="px-4 py-3 text-left font-medium"></th>
                        }
                    </tr>
                </thead>
                <tbody className="divide-y">

                    {/* Table Filters */}
                    {columnFilter &&
                        <tr>
                            {
                                actionButtons.align == 'left' &&
                                <td></td>
                            }

                            {
                                rows.map((row, rindex) => (
                                    <td className="p-2 " key={rindex}>
                                        {
                                            filterTemplate(row.filter, row.filter_options, row.column)
                                        }
                                    </td>
                                ))
                            }

                            {
                                actionButtons.align == '' || actionButtons.align == 'right' &&
                                <td></td>
                            }
                        </tr>
                    }

                    {showLoader && <TableDataLoader colSpan={displayRows.length + 1} message="Fetching data..." />}

                    {/* Table Rows */}
                    {
                        !showLoader && tableData?.length > 0 &&
                        tableData?.map((tdata, tdindex) => {
                            return (
                                <tr key={tdindex} className="hover:bg-muted/50 transition-colors">

                                    {/* Table Actions */}
                                    {
                                        actionButtons.align == 'left' &&
                                        <td className="align-middle px-4 py-3">
                                            <div className="flex items-center justify-start gap-2">
                                                <TableActionButtons tactions={actionButtons} tdata={tdata} />
                                            </div>
                                        </td>
                                    }

                                    {/* Table Data */}
                                    {
                                        displayRows.map((row, rindex) => (
                                            <td key={rindex} className={`align-middle whitespace-nowrap px-4 py-3 text-center max-w-[200px] truncate ${row.className?.(tdata)}`} style={row.style?.(tdata)}>
                                                <RenderCell row={row} data={tdata} />
                                            </td>
                                        ))
                                    }

                                    {/* Table Actions */}
                                    {
                                        actionButtons.align == '' || actionButtons.align == 'right' &&
                                        <td className="align-middle px-4 py-3">
                                            <div className="flex items-center justify-end gap-2">
                                                <TableActionButtons tactions={actionButtons} tdata={tdata} />
                                            </div>
                                        </td>
                                    }
                                </tr>
                            )
                        })
                    }

                    {/* No data found */}
                    {
                        tableData?.length == 0 &&
                        <tr>
                            <td colSpan={displayRows.length + 1} className="text-center">No data found</td>
                        </tr>
                    }

                </tbody>
            </table>
        </div>
    </>)
}
    