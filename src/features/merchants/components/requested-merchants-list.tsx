"use client";

import {
  CheckCircle2,
  Eye,
  FileText,
  RefreshCw,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { Thumb } from "@/components/ui/thumb";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/cn";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { getMerchantImageUrl } from "../api";
import {
  deleteMerchantRequestThunk,
  fetchMerchantRequestsPage,
  setRequestsPage,
  setRequestsSearch,
  setRequestsStatus,
  updateMerchantRequestStatusThunk,
} from "../slice";
import type { IRequestedMerchant, MerchantRequestStatus, SellerType } from "../types";

const STATUS_TABS: Array<{ label: string; value: MerchantRequestStatus | "" }> = [
  { label: "Pending", value: "Pending" },
  { label: "Accepted", value: "Accepted" },
  { label: "Rejected", value: "Rejected" },
  { label: "All", value: "" },
];

const SELLER_BADGE_VARIANT: Record<SellerType, "default" | "success" | "warning"> = {
  B2C: "default",
  B2B: "warning",
  BOTH: "success",
};

function statusBadge(status: MerchantRequestStatus) {
  switch (status) {
    case "Accepted":
      return <Badge variant="success">Accepted</Badge>;
    case "Rejected":
      return <Badge variant="danger">Rejected</Badge>;
    default:
      return <Badge variant="warning">Pending</Badge>;
  }
}

export function RequestedMerchantsList() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const {
    requests,
    requestsPage: page,
    requestsLimit: limit,
    requestsTotal: total,
    requestsTotalPages: totalPages,
    requestsStatus: statusFilter,
    requestsSearch: search,
    requestsLoading: isLoading,
    requestsError: error,
  } = useAppSelector((s) => s.merchants);

  const debouncedSearch = useDebouncedValue(search, 300);
  const [selectedRequest, setSelectedRequest] = useState<IRequestedMerchant | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deletingRequest, setDeletingRequest] = useState(false);

  useEffect(() => {
    void dispatch(
      fetchMerchantRequestsPage({
        page,
        limit,
        search: debouncedSearch,
        status: statusFilter,
      })
    );
  }, [dispatch, page, limit, debouncedSearch, statusFilter]);

  const handleReject = async (item: IRequestedMerchant) => {
    setUpdatingStatus(true);
    try {
      await dispatch(
        updateMerchantRequestStatusThunk({ id: item._id, status: "Rejected" })
      ).unwrap();
      toast.success("Request marked as Rejected");
      setSelectedRequest(null);
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to reject request");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDeleteRequest = async (id: string) => {
    setDeletingRequest(true);
    try {
      await dispatch(deleteMerchantRequestThunk(id)).unwrap();
      toast.success("Merchant request deleted");
      setSelectedRequest(null);
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to delete request");
    } finally {
      setDeletingRequest(false);
    }
  };

  const handlePrefillAddMerchant = (item: IRequestedMerchant) => {
    sessionStorage.setItem(
      "prefill_merchant_request",
      JSON.stringify({ ...item, _pendingAcceptance: item.status === "Pending" })
    );
    router.push(`/add-merchant?requestId=${encodeURIComponent(item._id)}`);
  };

  const storeIdentity = (item: IRequestedMerchant) => (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={item.shop_name || "Store"} />
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <p className="truncate font-medium text-ink">{item.shop_name}</p>
          <Badge variant={SELLER_BADGE_VARIANT[item.seller_type] ?? "default"}>
            {item.seller_type}
          </Badge>
        </div>
        <p className="truncate text-xs text-muted">Owner: {item.shop_owner}</p>
      </div>
    </div>
  );

  const columns: Column<IRequestedMerchant>[] = [
    { header: "Shop & Owner", cell: storeIdentity, className: "whitespace-nowrap" },
    {
      header: "Contact",
      cell: (item) => (
        <div>
          <p className="font-medium text-ink">{item.contact_no}</p>
          <p className="text-xs text-muted">
            {item.email || item.alternative_contact_no || "No email"}
          </p>
        </div>
      ),
      className: "whitespace-nowrap",
    },
    {
      header: "Location",
      cell: (item) => {
        const region = [item.district, item.division].filter(Boolean).join(", ");
        return (
          <div>
            {region && <p className="text-ink">{region}</p>}
            <p className="max-w-xs truncate text-xs text-muted" title={item.shop_address}>
              {item.shop_address || "—"}
            </p>
          </div>
        );
      },
    },
    {
      header: "Ref",
      cell: (item) => <span className="text-xs text-muted">{item.ref_info || "—"}</span>,
      className: "whitespace-nowrap",
    },
    {
      header: "Status",
      cell: (item) => statusBadge(item.status),
      className: "whitespace-nowrap",
    },
    {
      header: "Actions",
      cell: (item) => (
        <div className="flex items-center justify-end gap-2">
          <Button
            size="sm"
            variant="secondary"
            title="View Details"
            onClick={() => setSelectedRequest(item)}
          >
            <Eye size={15} />
          </Button>

          {item.status === "Pending" && (
            <>
              <Button
                size="sm"
                variant="primary"
                disabled={updatingStatus}
                onClick={() => handlePrefillAddMerchant(item)}
              >
                <CheckCircle2 size={14} /> Accept
              </Button>
              <Button
                size="sm"
                variant="danger-soft"
                disabled={updatingStatus}
                onClick={() => void handleReject(item)}
              >
                <XCircle size={14} /> Reject
              </Button>
            </>
          )}

          {/* {item.status === "Accepted" && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => handlePrefillAddMerchant(item)}
            >
              Onboard
            </Button>
          )} */}
        </div>
      ),
      className: "whitespace-nowrap text-right",
    },
  ];

  return (
    <>
      <PageHeader
        title="Requested Merchants Info"
        description="Review incoming merchant applications, inspect submitted documents, and accept to pre-fill Add Merchant."
        action={
          <Button
            variant="secondary"
            onClick={() =>
              void dispatch(
                fetchMerchantRequestsPage({
                  page,
                  limit,
                  search: debouncedSearch,
                  status: statusFilter,
                })
              )
            }
            disabled={isLoading}
          >
            <RefreshCw size={16} className={cn(isLoading && "animate-spin")} /> Refresh
          </Button>
        }
      />

      {/* Filter Tabs & Search */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => (
            <Button
              key={tab.label}
              size="sm"
              variant={statusFilter === tab.value ? "primary" : "secondary"}
              onClick={() => dispatch(setRequestsStatus(tab.value))}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <Input
            type="search"
            aria-label="Search merchant requests"
            placeholder="Search shop, owner, phone…"
            value={search}
            onChange={(e) => dispatch(setRequestsSearch(e.target.value))}
            className="pl-9"
          />
        </div>
      </div>

      {/* Table / Loading */}
      {isLoading && requests.length === 0 ? (
        <div className="space-y-3 rounded-xl border border-line bg-surface p-6">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="h-12 animate-pulse rounded-lg bg-hover" />
          ))}
        </div>
      ) : error && requests.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface px-6 py-10 text-center">
          <p className="mb-3 text-sm text-red-600">{error}</p>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              void dispatch(
                fetchMerchantRequestsPage({
                  page,
                  limit,
                  search: debouncedSearch,
                  status: statusFilter,
                })
              )
            }
          >
            Try Again
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-surface">
          <DataTable
            rows={requests}
            columns={columns}
            rowKey={(item) => item._id}
            emptyMessage="No merchant requests found."
            renderCard={(item) => (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  {storeIdentity(item)}
                  {statusBadge(item.status)}
                </div>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  <dt className="text-muted">Phone</dt>
                  <dd className="text-ink">{item.contact_no}</dd>
                  <dt className="text-muted">Address</dt>
                  <dd className="text-ink">{item.shop_address}</dd>
                </dl>
                <div className="flex flex-wrap justify-end gap-2 pt-1">
                  <Button size="sm" variant="secondary" onClick={() => setSelectedRequest(item)}>
                    <Eye size={14} /> Details
                  </Button>
                  {item.status === "Pending" && (
                    <>
                      <Button
                        size="sm"
                        variant="primary"
                        disabled={updatingStatus}
                        onClick={() => handlePrefillAddMerchant(item)}
                      >
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="danger-soft"
                        disabled={updatingStatus}
                        onClick={() => void handleReject(item)}
                      >
                        Reject
                      </Button>
                    </>
                  )}
                  {item.status === "Accepted" && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handlePrefillAddMerchant(item)}
                    >
                      Onboard
                    </Button>
                  )}
                </div>
              </div>
            )}
          />
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            limit={limit}
            disabled={isLoading}
            onChange={(nextPage) => dispatch(setRequestsPage(nextPage))}
          />
        </div>
      )}

      {/* Detail Inspection Modal */}
      <Modal
        open={Boolean(selectedRequest)}
        onClose={() => setSelectedRequest(null)}
        size="lg"
        title={selectedRequest?.shop_name ?? "Request Details"}
        description={
          selectedRequest
            ? `Owner: ${selectedRequest.shop_owner} · ${selectedRequest.seller_type}`
            : undefined
        }
      >
        {selectedRequest && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted">Application Status</span>
              {statusBadge(selectedRequest.status)}
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-xl border border-line bg-canvas p-3.5 sm:grid-cols-2">
              <div>
                <span className="block text-xs text-muted">Owner Name</span>
                <span className="font-medium text-ink">{selectedRequest.shop_owner}</span>
              </div>
              <div>
                <span className="block text-xs text-muted">Seller Type</span>
                <span className="font-medium text-ink">{selectedRequest.seller_type}</span>
              </div>
              <div>
                <span className="block text-xs text-muted">Primary Contact</span>
                <span className="font-medium text-ink">{selectedRequest.contact_no}</span>
              </div>
              <div>
                <span className="block text-xs text-muted">Alternative Contact</span>
                <span className="font-medium text-ink">
                  {selectedRequest.alternative_contact_no || "—"}
                </span>
              </div>
              <div>
                <span className="block text-xs text-muted">Email</span>
                <span className="font-medium text-ink">{selectedRequest.email || "—"}</span>
              </div>
              <div>
                <span className="block text-xs text-muted">Refer Code</span>
                <span className="font-medium text-ink">{selectedRequest.ref_info || "—"}</span>
              </div>
              <div>
                <span className="block text-xs text-muted">NID Number</span>
                <span className="font-medium text-ink">{selectedRequest.national_id || "—"}</span>
              </div>
              <div>
                <span className="block text-xs text-muted">TIN Number</span>
                <span className="font-medium text-ink">{selectedRequest.tin_number || "—"}</span>
              </div>
              {/* <div className="sm:col-span-2">
                <span className="block text-xs text-muted">Address</span>
                <span className="font-medium text-ink">
                  {selectedRequest.shop_address}
                </span>
              </div> */}
              <div className="min-w-0 sm:col-span-2">
                <span className="block text-xs text-muted">Address</span>
                <p className="break-words font-medium text-ink [overflow-wrap:anywhere]">
                  {selectedRequest.shop_address}
                </p>
              </div>
            </div>

            {/* Banners & Documents */}
            {(selectedRequest.shop_banner_web ||
              selectedRequest.shop_banner_app ||
              (selectedRequest.shop_doc && selectedRequest.shop_doc.length > 0)) && (
              <div className="space-y-3">
                {(selectedRequest.shop_banner_web || selectedRequest.shop_banner_app) && (
                  <div className="grid grid-cols-2 gap-3">
                    {selectedRequest.shop_banner_web && (
                      <div>
                        <span className="mb-1 block text-xs text-muted">Web Banner</span>
                        <a
                          href={getMerchantImageUrl(selectedRequest.shop_banner_web) ?? "#"}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Thumb
                            src={getMerchantImageUrl(selectedRequest.shop_banner_web)}
                            name="Web Banner"
                            className="h-20 w-full rounded-lg border border-line object-cover"
                          />
                        </a>
                      </div>
                    )}
                    {selectedRequest.shop_banner_app && (
                      <div>
                        <span className="mb-1 block text-xs text-muted">App Banner</span>
                        <a
                          href={getMerchantImageUrl(selectedRequest.shop_banner_app) ?? "#"}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Thumb
                            src={getMerchantImageUrl(selectedRequest.shop_banner_app)}
                            name="App Banner"
                            className="h-20 w-full rounded-lg border border-line object-cover"
                          />
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {selectedRequest.shop_doc && selectedRequest.shop_doc.length > 0 && (
                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-muted">
                      Submitted Documents ({selectedRequest.shop_doc.length})
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {selectedRequest.shop_doc.map((docKey, idx) => {
                        const url = getMerchantImageUrl(docKey) ?? docKey;
                        return (
                          <a
                            key={idx}
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-ink transition-colors hover:bg-slate-50"
                          >
                            <FileText size={14} className="text-muted" />
                            Document {idx + 1}
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Modal Footer */}
            {selectedRequest.status !== "Accepted" && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                {/* <Button
                  size="sm"
                  variant="danger-soft"
                  disabled={deletingRequest}
                  onClick={() => void handleDeleteRequest(selectedRequest._id)}
                >
                  <Trash2 size={14} /> Delete
                </Button> */}

                {selectedRequest.status === "Pending" && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={updatingStatus}
                      onClick={() => void handleReject(selectedRequest)}
                    >
                      Reject
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => handlePrefillAddMerchant(selectedRequest)}
                    >
                      Accept &amp; Add Merchant
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}