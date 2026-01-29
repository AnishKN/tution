import { DataTable } from "@/components/Datatable";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getTutioCenters } from "@/service/api";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type {
    TuitionCentersResponse,
    TuitionCenter,
    TutionCenterFilters,
} from "@/types/admin.types";
import type { ColumnDef, PaginationState } from "@tanstack/react-table";
import AddTuitionCenterFAB from "@/components/admin/AddTuitionCenterFAB";
import { Link } from "react-router-dom";

export default function TutionCenters() {
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });

    const [filters, setFilters] = useState<TutionCenterFilters>({
        status: "",
    });

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    // ✅ Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
            setPagination((prev) => ({ ...prev, pageIndex: 0 }));
        }, 500);

        return () => clearTimeout(timer);
    }, [search]);

    const { data, isLoading, isError, error } = useQuery<TuitionCentersResponse>({
        queryKey: [
            "tuition-centers",
            pagination.pageIndex,
            pagination.pageSize,
            filters.status,
            debouncedSearch,
        ],
        queryFn: () =>
            getTutioCenters({
                page: pagination.pageIndex + 1,
                limit: pagination.pageSize,
                status: filters.status || undefined,
                search: debouncedSearch || undefined,
            }),
        placeholderData: keepPreviousData,
        staleTime: 60 * 5,
    });

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-muted">
                <Loader2 className="animate-spin" />
            </div>
        );
    }

    if (isError) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-muted">
                <p>Something went wrong! - {error.message}</p>
            </div>
        );
    }

    const centers: TuitionCenter[] = data?.data.centers ?? [];
    const totalRecords = data?.data.pagination.total_records ?? 0;

    const columns: ColumnDef<TuitionCenter>[] = [
        { accessorKey: "center_id", header: "ID" },
        {
            accessorKey: "center_name", header: "Center Name",
            cell: ({ row }) => {
                const { center_id, center_name } = row.original;
                return (
                    <Link
                        className="text-blue-900"
                        to={`/app/admin/tution-centers/${center_id}`}
                    >
                        {center_name}
                    </Link>
                );
            },
        },
        { accessorKey: "email", header: "Email" },
        { accessorKey: "phone", header: "Phone" },
        { accessorKey: "registration_status", header: "Status" },
        { accessorKey: "student_count", header: "Students" },
    ];

    return (
        <div className="min-h-screen bg-white p-6 space-y-4">

            {/* 🔍 FILTER SECTION */}
            <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-md border relative">

                {/* Search */}
                <input
                    type="text"
                    placeholder="Search tuition center..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border px-3 py-2 rounded-md w-64 text-sm"
                />

                {/* Status Filter */}
                <select
                    value={filters.status}
                    onChange={(e) => {
                        setFilters({ status: e.target.value });
                        setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                    }}
                    className="border px-3 py-2 rounded-md text-sm"
                >
                    <option value="">All Status</option>
                    <option value="approved">Approved</option>
                    <option value="pending">Pending</option>
                    <option value="rejected">Rejected</option>
                </select>
            </div>

            {/* 📊 TABLE */}
            <DataTable
                columns={columns}
                data={centers}
                pageCount={totalRecords}
                pagination={pagination}
                setPagination={setPagination}
            />
            <AddTuitionCenterFAB />
        </div>
    );
}