import React, { useState, useEffect } from "react";
import axiosp from "@/services/axiosp";
import VSelect from "@/components/vui/VSelect";
import VInputGroup from '@/components/vui/VInputGroup';
import { DateRange } from "@/components/ui/DateRange";
import { Search, ChevronDown, ChevronUp, Filter, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import TableDataLoader from "@/components/vui/Loaders/TableDataLoader";
import TablePagination from "@/components/DataTables/TablePagination";
import TableActionButtons from "@/components/DataTables/TableActionButtons";
import MCard1 from "@/components/DataTables/components/MCard1";
import MCard2 from "@/components/DataTables/components/MCard2";
import TableView from "@/components/DataTables/components/TableView";
import {
    useAcademicStore,
    getCoursesByOrg,
    getTermsByCourse,
    getOrgsByUniversity,
} from "@/store/useAcademicStore";

export default function DataTable({ dataSet }) {

    const [isMobile, setIsMobile] = useState(false);
    const [showMobileFilters, setShowMobileFilters] = useState(false);

    const baseApi = dataSet.api;
    const exportEnabled = dataSet.export === true;
    const exportFileName = dataSet.exportFileName || "export";
    const loader = dataSet.loader ? dataSet.loader : false;
    const rows = dataSet.rows;
    const actionButtons = dataSet.actions ? dataSet.actions : '';
    const mobileViewCard = dataSet.mobileViewCard ? dataSet.mobileViewCard : 'card1';
    const globalFilter = dataSet.globalFilter==false ? false : true;
    const columnFilter = dataSet.columnFilter==false ? false : true;

    // Academic Store & Options
    const { organizations, universities, courses, fetchAcademicData } = useAcademicStore();
    const [orgsList, setOrgsList] = useState([]);
    const [coursesList, setCoursesList] = useState([]);
    const [termsList, setTermsList] = useState([]);

    const getFilterColName = (filter, column) => {
        const matchingRow = rows.find((r) => r.column === column);
        if (matchingRow && matchingRow.filter_column) {
            return matchingRow.filter_column;
        }
        if (filter === 'university') return 'university_id';
        if (filter === 'organization' || filter === 'org') return 'organization_id';
        if (filter === 'course') return 'course_id';
        if (filter === 'term') return 'course_term_id';
        return column;
    };

    let tempFilter = {};
    rows.forEach((row) => {
        const col = getFilterColName(row.filter, row.column);
        tempFilter[col] = '';
    });

    const [showLoader, setShowLoader] = useState(loader);
    const [tableData, setTableData] = useState([]);
    const [totalTableData, setTotalTableData] = useState(0);
    const [orderBy, setOrderBy] = useState('');
    const [order, setOrder] = useState("asc");
    const [filters, setFilters] = useState(tempFilter);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [exporting, setExporting] = useState(false);

    const hasAcademicFilter = rows.some((r) =>
        ['university', 'organization', 'org', 'course', 'term'].includes(r.filter)
    );

    useEffect(() => {
        if (hasAcademicFilter) {
            fetchAcademicData();
        }
    }, [hasAcademicFilter]);

    useEffect(() => {
        if (organizations.length > 0) {
            const uniId = filters.university_id || '';
            setOrgsList(getOrgsByUniversity(organizations, uniId));
        }
    }, [organizations, filters.university_id]);

    useEffect(() => {
        if (courses.length > 0) {
            const currentOrg = filters.organization_id || '';
            setCoursesList(getCoursesByOrg(courses, currentOrg));

            const currentCourse = filters.course_id || '';
            setTermsList(getTermsByCourse(courses, currentCourse));
        }
    }, [courses, filters.organization_id, filters.course_id]);

    const fetchData = async (params = {}) => {

        const query = new URLSearchParams({
            paginate: true,
            page: params.page ? params.page : 1,
            per_page: params.per_page ? params.per_page : rowsPerPage,
            order_by: params.orderBy ? params.orderBy : '',
            order: params.order ? params.order : '',
            ...filters,
        }).toString();

        const apiUrl = baseApi.includes('?') ? `${baseApi}&${query}` : `${baseApi}?${query}`;

        try {
            const res = await axiosp.get(apiUrl)
            if (res.data.status == 'success' && res.data.message != "Data not found") {
                setTableData(res.data.data.data);
                setTotalTableData(res.data.data.total)
            }
            if (res.data.message == "Data not found") {
                setTableData([]);
            }
        }
        catch (error) {
            console.error("Error fetching data: ", error);
        } finally {
            setShowLoader(false);
        }
    }

    useEffect(() => {
        fetchData();
    }, [filters, dataSet.refresh]);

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
        fetchData({ page: page, per_page: rowsPerPage, orderBy: property, order: order });
    };

    const handleChangeRowsPerPage = async (event, perPage) => {
        setRowsPerPage(perPage);
        setPage(0);
        fetchData({ page: 1, per_page: perPage });
    }

    const handleChangePage = async (newPage) => {
        setPage(newPage);
        fetchData({ page: newPage + 1, per_page: rowsPerPage });
    }

    const handleExport = async () => {
        setExporting(true);

        const query = new URLSearchParams({
            export: true,
            order_by: orderBy || "",
            order: order || "",
            ...filters,
        }).toString();

        const apiUrl = baseApi.includes("?") ? `${baseApi}&${query}` : `${baseApi}?${query}`;

        try {
            const res = await axiosp.get(apiUrl, { responseType: "blob" });
            const blob = new Blob([res.data], { type: "text/csv;charset=utf-8;" });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `${exportFileName}.csv`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Export failed:", error);
            toast.error("Export failed", {
                description: "Could not download the CSV file. Please try again.",
            });
        } finally {
            setExporting(false);
        }
    };

    const exportButton = exportEnabled ? (
        <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={exporting || showLoader}
            className="h-8 gap-1.5 text-xs"
        >
            {exporting ? (
                <Loader2 className="size-3.5 animate-spin" />
            ) : (
                <Download className="size-3.5" />
            )}
            Export
        </Button>
    ) : null;

    const filterInputHandler = (type, value, column) => { 
        switch (type) {
            case "search":
                setFilters({ ...filters, [column]: value });
                break;
            case "select":
                setFilters({ ...filters, [column]: value });
                break;
            case "date_range":
                setFilters({ ...filters, [column]: value });
                break;
            case "university": {
                const filteredOrgs = getOrgsByUniversity(organizations, value);
                setOrgsList(filteredOrgs);
                setCoursesList([]);
                setTermsList([]);
                setFilters({
                    ...filters,
                    university_id: value,
                    organization_id: '',
                    course_id: '',
                    course_term_id: '',
                });
                break;
            }
            case "organization":
            case "org": {
                const filteredCourses = getCoursesByOrg(courses, value);
                setCoursesList(filteredCourses);
                setTermsList([]);
                setFilters({
                    ...filters,
                    [column]: value,
                    course_id: '',
                    course_term_id: '',
                });
                break;
            }
            case "course": {
                const filteredTerms = getTermsByCourse(courses, value);
                setTermsList(filteredTerms);
                setFilters({
                    ...filters,
                    [column]: value,
                    course_term_id: '',
                });
                break;
            }
            case "term": {
                setFilters({ ...filters, [column]: value });
                break;
            }
        }
    }

    const filterTemplate = (filter, filter_options = {}, column) => {
        const colKey = getFilterColName(filter, column);

        switch (filter) {
            case "search":
                return (
                    <VInputGroup
                        sx={{ width: "150px" }}
                        type="text"
                        value={filters[colKey]}
                        icon={<Search className="h-4 w-4 text-muted-foreground" />}
                        className="pl-8"
                        onChange={(e) => filterInputHandler('search', e.target.value, colKey)}
                    />
                );
            case "select":
                return (
                    <VSelect
                        id={Math.random().toString(36).substr(2, 9)}
                        name={Math.random().toString(36).substr(2, 9)}
                        value={filters[colKey]}
                        onChange={(e) => filterInputHandler('select', e.target.value, colKey)}
                        options={{ data: filter_options.data, label: filter_options.label, value: filter_options.value }}
                        isAllOption={true}
                    />
                );
            case "date_range":
                return (
                    <DateRange
                        id={Math.random().toString(36).substr(2, 9)}
                        name={Math.random().toString(36).substr(2, 9)}
                        value={filters[colKey]}
                        onChange={(value) => filterInputHandler('date_range', value, colKey)}
                    />
                );
            case "university":
                return (
                    <VSelect
                        value={filters[colKey]}
                        onChange={(e) => filterInputHandler('university', e.target.value, colKey)}
                        options={{ data: universities, label: 'name', value: 'id' }}
                        isAllOption={true}
                    />
                );
            case "organization":
            case "org":
                return (
                    <VSelect
                        value={filters[colKey]}
                        onChange={(e) => filterInputHandler('organization', e.target.value, colKey)}
                        options={{ data: orgsList, label: 'name', value: 'id' }}
                        isAllOption={true}
                    />
                );
            case "course":
                return (
                    <VSelect
                        value={filters[colKey]}
                        onChange={(e) => filterInputHandler('course', e.target.value, colKey)}
                        options={{ data: coursesList, label: 'name', value: 'id' }}
                        isAllOption={true}
                    />
                );
            case "term":
                return (
                    <VSelect
                        value={filters[colKey]}
                        onChange={(e) => filterInputHandler('term', e.target.value, colKey)}
                        options={{ data: termsList, label: 'label', value: 'id' }}
                        isAllOption={true}
                    />
                );
            default:
                return <></>
        }
    }

    // Mobile Card View
    const renderMobileView = () => (
        <div className="space-y-3">
            {
                mobileViewCard == 'card1' &&
                <MCard1
                    showLoader={showLoader}
                    tableData={tableData}
                    rows={rows}
                    actionButtons={actionButtons}
                /> 
            }

            {
                mobileViewCard == 'card2' &&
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

    if(isMobile){
        actionButtons.type = 'dropdown';
    }

    return (<>

        {(exportEnabled || isMobile || globalFilter) && (
            <div className="mb-3 flex items-center justify-between rounded-lg border border-border bg-card p-3">
                <span className="text-xs text-muted-foreground">
                    {totalTableData} record{totalTableData === 1 ? "" : "s"}
                </span>
                <div className="flex items-center gap-2">
                    {exportButton}
                    {(isMobile || globalFilter) && (
                        <button
                            type="button"
                            onClick={() => setShowMobileFilters(!showMobileFilters)}
                            className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                        >
                            <Filter className="h-4 w-4" />
                            Filters
                            {showMobileFilters ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </button>
                    )}
                </div>
            </div>
        )}

        {(isMobile || globalFilter) && showMobileFilters && (
            <div className="mb-3 rounded-lg border border-border bg-card p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                    {rows.filter(row => row.filter).map((row, index) => (
                        <div key={index}>
                            <label className="mb-1 block text-xs font-medium text-muted-foreground">{row.title}</label>
                            {filterTemplate(row.filter, row.filter_options, row.column)}
                        </div>
                    ))}
                </div>
            </div>
        )}
        
        {isMobile ? renderMobileView() : renderDesktopView()}
        
        <div className="mt-3">
            <TablePagination
                rowsPerPageOptions={[10, 20, 30]}
                count={totalTableData}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={(event) => handleChangeRowsPerPage(event, event.target.value)}
            />
        </div>
    </>)
}