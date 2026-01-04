"use client";
import React, { useState } from "react";
import {
  Plus,
  Search,
  Calendar,
  Edit,
  Trash2,
  Clock,
  FileText,
  RefreshCcw,
  Repeat2,
} from "lucide-react";
import { useTranslations } from "next-intl";
import Button from "@/components/form-elements/Button";
import TextField from "@/components/form-elements/TextField";
import { Link } from "@/i18n/navigation";
import useOrders from "@/hook/endpoints/orders/useOrders";
import useUpdateOrder from "@/hook/endpoints/orders/useUpdateOrder";
import ChangeOrderStatusModal from "./_components/ChangeOrderStatusModal";
import type { OrderStatus } from "@/services/orders";

export default function OrderManagement() {
  const [view, setView] = useState("list"); // 'list' or 'form'
  const [editingOrder, setEditingOrder] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusModalOrder, setStatusModalOrder] = useState<any>(null);

  const ordersQuery = useOrders();
  const updateOrder = useUpdateOrder();
  const orders = ordersQuery.data ?? [];

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    deadline: Date.now(),
    deadline_type: "MONTH",
    status: "DRAFT",
    visibility: "PUBLIC",
    is_deleted: false,
  });

  const deadlineTypes = ["DAY", "WEEK", "MONTH", "YEAR"];
  const visibilityOptions = ["PUBLIC", "PRIVATE"];

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    if (editingOrder) {
      updateOrder.mutate({
        id: editingOrder.id,
        patch: {
          ...formData,
          created_at: editingOrder.created_at,
        } as any,
      });
    } else {
      const newOrder = {
        ...formData,
        id: orders.length + 1,
        created_at: new Date().toISOString().split("T")[0],
      };
      // mock page: no create API; keep as no-op or extend mock later
    }
    resetForm();
    setView("list");
  };

  const handleEdit = (order) => {
    setEditingOrder(order);
    setFormData(order);
    setView("form");
  };

  const handleDelete = (id) => {
    updateOrder.mutate({ id, patch: { is_deleted: true } });
  };

  const handleOpenChangeStatus = (order: any) => {
    setStatusModalOrder(order);
    setStatusModalOpen(true);
  };

  const handleCloseChangeStatus = () => {
    setStatusModalOpen(false);
    setStatusModalOrder(null);
  };

  const handleSubmitChangeStatus = (nextStatus: OrderStatus) => {
    if (!statusModalOrder?.id) return;
    updateOrder.mutate(
      { id: statusModalOrder.id, patch: { status: nextStatus } },
      { onSuccess: () => handleCloseChangeStatus() }
    );
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      deadline: Date.now(),
      deadline_type: "MONTH",
      status: "DRAFT",
      visibility: "PUBLIC",
      is_deleted: false,
    });
    setEditingOrder(null);
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      DRAFT: "bg-slate-100 text-slate-700",
      POSTED: "bg-indigo-100 text-indigo-700",
      AGREED: "bg-violet-100 text-violet-700",
      IN_PROGRESS: "bg-blue-100 text-blue-700",
      FINISHED: "bg-green-100 text-green-700",
    };
    return colors[status] || colors.DRAFT;
  };

  const filteredOrders = orders
    .filter((order) => !order.is_deleted)
    .filter((order) => filterStatus === "all" || order.status === filterStatus)
    .filter(
      (order) =>
        order.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const OrderList = () => {
    const t = useTranslations();

    const OrdersSkeleton = () => {
      return (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-6 border border-slate-200 animate-pulse"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="h-6 w-2/5 rounded bg-slate-100" />
                  <div className="mt-3 h-4 w-full rounded bg-slate-100" />
                  <div className="mt-2 h-4 w-5/6 rounded bg-slate-100" />
                  <div className="mt-4 flex items-center gap-3">
                    <div className="h-6 w-20 rounded-full bg-slate-100" />
                    <div className="h-6 w-20 rounded-full bg-slate-100" />
                  </div>
                  <div className="mt-4 flex items-center gap-4">
                    <div className="h-4 w-40 rounded bg-slate-100" />
                    <div className="h-4 w-20 rounded bg-slate-100" />
                    <div className="h-4 w-28 rounded bg-slate-100" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-9 w-9 rounded-lg bg-slate-100" />
                  <div className="h-9 w-9 rounded-lg bg-slate-100" />
                  <div className="h-9 w-9 rounded-lg bg-slate-100" />
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    };

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl  p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h1 className="text-2xl font-bold text-slate-800">{t("Orders")}</h1>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => ordersQuery.refetch()}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                title="Refresh"
              >
                <RefreshCcw className="w-5 h-5 text-slate-600" />
              </button>
              <Link href="order/create">
                <Button
                  className="flex items-center gap-x-2"
                  onClick={() => setView("form")}
                  startIcon={<Plus className="w-4 h-4" />}
                >
                  {t("Create Order")}
                </Button>
              </Link>
            </div>
          </div>
          {ordersQuery.isLoading ? (
            <div className="mt-3 text-sm text-slate-500">Loading orders…</div>
          ) : null}
          {ordersQuery.isError ? (
            <div className="mt-3 text-sm text-red-600">
              {String((ordersQuery.error as any)?.message || "Failed to load")}
            </div>
          ) : null}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <TextField
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search orders..."
              />
            </div>
          </div>
        </div>

        {/* Orders List */}
        <div className="space-y-4">
          {ordersQuery.isLoading ? <OrdersSkeleton /> : null}
          {!ordersQuery.isLoading && filteredOrders.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
              <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-800 mb-2">
                {t("No orders found")}
              </h3>
              <p className="text-slate-600 mb-4">
                {t("Create your first order to get started")}
              </p>
              <Link href="order/create">
                <Button
                  className="flex items-center gap-x-2"
                  startIcon={<Plus className="w-4 h-4" />}
                >
                  {t("Create Order")}
                </Button>
              </Link>
            </div>
          ) : null}

          {!ordersQuery.isLoading && filteredOrders.length > 0
            ? filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl  p-6  border border-slate-200"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-slate-800">
                          {order.title}
                        </h3>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            order.visibility === "PUBLIC"
                              ? "bg-green-100 text-green-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {order.visibility}
                        </span>
                      </div>
                      <p className="text-slate-600 mb-3">{order.description}</p>
                      <div className="flex items-center gap-4 text-sm text-slate-500">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {t("Deadline")}: {formatDate(order.deadline)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{order.deadline_type}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span>
                            {t("Created")}: {order.created_at}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      <button
                        onClick={() => handleOpenChangeStatus(order)}
                        disabled={
                          updateOrder.isPending &&
                          updateOrder.variables?.id === order.id
                        }
                        className="p-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                        title="Change status"
                      >
                        <Repeat2
                          className={`w-5 h-5 ${
                            updateOrder.isPending &&
                            updateOrder.variables?.id === order.id
                              ? "animate-spin"
                              : ""
                          }`}
                        />
                        <span className="sr-only">Change status</span>
                      </button>
                      <button
                        onClick={() => handleEdit(order)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(order.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            : null}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen   ">
      <div className="max-w-6xl mx-auto">
        <OrderList />
      </div>

      <ChangeOrderStatusModal
        open={statusModalOpen}
        onClose={handleCloseChangeStatus}
        orderTitle={statusModalOrder?.title ?? null}
        currentStatus={statusModalOrder?.status ?? null}
        isPending={
          updateOrder.isPending &&
          updateOrder.variables?.id === statusModalOrder?.id
        }
        onSubmit={handleSubmitChangeStatus}
      />
    </div>
  );
}
