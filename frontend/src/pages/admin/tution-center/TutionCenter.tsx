import {
    approveTutionCenter,
    deleteTutionCenter,
    editTutionCenter,
    getTutionCenter,
    rejectTutionCenter,
    generateTutionCenterUserId,
    generateTutionCenterPassword,
} from "@/service/api";
import type {
    ApproveTutionCenter,
    ApproveTutionCenterResponse,
    EditTutionCenter,
    EditTutionCenterResponse,
    GetTuitionCenterResponse,
    RejectTutionCenter,
    RejectTutionCenterResponse,
    DeleteTutionCenterResponse,
    GenerateUserIdResponse,
    GeneratePasswordResponse,
} from "@/types/admin.types";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, ArrowLeft, CheckCircle, XCircle, Edit, Trash2, RefreshCw, EyeOff, Eye } from "lucide-react";
import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import { Link, useNavigate, useParams } from "react-router-dom";

// Validation Schemas
const approvalValidationSchema = Yup.object({
    user_id: Yup.string().required("User ID is required"),
    password: Yup.string().required("Password is required"),
});

const editValidationSchema = Yup.object({
    center_name: Yup.string().required("Center name is required"),
    email: Yup.string().email("Invalid email").required("Email is required"),
    phone: Yup.string().required("Phone is required"),
    contact_person: Yup.string().required("Contact person is required"),
    address: Yup.string().required("Address is required"),
    description: Yup.string(),
});

const rejectValidationSchema = Yup.object({
    rejection_reason: Yup.string().required("Rejection reason is required"),
});

export default function TutionCenter() {
    const params = useParams();
    const navigate = useNavigate();
    const id = params.id as string;
    const queryClient = useQueryClient();

    // Modal states
    const [approvalModalOpen, setApprovalModalOpen] = useState(false);
    const [rejectModalOpen, setRejectModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [showPassword, setShowPassword] = useState(false);


    const { data, isLoading, isError, error } = useQuery<GetTuitionCenterResponse>({
        queryKey: ["tution-center", id],
        queryFn: () => getTutionCenter(id),
        enabled: !!id,
    });

    const center = data?.data;

    // Mutations for generating credentials
    const generateUserIdMutation = useMutation<GenerateUserIdResponse, Error, string>({
        mutationFn: (centerName: string) => generateTutionCenterUserId(centerName),
        onSuccess: (data) => {
            approvalForm.setFieldValue("user_id", data.data.user_id);
        },
        onError: () => {
            toast.error("Failed to generate user ID");
        },
    });

    const generatePasswordMutation = useMutation<GeneratePasswordResponse, Error>({
        mutationFn: () => generateTutionCenterPassword(),
        onSuccess: (data) => {
            approvalForm.setFieldValue("password", data.data.password);
        },
        onError: () => {
            toast.error("Failed to generate password");
        },
    });

    // Mutations for CRUD operations
    const approveMutation = useMutation<ApproveTutionCenterResponse, Error, ApproveTutionCenter>({
        mutationFn: (data) => approveTutionCenter(id, data),
        onSuccess: (response) => {
            toast.success(response.message || "Center approved successfully!");
            queryClient.invalidateQueries({ queryKey: ["tution-center", id] });
            setApprovalModalOpen(false);
            approvalForm.resetForm();
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || "Failed to approve center");
        },
    });

    const rejectMutation = useMutation<RejectTutionCenterResponse, Error, RejectTutionCenter>({
        mutationFn: (data) => rejectTutionCenter(id, data),
        onSuccess: (response) => {
            toast.success(response.message || "Center rejected successfully!");
            queryClient.invalidateQueries({ queryKey: ["tution-center", id] });
            setRejectModalOpen(false);
            rejectForm.resetForm();
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || "Failed to reject center");
        },
    });

    const updateMutation = useMutation<EditTutionCenterResponse, Error, EditTutionCenter>({
        mutationFn: (data) => editTutionCenter(id, data),
        onSuccess: (response) => {
            toast.success(response.message || "Center updated successfully!");
            queryClient.invalidateQueries({ queryKey: ["tution-center", id] });
            setEditModalOpen(false);
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || "Failed to update center");
        },
    });

    const deleteMutation = useMutation<DeleteTutionCenterResponse, Error>({
        mutationFn: () => deleteTutionCenter(id),
        onSuccess: (response) => {
            toast.success(response.message || "Center deleted successfully!");
            navigate("/admin/tuition-centers");
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || "Failed to delete center");
        },
    });

    // Formik for Approval
    const approvalForm = useFormik({
        initialValues: {
            user_id: "",
            password: "",
        },
        validationSchema: approvalValidationSchema,
        onSubmit: async (values) => {
            approveMutation.mutate(values);
        },
    });

    // Formik for Edit
    const editForm = useFormik({
        initialValues: {
            center_name: "",
            email: "",
            phone: "",
            contact_person: "",
            address: "",
            description: "",
        },
        validationSchema: editValidationSchema,
        onSubmit: async (values) => {
            const editPayload: EditTutionCenter = {
                center_name: values.center_name,
                phone: values.phone,
                address: values.address,
                contact_person: values.contact_person,
                description: values.description,
            };
            updateMutation.mutate(editPayload);
        },
    });

    // Formik for Reject
    const rejectForm = useFormik({
        initialValues: {
            rejection_reason: "",
        },
        validationSchema: rejectValidationSchema,
        onSubmit: async (values) => {
            rejectMutation.mutate(values);
        },
    });

    // Handlers
    const handleGenerateCredentials = async () => {
        if (!center?.center_name) {
            toast.error("Center name is required to generate credentials");
            return;
        }

        try {
            // Generate both in parallel
            await Promise.all([
                generateUserIdMutation.mutateAsync(center.center_name),
                generatePasswordMutation.mutateAsync(),
            ]);
            toast.success("Credentials generated successfully!");
        } catch (error) {
            // Error handling is done in individual mutations
        }
    };

    const handleOpenEditModal = () => {
        if (center) {
            editForm.setValues({
                center_name: center.center_name,
                email: center.email,
                phone: center.phone,
                contact_person: center.contact_person || "",
                address: center.address,
                description: center.description || "",
            });
            setEditModalOpen(true);
        }
    };

    const handleDelete = () => {
        deleteMutation.mutate();
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "approved":
                return "bg-green-100 text-green-800";
            case "pending":
                return "bg-yellow-100 text-yellow-800";
            case "rejected":
                return "bg-red-100 text-red-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex justify-center items-center bg-background">
                <Loader2 className="animate-spin w-8 h-8 text-primary" />
            </div>
        );
    }

    if (isError) {
        return (
            <div className="min-h-screen flex justify-center items-center bg-background">
                <div className="text-center space-y-4">
                    <p className="text-destructive font-semibold">Something went wrong</p>
                    <p className="text-muted-foreground">{(error as any)?.message}</p>
                    <Link to="/app/admin/tuition-centers">
                        <Button variant="outline">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Centers
                        </Button>
                    </Link>
                </div>
            </div>
        );
    }

    if (!center) {
        return (
            <div className="min-h-screen flex justify-center items-center bg-background">
                <div className="text-center space-y-4">
                    <p className="text-muted-foreground">Center not found</p>
                    <Link to="/app/admin/tuition-centers">
                        <Button variant="outline">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Centers
                        </Button>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="space-y-6">
                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2 justify-between">
                    <h1 className="text-2xl font-bold">Manage Tuition Center</h1>
                    <div className="flex flex-wrap gap-2 justify-end">
                        {center.registration_status === "pending" && (
                            <>
                                <Button
                                    onClick={() => setApprovalModalOpen(true)}
                                    className="bg-green-600 hover:bg-green-700"
                                >
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Approve
                                </Button>
                                <Button
                                    variant="destructive"
                                    onClick={() => setRejectModalOpen(true)}
                                >
                                    <XCircle className="w-4 h-4 mr-2" />
                                    Reject
                                </Button>
                            </>
                        )}

                        <Button variant="outline" onClick={handleOpenEditModal}>
                            <Edit className="w-4 h-4 mr-2" />
                            Edit
                        </Button>

                        <Button variant="destructive" onClick={() => setDeleteModalOpen(true)}>
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                        </Button>
                    </div>
                </div>

                {/* Main Card */}
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-start gap-4">
                            <div className="flex-1">
                                <CardTitle className="text-2xl">{center.center_name}</CardTitle>
                                <CardDescription className="mt-2">{center.description}</CardDescription>
                            </div>
                            <Badge className={cn("font-semibold", getStatusColor(center.registration_status))}>
                                {center.registration_status}
                            </Badge>
                        </div>
                    </CardHeader>

                    <CardContent className="space-y-6">
                        <Separator />

                        {/* Contact Information */}
                        <div>
                            <h3 className="font-semibold text-lg mb-4">Contact Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <Label className="text-muted-foreground text-sm">Email</Label>
                                    <p className="text-base mt-1">{center.email}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground text-sm">Phone</Label>
                                    <p className="text-base mt-1">{center.phone}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground text-sm">Contact Person</Label>
                                    <p className="text-base mt-1">{center.contact_person}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground text-sm">Address</Label>
                                    <p className="text-base mt-1">{center.address}</p>
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* Additional Information */}
                        <div>
                            <h3 className="font-semibold text-lg mb-4">Additional Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <Label className="text-muted-foreground text-sm">Total Students</Label>
                                    <p className="text-base mt-1">{center.student_count}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground text-sm">User ID</Label>
                                    <p className="text-base font-mono mt-1">
                                        {center.user_id ? center.user_id : <span className="text-muted-foreground italic">Not generated</span>}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Approval Modal */}
            <Dialog open={approvalModalOpen} onOpenChange={setApprovalModalOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Approve Tuition Center</DialogTitle>
                        <DialogDescription>
                            Generate or enter admin credentials to approve <span className="font-semibold">{center?.center_name}</span>
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={approvalForm.handleSubmit}>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="user_id">User ID</Label>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleGenerateCredentials}
                                        disabled={generateUserIdMutation.isPending || generatePasswordMutation.isPending}
                                    >
                                        {(generateUserIdMutation.isPending || generatePasswordMutation.isPending) ? (
                                            <>
                                                <Loader2 className="w-3 h-3 mr-2 animate-spin" />
                                                Generating...
                                            </>
                                        ) : (
                                            <>
                                                <RefreshCw className="w-3 h-3 mr-2" />
                                                Auto Generate
                                            </>
                                        )}
                                    </Button>
                                </div>
                                <Input
                                    id="user_id"
                                    name="user_id"
                                    placeholder="Enter or generate user ID"
                                    value={approvalForm.values.user_id}
                                    onChange={approvalForm.handleChange}
                                    onBlur={approvalForm.handleBlur}
                                    className={cn(
                                        approvalForm.touched.user_id && approvalForm.errors.user_id && "border-red-500"
                                    )}
                                />
                                {approvalForm.touched.user_id && approvalForm.errors.user_id && (
                                    <p className="text-sm text-red-500">{approvalForm.errors.user_id}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>

                                <div className="relative">
                                    <Input
                                        id="password"
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter or generate password"
                                        value={approvalForm.values.password}
                                        onChange={approvalForm.handleChange}
                                        onBlur={approvalForm.handleBlur}
                                        className={cn(
                                            "pr-10",
                                            approvalForm.touched.password &&
                                            approvalForm.errors.password &&
                                            "border-red-500"
                                        )}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>

                                {approvalForm.touched.password && approvalForm.errors.password && (
                                    <p className="text-sm text-red-500">
                                        {approvalForm.errors.password}
                                    </p>
                                )}
                            </div>
                        </div>

                        <DialogFooter className="mt-6">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setApprovalModalOpen(false);
                                    approvalForm.resetForm();
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={approveMutation.isPending}
                                className="bg-green-600 hover:bg-green-700"
                            >
                                {approveMutation.isPending ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Approving...
                                    </>
                                ) : (
                                    "Approve"
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Reject Modal */}
            <Dialog open={rejectModalOpen} onOpenChange={setRejectModalOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Reject Center</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to reject this center? Please provide a reason.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={rejectForm.handleSubmit}>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="rejection_reason">Rejection Reason</Label>
                                <Textarea
                                    id="rejection_reason"
                                    name="rejection_reason"
                                    placeholder="Enter rejection reason..."
                                    value={rejectForm.values.rejection_reason}
                                    onChange={rejectForm.handleChange}
                                    onBlur={rejectForm.handleBlur}
                                    className={cn(
                                        "min-h-24",
                                        rejectForm.touched.rejection_reason && rejectForm.errors.rejection_reason && "border-red-500"
                                    )}
                                />
                                {rejectForm.touched.rejection_reason && rejectForm.errors.rejection_reason && (
                                    <p className="text-sm text-red-500">{rejectForm.errors.rejection_reason}</p>
                                )}
                            </div>
                        </div>

                        <DialogFooter className="mt-6">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setRejectModalOpen(false);
                                    rejectForm.resetForm();
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={rejectMutation.isPending}
                            >
                                {rejectMutation.isPending ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Rejecting...
                                    </>
                                ) : (
                                    "Reject"
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Modal */}
            <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Center</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete <span className="font-semibold">{center?.center_name}</span>? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeleteModalOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={deleteMutation.isPending}
                        >
                            {deleteMutation.isPending ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Deleting...
                                </>
                            ) : (
                                "Delete"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Modal */}
            <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Edit Center</DialogTitle>
                        <DialogDescription>
                            Update the tuition center information
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={editForm.handleSubmit}>
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="center_name">
                                        Center Name <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="center_name"
                                        name="center_name"
                                        value={editForm.values.center_name}
                                        onChange={editForm.handleChange}
                                        onBlur={editForm.handleBlur}
                                        className={cn(
                                            editForm.touched.center_name && editForm.errors.center_name && "border-red-500"
                                        )}
                                    />
                                    {editForm.touched.center_name && editForm.errors.center_name && (
                                        <p className="text-sm text-red-500">{editForm.errors.center_name}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="email">
                                        Email <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="email"
                                        name="email"
                                        type="email"
                                        value={editForm.values.email}
                                        onChange={editForm.handleChange}
                                        onBlur={editForm.handleBlur}
                                        className={cn(
                                            editForm.touched.email && editForm.errors.email && "border-red-500"
                                        )}
                                    />
                                    {editForm.touched.email && editForm.errors.email && (
                                        <p className="text-sm text-red-500">{editForm.errors.email}</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="phone">
                                        Phone <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="phone"
                                        name="phone"
                                        value={editForm.values.phone}
                                        onChange={editForm.handleChange}
                                        onBlur={editForm.handleBlur}
                                        className={cn(
                                            editForm.touched.phone && editForm.errors.phone && "border-red-500"
                                        )}
                                    />
                                    {editForm.touched.phone && editForm.errors.phone && (
                                        <p className="text-sm text-red-500">{editForm.errors.phone}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="contact_person">
                                        Contact Person <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="contact_person"
                                        name="contact_person"
                                        value={editForm.values.contact_person}
                                        onChange={editForm.handleChange}
                                        onBlur={editForm.handleBlur}
                                        className={cn(
                                            editForm.touched.contact_person && editForm.errors.contact_person && "border-red-500"
                                        )}
                                    />
                                    {editForm.touched.contact_person && editForm.errors.contact_person && (
                                        <p className="text-sm text-red-500">{editForm.errors.contact_person}</p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="address">
                                    Address <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="address"
                                    name="address"
                                    value={editForm.values.address}
                                    onChange={editForm.handleChange}
                                    onBlur={editForm.handleBlur}
                                    className={cn(
                                        "min-h-20",
                                        editForm.touched.address && editForm.errors.address && "border-red-500"
                                    )}
                                />
                                {editForm.touched.address && editForm.errors.address && (
                                    <p className="text-sm text-red-500">{editForm.errors.address}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    name="description"
                                    value={editForm.values.description}
                                    onChange={editForm.handleChange}
                                    onBlur={editForm.handleBlur}
                                    className="min-h-24"
                                />
                            </div>
                        </div>

                        <DialogFooter className="mt-6">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setEditModalOpen(false);
                                    editForm.resetForm();
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={updateMutation.isPending}
                            >
                                {updateMutation.isPending ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    "Save Changes"
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}