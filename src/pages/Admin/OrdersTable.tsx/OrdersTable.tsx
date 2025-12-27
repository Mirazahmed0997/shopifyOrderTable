import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router";
import { Eye, ChevronLeft, ChevronRight, ArrowUpDown, Search } from "lucide-react";

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalOrders: number;
  hasNext: boolean;
  hasPrev: boolean;
}

const OrdersTable = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    totalPages: 1,
    totalOrders: 0,
    hasNext: false,
    hasPrev: false,
  });
  const [loading, setLoading] = useState(true);

  // Filters & sorting
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("createdAt"); // MongoDB uses createdAt
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const limit = 10;

  const fetchOrders = async () => {
    setLoading(true);

    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      search: search.trim(),
      sortBy,
      sortOrder,
    });

    try {
      const res = await fetch(`http://localhost:3000/apps/cod-order?${params}`);
      const data = await res.json();

      if (data.success) {
        setOrders(data.orders);
        setPagination(data.pagination);
      } else {
        console.error("Failed to fetch orders:", data.message);
        setOrders([]);
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
      setOrders([]);
    }

    setLoading(false);
  };

  console.log(orders)

  // Fetch on any change
  useEffect(() => {
    fetchOrders();
  }, [page, search, sortBy, sortOrder]);

  const [searchInput, setSearchInput] = useState("");
  const handleSearch = () => {
    setSearch(searchInput);
    setPage(1);
  };


  // Toggle sort direction
  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search & Stats */}
      <div className="p-3 bg-background border rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

          <Input
            placeholder="Search by name, phone, or product..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="pl-9 pr-24"
          />
          <Button
            size="sm"
            className="absolute right-1 top-1/2 -translate-y-1/2"
            onClick={handleSearch}
          >
            Search
          </Button>
        </div>

        <div className="text-sm text-muted-foreground">
          Showing {orders.length} of {pagination.totalOrders} orders
        </div>
      </div>


      {/* Table */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">#</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Variants</TableHead>
              <TableHead>Extras</TableHead>
              <TableHead
                className="cursor-pointer select-none"
                onClick={() => handleSort("pricing.total")}
              >
                <div className="flex items-center gap-1">
                  Total
                  <ArrowUpDown className="w-4 h-4" />
                  {sortBy === "pricing.total" && (sortOrder === "asc" ? "↑" : "↓")}
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer select-none"
                onClick={() => handleSort("createdAt")}
              >
                <div className="flex items-center gap-1">
                  Date
                  <ArrowUpDown className="w-4 h-4" />
                  {sortBy === "createdAt" && (sortOrder === "asc" ? "↑" : "↓")}
                </div>
              </TableHead>
              <TableHead className="text-center">View</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                  No orders found matching your criteria.
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order: any, index: number) => (
                <TableRow key={order._id}>
                  {/* Serial number based on current page */}
                  <TableCell>{(page - 1) * limit + index + 1}</TableCell>

                  <TableCell>
                    <div className="font-medium">{order.customer?.name || "N/A"}</div>
                    <div className="text-xs text-muted-foreground">
                      {order.customer?.address || "No address"}
                    </div>
                  </TableCell>

                  <TableCell>{order.customer?.phone || "N/A"}</TableCell>

                  <TableCell>
                    <div className="font-semibold">{order.main_product?.title || "N/A"}</div>
                    <Badge variant="secondary">
                      Qty: {order.main_product?.quantity || 0}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="sm" variant="outline">
                          View Variants ({order.main_product?.options?.length || 0})
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        {order.main_product?.options?.length > 0 ? (
                          order.main_product.options.map((opt: string, i: number) => (
                            <DropdownMenuItem key={i}>{opt}</DropdownMenuItem>
                          ))
                        ) : (
                          <DropdownMenuItem>No variants</DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>

                  <TableCell>
                    {order.additional_products?.length > 0 ? (
                      order.additional_products.map((p: any, i: number) => (
                        <div key={i} className="text-sm">
                          {p.title} × {p.quantity}
                        </div>
                      ))
                    ) : (
                      <span className="text-muted-foreground">None</span>
                    )}
                  </TableCell>

                  <TableCell>
                    <div className="font-bold">৳{order.pricing?.total || 0}</div>
                    <div className="text-xs text-muted-foreground">
                      Delivery: ৳{order.pricing?.delivery || 0}
                    </div>
                  </TableCell>

                  <TableCell>
                    {order.createdAt || order.created_at
                      ? new Date(order.createdAt || order.created_at).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                      : "N/A"}
                  </TableCell>

                  <TableCell className="text-center">
                    <Link to={`/admin/orders/${order._id}`}>
                      <Button size="icon" variant="ghost">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-6 py-4">
          <Button
            variant="outline"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={!pagination.hasPrev}
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>

          <span className="text-sm font-medium">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>

          <Button
            variant="outline"
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            disabled={!pagination.hasNext}
          >
            Next
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default OrdersTable;

function debounce(arg0: (searchValue: string) => void, arg1: number): any {
  throw new Error("Function not implemented.");
}
