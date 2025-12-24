"use client";
import React, { useState } from "react";
import {
  Plus,
  Search,
  Filter,
  Calendar,
  Eye,
  Edit,
  Trash2,
  X,
  Save,
  Clock,
  FileText,
  Globe,
  AlertCircle,
} from "lucide-react";
import { useTranslations } from "next-intl";
import Button from "@/components/form-elements/Button";
import TextField from "@/components/form-elements/TextField";
import { Link } from "@/i18n/navigation";

export default function OrderManagement() {
  const [view, setView] = useState("list"); // 'list' or 'form'
  const [editingOrder, setEditingOrder] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const [orders, setOrders] = useState([
    {
      id: 1,
      title: "Website Redesign Project",
      description: "Complete redesign of corporate website with modern UI/UX",
      deadline: 1735689600000,
      deadline_type: "MONTH",
      status: "IN_PROGRESS",
      visibility: "PUBLIC",
      is_deleted: false,
      created_at: "2024-11-15",
    },
    {
      id: 2,
      title: "Mobile App Development",
      description: "iOS and Android mobile application for e-commerce platform",
      deadline: 1738368000000,
      deadline_type: "WEEK",
      status: "DRAFT",
      visibility: "PRIVATE",
      is_deleted: false,
      created_at: "2024-12-01",
    },
    {
      id: 3,
      title: "Brand Identity Design",
      description:
        "Logo, color scheme, and brand guidelines for startup company",
      deadline: 1733097600000,
      deadline_type: "DAY",
      status: "COMPLETED",
      visibility: "PUBLIC",
      is_deleted: false,
      created_at: "2024-10-20",
    },
  ]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    deadline: Date.now(),
    deadline_type: "MONTH",
    status: "DRAFT",
    visibility: "PUBLIC",
    is_deleted: false,
  });

  const statusOptions = ["DRAFT", "IN_PROGRESS", "COMPLETED", "CANCELLED"];
  const deadlineTypes = ["DAY", "WEEK", "MONTH", "YEAR"];
  const visibilityOptions = ["PUBLIC", "PRIVATE"];

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    if (editingOrder) {
      setOrders(
        orders.map((order) =>
          order.id === editingOrder.id
            ? {
                ...formData,
                id: editingOrder.id,
                created_at: editingOrder.created_at,
              }
            : order
        )
      );
    } else {
      const newOrder = {
        ...formData,
        id: orders.length + 1,
        created_at: new Date().toISOString().split("T")[0],
      };
      setOrders([...orders, newOrder]);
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
    setOrders(
      orders.map((order) =>
        order.id === id ? { ...order, is_deleted: true } : order
      )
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
      IN_PROGRESS: "bg-blue-100 text-blue-700",
      COMPLETED: "bg-green-100 text-green-700",
      CANCELLED: "bg-red-100 text-red-700",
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

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl  p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h1 className="text-2xl font-bold text-slate-800">{t("Orders")}</h1>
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
          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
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
          ) : (
            filteredOrders.map((order) => (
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
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen   ">
      <div className="max-w-6xl mx-auto">
        <OrderList />
      </div>
    </div>
  );
}
