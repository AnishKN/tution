import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    Field,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import * as Yup from "yup"
import { useFormik } from "formik"
import { useMutation } from "@tanstack/react-query"
import { adminLogin } from "@/service/api"
import type { AdminLoginData, AdminLoginResponse, User } from "@/types/auth.types"
import { useAuthStore } from "@/store/auth.store"
import toast from 'react-hot-toast';

export function AdminLogin({
    className,
    ...props
}: React.ComponentProps<"div">) {
    const authStore = useAuthStore();
    const loginMutation = useMutation({
        mutationFn: (data: AdminLoginData) => adminLogin(data),
        onSuccess: (response: AdminLoginResponse) => {
            console.log("Login success:", response)
            const user: User = {
                userId: response.data.admin.admin_id,
                role: "ADMIN",
                email: response.data.admin.email,
                name: response.data.admin.full_name
            }
            authStore.setAuth(response.data.token, user);
        },
        onError: (error: any) => {
            console.error("Login failed:", error.response?.data || error.message)
            toast.error(error.response?.data || error.message);
        },
    })

    const formik = useFormik({
        initialValues: {
            username: "",
            password: "",
        },

        validationSchema: Yup.object({
            username: Yup.string()
                .required("Username is required")
                .min(3, "Username must be at least 3 characters"),

            password: Yup.string()
                .required("Password is required")
                .min(6, "Password must be at least 6 characters"),
        }),

        onSubmit: (values) => {
            loginMutation.mutate(values)
        },
    })


    return (
        <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
            <div className="w-full max-w-sm">
                <div className={cn("flex flex-col gap-6", className)} {...props}>
                    <Card>
                        <CardHeader className="text-center">
                            <CardTitle>Admin Login</CardTitle>
                            <CardDescription>
                                Enter your username and password to login to your account
                            </CardDescription>
                        </CardHeader>

                        <CardContent>
                            <form onSubmit={formik.handleSubmit}>
                                <FieldGroup>
                                    <Field>
                                        <FieldLabel htmlFor="username">User name</FieldLabel>
                                        <Input
                                            id="username"
                                            name="username"
                                            type="text"
                                            placeholder="admin"
                                            value={formik.values.username}
                                            onChange={formik.handleChange}
                                        />
                                        {formik.touched.username && formik.errors.username && (
                                            <p className="text-sm text-red-500">{formik.errors.username}</p>
                                        )}

                                    </Field>

                                    <Field>
                                        <FieldLabel htmlFor="password">Password</FieldLabel>
                                        <Input
                                            id="password"
                                            name="password"
                                            type="password"
                                            value={formik.values.password}
                                            onChange={formik.handleChange}
                                        />
                                        {formik.touched.password && formik.errors.password && (
                                            <p className="text-sm text-red-500">{formik.errors.password}</p>
                                        )}

                                    </Field>

                                    <Field>
                                        <Button
                                            type="submit"
                                            disabled={loginMutation.isPending}
                                            className="w-full"
                                        >
                                            {loginMutation.isPending ? "Logging in..." : "Login"}
                                        </Button>
                                    </Field>
                                </FieldGroup>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
