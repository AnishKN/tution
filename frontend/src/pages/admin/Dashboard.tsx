import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
    
    return (
        <div className="min-h-screen bg-white p-6 space-y-4">
            <Link to={"/app/admin/tution-centers"}>
                <Button>Go to Tution Centers</Button>
            </Link>
        </div>
    );
}