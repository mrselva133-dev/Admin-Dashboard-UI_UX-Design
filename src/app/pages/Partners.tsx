import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { toast } from "sonner";

export function Partners() {
  const [partners, setPartners] = useState<any[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newPartner, setNewPartner] = useState({ name: "", phone: "", email: "" });

  useEffect(() => {
    fetchPartners();
  }, []);

  const fetchPartners = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/partners`);
      const data = await res.json();
      setPartners(data);
    } catch (error) {
      console.error("Failed to fetch partners:", error);
    }
  };

  const handleAddPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/partners`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPartner),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Partner added successfully");
        setIsAddOpen(false);
        setNewPartner({ name: "", phone: "", email: "" });
        fetchPartners();
      } else {
        toast.error(data.message || "Failed to add partner");
      }
    } catch (error) {
      toast.error("Failed to add partner");
    }
  };

  const handleToggleStatus = async (partner: any) => {
    const newStatus = partner.status === "Active" ? "Inactive" : "Active";
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/partners/${partner._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...partner, status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Partner ${newStatus.toLowerCase()}`);
        fetchPartners();
      }
    } catch (error) {
      toast.error("Failed to update partner");
    }
  };

  const handleDeletePartner = async (partnerId: string) => {
    if (!confirm("Are you sure you want to delete this partner?")) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/partners/${partnerId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Partner deleted");
        fetchPartners();
      }
    } catch (error) {
      toast.error("Failed to delete partner");
    }
  };

  const activePartners = partners.filter((p) => p.status === "Active").length;
  const inactivePartners = partners.filter((p) => p.status === "Inactive").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-1">Partners</h1>
        <p className="text-gray-600">Manage delivery partners</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Partners
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-semibold text-2xl">{partners.length}</div>
            <p className="text-xs text-gray-500 mt-1">All partners</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Active Partners
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-semibold text-2xl text-green-600">{activePartners}</div>
            <p className="text-xs text-gray-500 mt-1">Available for delivery</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Inactive Partners
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-semibold text-2xl text-red-600">{inactivePartners}</div>
            <p className="text-xs text-gray-500 mt-1">Not available</p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Partners ({partners.length})</CardTitle>
          <Button onClick={() => setIsAddOpen(true)}>+ Add Partner</Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {partners.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                      No partners found
                    </TableCell>
                  </TableRow>
                ) : (
                  partners.map((partner) => (
                    <TableRow key={partner._id}>
                      <TableCell className="font-medium">{partner.name}</TableCell>
                      <TableCell>{partner.phone}</TableCell>
                      <TableCell>{partner.email || "-"}</TableCell>
                      <TableCell>
                        <Badge
                          className={
                            partner.status === "Active"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }
                        >
                          {partner.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleStatus(partner)}
                          >
                            {partner.status === "Active" ? "Deactivate" : "Activate"}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => handleDeletePartner(partner._id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Partner</DialogTitle>
            <DialogDescription>
              Enter the partner details below
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddPartner}>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium">Name</label>
                <Input
                  placeholder="Partner name"
                  value={newPartner.name}
                  onChange={(e) =>
                    setNewPartner({ ...newPartner, name: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Phone</label>
                <Input
                  placeholder="Phone number"
                  value={newPartner.phone}
                  onChange={(e) =>
                    setNewPartner({ ...newPartner, phone: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Email (Optional)</label>
                <Input
                  placeholder="Email address"
                  type="email"
                  value={newPartner.email}
                  onChange={(e) =>
                    setNewPartner({ ...newPartner, email: e.target.value })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Add Partner</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}