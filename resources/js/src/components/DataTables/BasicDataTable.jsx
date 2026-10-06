import React, { useState, useEffect } from "react";
import Select from "@/components/vui/select";
import VInput from '@/components/vui/Vinput';
import { Search, ChevronDown, ChevronUp, Filter } from "lucide-react";
import TableDataLoader from "@/components/vui/Loaders/TableDataLoader";
import TablePagination from "@/components/DataTables/TablePagination";
import TableActionButtons from "@/components/DataTables/TableActionButtons";
import MCard1 from "@/components/DataTables/components/MCard1";
import MCard2 from "@/components/DataTables/components/MCard2";
import TableView from "@/components/DataTables/components/TableView";

export default function BasicDataTable({ dataSet }) {

    const [isMobile, setIsMobile] = useState(false);
    const [showMobileFilters, setShowMobileFilters] = useState(false);

    const data = dataSet.data || [];
    const loader = dataSet.loader ? dataSet.loader : false;
    const rows = dataSet.rows;
    const actionButtons = dataSet.actions ? dataSet.actions : '';
    const mobileViewCard = dataSet.mobileViewCard ? dataSet.mobileViewCard : 'card1';
    const globalFilter = dataSet.globalFilter == false ? false : true;
    const columnFilter = dataSet.columnFilter == false ? false : true;

    let tempFilter = {};
    rows.map((row) => {
        tempFilter[row.column] = '';
    });

    const [showLoader, setShowLoader] = useState(loader);
    const [tableData, setTableData] = useState([]);
    const [totalTableData, setTotalTableData] = useState(0);
    const [orderBy, setOrderBy] = useState('');
    const [order, setOrder] = useState("asc");
    const [filters, setFilters] = useState(tempFilter);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Filter, sort and paginate data locally
    useEffect(() => {
        let filtered = [...data];

        // Apply filters - each row must match ALL active filters
        filtered = filtered.filter(item =>
            rows.every(row => {
                const col = row.column;
                const filterValue = filters[col];
                if (!filterValue) return true;
                const cellValue = item[col];
                if (cellValue === null || cellValue === undefined) return false;
                return String(cellValue).toLowerCase().includes(String(filterValue).toLowerCase());
            })
        );

        // Apply sorting
        if (orderBy) {
            filtered.sort((a, b) => {
                const aVal = a[orderBy]?.toString().toLowerCase() ?? '';
                const bVal = b[orderBy]?.toString().toLowerCase() ?? '';
                if (order === 'asc') {
                    return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
                } else {
                    return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
                }
            });
        }

        setTotalTableData(filtered.length);

        // Apply pagination
        const start = page * rowsPerPage;
        const end = start + rowsPerPage;
        setTableData(filtered.slice(start, end));
        setShowLoader(false);
    }, [data, filters, orderBy, order, page, rowsPerPage]);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const handleSort = (property) => {
        const isAsc = orderBy === property && order === 'asc';
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(property);
    };

    const handleChangeRowsPerPage = (event, perPage) => {
        setRowsPerPage(perPage);
        setPage(0);
    };

    const handleChangePage = (newPage) => {
        setPage(newPage);
    };

    const filterInputHandler = (type, value, column) => {
        const updatedFilters = { ...filters, [column]: value };
        setFilters(updatedFilters);
        setPage(0);
    };

    const filterTemplate = (filter, filter_options = {}, column) => {
        switch (filter) {
            case "search":
                return (
                    <VInput
                        sx={{ width: "150px" }}
                        type="text"
                        value={filters[column]}
                        leftIcon={<Search className="h-4 w-4 text-muted-foreground" />}
                        className="pl-8"
                        onChange={(e) => filterInputHandler('search', e.target.value, column)}
                    />
                );
            case "select":
                return (
                    <Select
                        id={Math.random().toString(36).substr(2, 9)}
                        name={Math.random().toString(36).substr(2, 9)}
                        value={filters[column]}
                        onChange={(e) => filterInputHandler('select', e.target.value, column)}
                        options={{ data: filter_options.data, label: filter_options.label, value: filter_options.value }}
                        isAllOption={true}
                    />
                );
            default:
                return <></>;
        }
    };

    // Mobile Card View
    const renderMobileView = () => (
        <div className="space-y-3">
            {mobileViewCard == 'card1' &&
                <MCard1
                    showLoader={showLoader}
                    tableData={tableData}
                    rows={rows}
                    actionButtons={actionButtons}
                />
            }
            {mobileViewCard == 'card2' &&
                <MCard2
                    showLoader={showLoader}
                    tableData={tableData}
                    rows={rows}
                    actionButtons={actionButtons}
                />
            }
        </div>
    );

    // Desktop Table View
    const renderDesktopView = () => (
        <TableView
            showLoader={showLoader}
            tableData={tableData}
            rows={rows}
            actionButtons={actionButtons}
            orderBy={orderBy}
            order={order}
            handleSort={handleSort}
            filterTemplate={filterTemplate}
            TableActionButtons={TableActionButtons}
            TableDataLoader={TableDataLoader}
            columnFilter={columnFilter}
        />
    );

    if (isMobile) {
        actionButtons.type = 'dropdown';
    }

    return (<>
        {(isMobile || globalFilter) &&
            <div className="space-y-3">
                {/* Mobile Filters Toggle */}
                <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 p-3">
                    <button onClick={() => setShowMobileFilters(!showMobileFilters)} className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900">
                        <Filter className="h-4 w-4" />
                        Filters
                        {showMobileFilters ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                    <span className="text-xs text-gray-500">{totalTableData} records</span>
                </div>

                {/* Mobile Filters Panel */}
                {showMobileFilters && (
                    <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
                        {rows.filter(row => row.filter).map((row, index) => (
                            <div key={index}>
                                <label className="text-xs font-medium text-gray-600 mb-1 block">{row.title}</label>
                                {filterTemplate(row.filter, row.filter_options, row.column)}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        }

        {isMobile ? renderMobileView() : renderDesktopView()}

        <div className="mt-3">
            <TablePagination
                rowsPerPageOptions={[10, 20, 30]}
                count={totalTableData}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
            />
        </div>
    </>);
}
