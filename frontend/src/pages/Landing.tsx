import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader>
          <CardTitle className="text-center text-2xl">
            Welcome
          </CardTitle>
          <p className="text-center text-sm text-muted-foreground">
            Choose your login type
          </p>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <Button
            className="w-full"
            onClick={() => navigate("/admin/login")}
          >
            Admin Login
          </Button>

          <Button
            variant="outline"
            className="w-full"
            onClick={() => navigate("/login")}
          >
            Tuition Center Login
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}