import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "../components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../components/ui/alert-dialog";
import { Plus, Edit, Trash2, FolderTree } from "lucide-react";
import { toast } from "sonner";

export function Categories() {
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [deleteCategoryId, setDeleteCategoryId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  const [categoryName, setCategoryName] = useState("");
  const [categoryId, setCategoryId] = useState("");

  useEffect(() => {
    Promise.all([
      fetch(`${import.meta.env.VITE_API_URL}/api/categories`),
      fetch(`${import.meta.env.VITE_API_URL}/api/products?includeInactive=true`)
    ])
      .then(([catsRes, prodsRes]) => Promise.all([catsRes.json(), prodsRes.json()]))
      .then(([categoriesData, productsData]) => {
        setCategories(categoriesData || []);
        setProducts(productsData || []);
      })
      .catch(() => {});
  }, []);

  const generateCategoryId = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleAddCategory = async () => {
    if (!categoryName.trim()) {
      toast.error("Category name is required");
      return;
    }
    if (categoryName.trim().length < 2) {
      toast.error("Category name must be at least 2 characters");
      return;
    }

    const finalCategoryId = categoryId.trim() || generateCategoryId();

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categoryId: finalCategoryId, name: categoryName })
      });
      const newCategoryDB = await response.json();
      
      if (!response.ok) {
        toast.error(newCategoryDB.message || "Failed to add category");
        return;
      }
      
      const newCategory: any = {
        id: newCategoryDB._id,
        categoryId: newCategoryDB.categoryId,
        name: newCategoryDB.name,
        productCount: 0
      };

      setCategories([...categories, newCategory]);
      toast.success("Category added successfully");
      setIsAddDialogOpen(false);
      setCategoryName("");
      setCategoryId("");
    } catch {
      toast.error("Failed to add category");
    }
  };

  const handleEditCategory = async () => {
    if (!selectedCategory) return;
    if (!categoryName.trim()) {
      toast.error("Category name is required");
      return;
    }
    if (categoryName.trim().length < 2) {
      toast.error("Category name must be at least 2 characters");
      return;
    }

    const finalCategoryId = categoryId.trim() || selectedCategory.categoryId || generateCategoryId();

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/categories/${selectedCategory.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categoryId: finalCategoryId, name: categoryName })
      });
      
      const result = await res.json();
      if (!res.ok) {
        toast.error(result.message || "Failed to update category");
        return;
      }
      
      setCategories((prevCategories) =>
        prevCategories.map((cat) =>
          cat.id === selectedCategory.id ? { ...cat, categoryId: finalCategoryId, name: categoryName } : cat
        )
      );

      toast.success("Category updated successfully");
      setIsEditDialogOpen(false);
      setCategoryName("");
      setCategoryId("");
      setSelectedCategory(null);
    } catch {
      toast.error("Failed to update category");
    }
  };

  const handleDeleteCategory = async () => {
    if (!deleteCategoryId) return;

    try {
      await fetch(`${import.meta.env.VITE_API_URL}/api/categories/${deleteCategoryId}`, {
        method: 'DELETE'
      });
    } catch {}

    setCategories((prevCategories) =>
      prevCategories.filter((cat) => cat.id !== deleteCategoryId)
    );
    toast.success("Category deleted successfully");
    setDeleteCategoryId(null);
  };

  const openEditDialog = (category: any) => {
    setSelectedCategory(category);
    setCategoryName(category.name);
    setCategoryId(category.categoryId || "");
    setIsEditDialogOpen(true);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold mb-1">Category Management</h1>
          <p className="text-sm text-gray-600">Organize products into categories</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button style={{ background: "#00eaceed" }} className="text-white hover:opacity-90 text-sm py-2">
              <Plus className="w-4 h-4 mr-1.5" />
              Add Category
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Category</DialogTitle>
              <DialogDescription>
                Create a new product category
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="category-id">Category ID (Optional)</Label>
                <Input
                  id="category-id"
                  placeholder="e.g., CAT001 (auto-generated if empty)"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value.toUpperCase())}
                  maxLength={10}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category-name">Category Name</Label>
                <Input
                  id="category-name"
                  placeholder="e.g., Spices"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setIsAddDialogOpen(false); setCategoryName(""); setCategoryId(""); }}>
                Cancel
              </Button>
              <Button
                style={{ background: "#00eaceed" }}
                className="text-white"
                onClick={handleAddCategory}
              >
                Add Category
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Categories Table */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Categories ({categories.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category ID</TableHead>
                  <TableHead>Category Name</TableHead>
                  <TableHead>Products Count</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                      <FolderTree className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                      <p>No categories found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  categories.map((category) => {
                    const count = products.filter((p: any) => p.category === category.name).length;
                    return (
                      <TableRow key={category._id}>
                        <TableCell className="font-medium">{category._id?.slice(-8)}</TableCell>
                        <TableCell className="font-medium">{category.name}</TableCell>
                        <TableCell className="text-gray-600">
                          {count} product(s)
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditDialog(category)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleteCategoryId(category._id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
            <DialogDescription>Update the category name</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-category-id">Category ID (Optional)</Label>
              <Input
                id="edit-category-id"
                placeholder="e.g., CAT001"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value.toUpperCase())}
                maxLength={10}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-category-name">Category Name</Label>
              <Input
                id="edit-category-name"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsEditDialogOpen(false); setCategoryName(""); setCategoryId(""); }}>
              Cancel
            </Button>
            <Button
              style={{ background: "#00eaceed" }}
              className="text-white"
              onClick={handleEditCategory}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteCategoryId} onOpenChange={() => setDeleteCategoryId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this category. Products in this category will
              need to be reassigned.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteCategory}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
