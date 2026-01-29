import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import type { ApiErrorResponse, CreateCenterPayload, CreateTuitionCenterResponse } from "@/types/admin.types";
import { createTutionCenter } from "@/service/api";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

const validationSchema = Yup.object({
    center_name: Yup.string().required("Center name is required"),
    email: Yup.string().email("Invalid email").required("Email is required"),
    phone: Yup.string()
        .matches(/^[0-9]{10}$/, "Phone must be 10 digits")
        .required("Phone is required"),
    address: Yup.string().required("Address is required"),
    contact_person: Yup.string().required("Contact person is required"),
    description: Yup.string().required("Description is required"),
    user_id: Yup.string().required("User ID is required"),
    password: Yup.string()
        .min(6, "Password must be at least 6 characters")
        .required("Password is required"),
});

export default function AddTuitionCenterFAB() {
    const [open, setOpen] = useState(false);
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (payload: CreateCenterPayload) =>
            createTutionCenter(payload),

        onSuccess: (response: CreateTuitionCenterResponse) => {
            queryClient.invalidateQueries({ queryKey: ["tuition-centers"] });
            setOpen(false);
            formik.resetForm();
            toast.success(response.message);
        },

        onError: (err: ApiErrorResponse | any) => {
            console.log("API Error:", err);
            if (err?.errors && Array.isArray(err.errors)) {
                err.errors.forEach((e: { message: string }) => {
                    toast.error(e.message);
                });
                return;
            }
            if (err?.message) {
                toast.error(err.message);
                return;
            }
            toast.error("Could not create tuition center");
        },
    });


    const formik = useFormik<CreateCenterPayload>({
        initialValues: {
            center_name: "",
            email: "",
            phone: "",
            address: "",
            contact_person: "",
            description: "",
            user_id: "",
            password: "",
        },
        validationSchema,
        onSubmit: (values) => {
            mutation.mutate(values);
        },
    });

    const fieldError = (name: keyof CreateCenterPayload) =>
        formik.touched[name] && formik.errors[name];

    return (
        <>
            {/* Floating Button */}
            <Button
                onClick={() => setOpen(true)}
                className="fixed bottom-6 right-6 rounded-full h-14 w-14 p-0 shadow-lg"
            >
                <Plus className="h-6 w-6" />
            </Button>

            {/* Modal */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-auto">
                    <DialogHeader>
                        <DialogTitle>Add Tuition Center</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={formik.handleSubmit} className="space-y-4">
                        {/* Center Name */}
                        <div className="flex flex-col gap-1">
                            <Label htmlFor="center_name">Center Name</Label>
                            <Input
                                id="center_name"
                                name="center_name"
                                value={formik.values.center_name}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                className={cn(fieldError("center_name") && "border-red-500")}
                            />
                            {fieldError("center_name") && (
                                <p className="text-sm text-red-500 mt-1">
                                    {formik.errors.center_name}
                                </p>
                            )}
                        </div>

                        {/* Email */}
                        <div className="flex flex-col gap-1">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                name="email"
                                value={formik.values.email}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                className={cn(fieldError("email") && "border-red-500")}
                            />
                            {fieldError("email") && (
                                <p className="text-sm text-red-500 mt-1">
                                    {formik.errors.email}
                                </p>
                            )}
                        </div>

                        {/* Phone */}
                        <div className="flex flex-col gap-1">
                            <Label htmlFor="phone">Phone</Label>
                            <Input
                                id="phone"
                                name="phone"
                                value={formik.values.phone}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                className={cn(fieldError("phone") && "border-red-500")}
                            />
                            {fieldError("phone") && (
                                <p className="text-sm text-red-500 mt-1">
                                    {formik.errors.phone}
                                </p>
                            )}
                        </div>

                        {/* Address */}
                        <div className="flex flex-col gap-1">
                            <Label htmlFor="address">Address</Label>
                            <Textarea
                                id="address"
                                name="address"
                                value={formik.values.address}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                className={cn(fieldError("address") && "border-red-500")}
                            />
                            {fieldError("address") && (
                                <p className="text-sm text-red-500 mt-1">
                                    {formik.errors.address}
                                </p>
                            )}
                        </div>

                        {/* Contact Person */}
                        <div className="flex flex-col gap-1">
                            <Label htmlFor="contact_person">Contact Person</Label>
                            <Input
                                id="contact_person"
                                name="contact_person"
                                value={formik.values.contact_person}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                className={cn(fieldError("contact_person") && "border-red-500")}
                            />
                            {fieldError("contact_person") && (
                                <p className="text-sm text-red-500 mt-1">
                                    {formik.errors.contact_person}
                                </p>
                            )}
                        </div>

                        {/* Description */}
                        <div className="flex flex-col gap-1">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                name="description"
                                value={formik.values.description}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                className={cn(fieldError("description") && "border-red-500")}
                            />
                            {fieldError("description") && (
                                <p className="text-sm text-red-500 mt-1">
                                    {formik.errors.description}
                                </p>
                            )}
                        </div>

                        {/* User ID */}
                        <div className="flex flex-col gap-1">
                            <Label htmlFor="user_id">User ID</Label>
                            <Input
                                id="user_id"
                                name="user_id"
                                value={formik.values.user_id}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                className={cn(fieldError("user_id") && "border-red-500")}
                            />
                            {fieldError("user_id") && (
                                <p className="text-sm text-red-500 mt-1">
                                    {formik.errors.user_id}
                                </p>
                            )}
                        </div>

                        {/* Password */}
                        <div className="flex flex-col gap-1">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                name="password"
                                value={formik.values.password}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                className={cn(fieldError("password") && "border-red-500")}
                            />
                            {fieldError("password") && (
                                <p className="text-sm text-red-500 mt-1">
                                    {formik.errors.password}
                                </p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={mutation.isPending}
                        >
                            {mutation.isPending ? "Creating..." : "Create Center"}
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}