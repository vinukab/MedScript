import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Autocomplete } from "@/components/ui/autocomplete";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import {
    Upload,
    FileSpreadsheet,
    AlertCircle,
    CheckCircle2,
    X,
    PlusCircle,
    Pencil,
    Trash2,
    Loader2,
    Save,
} from "lucide-react";


interface MedicineRow {
    medicine_id: number;
    medicine_name: string;
    strength?: string;
    strength_unit?: string;
    form?: string;
    manufacturer?: string;
    description?: string;
}

interface MedicineFormData {
    medicine_name: string;
    strength: string;
    strength_unit: string;
    form: string;
    manufacturer: string;
    description: string;
}

interface UploadResult {
    success: number;
    failed: number;
    errors: string[];
}

const BLANK_FORM: MedicineFormData = {
    medicine_name: "",
    strength: "",
    strength_unit: "",
    form: "",
    manufacturer: "",
    description: "",
};

// Match the same options used in the prescription's addMedicineForm
const STRENGTH_UNITS = ["mg", "g", "μg", "ml", "capsules", "tablets", "mcg", "IU", "%", "mEq"];
const FORMS = [
    "Tablet",
    "Capsule",
    "Syrup",
    "Injection",
    "Cream",
    "Drops",
    "Powder",
    "Patch",
    "Gel",
    "Inhaler",
];

const strengthUnitOptions = STRENGTH_UNITS.map((u, i) => ({ id: i, value: u, label: u }));
const formOptions = FORMS.map((f, i) => ({ id: i, value: f, label: f }));

// ─────────────────────────────────────────────
// Add Medicine Tab
// ─────────────────────────────────────────────
function AddMedicineTab() {
    const { toast } = useToast();
    const [form, setForm] = useState<MedicineFormData>(BLANK_FORM);
    const [errors, setErrors] = useState<Partial<MedicineFormData>>({});
    const [saving, setSaving] = useState(false);
    const [recentMedicines, setRecentMedicines] = useState<MedicineRow[]>([]);
    const [loadingRecent, setLoadingRecent] = useState(true);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    // Load recent medicines on mount
    useEffect(() => {
        fetchRecent();
    }, []);

    async function fetchRecent() {
        setLoadingRecent(true);
        try {
            const res = await api.get("/medicines/recent", { params: { limit: 10 } });
            setRecentMedicines(res.data);
        } catch {
            // Non-critical; silently fail
        } finally {
            setLoadingRecent(false);
        }
    }

    function validate(): boolean {
        const newErrors: Partial<MedicineFormData> = {};
        if (!form.medicine_name.trim()) {
            newErrors.medicine_name = "Medicine name is required";
        }
        if (form.strength && isNaN(Number(form.strength))) {
            newErrors.strength = "Strength must be a number";
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }

    function handleChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        if (errors[name as keyof MedicineFormData]) {
            setErrors((prev) => ({ ...prev, [name]: undefined }));
        }
    }

    async function submitForm(clearAfter: boolean) {
        if (!validate()) return;
        setSaving(true);
        const payload = {
            medicine_name: form.medicine_name.trim(),
            strength: form.strength ? Number(form.strength) : null,
            strength_unit: form.strength_unit || null,
            form: form.form || null,
            manufacturer: form.manufacturer.trim() || null,
            description: form.description.trim() || null,
        };
        try {
            if (editingId !== null) {
                await api.put(`/medicines/${editingId}`, payload);
                toast({ title: "Medicine updated", description: `"${payload.medicine_name}" has been updated.` });
                setEditingId(null);
            } else {
                await api.post("/medicines", payload);
                toast({ title: "Medicine added", description: `"${payload.medicine_name}" has been saved.` });
            }
            if (clearAfter) {
                setForm(BLANK_FORM);
            }
            fetchRecent();
        } catch (err: any) {
            const msg = err.response?.data?.error || err.message || "Failed to save medicine";
            toast({ title: "Error", description: msg, variant: "destructive" });
        } finally {
            setSaving(false);
        }
    }

    function startEdit(med: MedicineRow) {
        setEditingId(med.medicine_id);
        setForm({
            medicine_name: med.medicine_name ?? "",
            strength: med.strength != null ? String(med.strength) : "",
            strength_unit: med.strength_unit ?? "",
            form: med.form ?? "",
            manufacturer: med.manufacturer ?? "",
            description: med.description ?? "",
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function cancelEdit() {
        setEditingId(null);
        setForm(BLANK_FORM);
        setErrors({});
    }

    async function deleteMedicine(id: number, name: string) {
        setDeletingId(id);
        try {
            await api.delete(`/medicines/${id}`);
            toast({ title: "Medicine deleted", description: `"${name}" has been removed.` });
            setRecentMedicines((prev) => prev.filter((m) => m.medicine_id !== id));
        } catch (err: any) {
            const msg = err.response?.data?.error || err.message || "Failed to delete medicine";
            toast({ title: "Error", description: msg, variant: "destructive" });
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <div className="space-y-6">
            {/* Form */}
            <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    {editingId !== null ? (
                        <>
                            <Pencil className="h-5 w-5 text-primary" />
                            Edit Medicine
                        </>
                    ) : (
                        <>
                            <PlusCircle className="h-5 w-5 text-primary" />
                            New Medicine
                        </>
                    )}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Medicine Name */}
                    <div className="md:col-span-2 space-y-1.5">
                        <Label htmlFor="medicine_name">
                            Medicine Name <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="medicine_name"
                            name="medicine_name"
                            placeholder="e.g. Paracetamol"
                            value={form.medicine_name}
                            onChange={handleChange}
                            className={errors.medicine_name ? "border-destructive" : ""}
                        />
                        {errors.medicine_name && (
                            <p className="text-xs text-destructive">{errors.medicine_name}</p>
                        )}
                    </div>

                    {/* Strength */}
                    <div className="space-y-1.5">
                        <Label htmlFor="strength">Strength</Label>
                        <Input
                            id="strength"
                            name="strength"
                            type="number"
                            min="0"
                            placeholder="e.g. 500"
                            value={form.strength}
                            onChange={handleChange}
                            className={errors.strength ? "border-destructive" : ""}
                        />
                        {errors.strength && (
                            <p className="text-xs text-destructive">{errors.strength}</p>
                        )}
                    </div>

                    {/* Strength Unit */}
                    <div className="space-y-1.5">
                        <Label htmlFor="strength_unit">Strength Unit</Label>
                        <Autocomplete
                            options={strengthUnitOptions}
                            value={form.strength_unit}
                            onChange={(id) => {
                                const opt = strengthUnitOptions.find((o) => o.id === id);
                                if (opt) setForm((prev) => ({ ...prev, strength_unit: opt.value }));
                            }}
                            onInputChange={(val) => setForm((prev) => ({ ...prev, strength_unit: val }))}
                            placeholder="e.g. mg, ml…"
                        />
                    </div>

                    {/* Form (dosage form) */}
                    <div className="space-y-1.5">
                        <Label htmlFor="form">Form</Label>
                        <Autocomplete
                            options={formOptions}
                            value={form.form}
                            onChange={(id) => {
                                const opt = formOptions.find((o) => o.id === id);
                                if (opt) setForm((prev) => ({ ...prev, form: opt.value }));
                            }}
                            onInputChange={(val) => setForm((prev) => ({ ...prev, form: val }))}
                            placeholder="e.g. Tablet, Syrup…"
                        />
                    </div>

                    {/* Manufacturer */}
                    <div className="space-y-1.5">
                        <Label htmlFor="manufacturer">Manufacturer</Label>
                        <Input
                            id="manufacturer"
                            name="manufacturer"
                            placeholder="e.g. GSK"
                            value={form.manufacturer}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Description */}
                    <div className="md:col-span-2 space-y-1.5">
                        <Label htmlFor="description">Description</Label>
                        <textarea
                            id="description"
                            name="description"
                            rows={3}
                            placeholder="Optional notes about this medicine…"
                            value={form.description}
                            onChange={handleChange}
                            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none"
                        />
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-3 mt-6">
                    <Button onClick={() => submitForm(false)} disabled={saving} className="min-w-28">
                        {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                        {editingId !== null ? "Update" : "Save"}
                    </Button>
                    {editingId !== null && (
                        <Button variant="ghost" onClick={cancelEdit} disabled={saving}>
                            Cancel
                        </Button>
                    )}
                </div>
            </Card>

            <Card className="p-6">
                <h3 className="font-semibold mb-4 text-base">Recently Added</h3>
                {loadingRecent ? (
                    <div className="flex items-center gap-2 text-muted-foreground text-sm py-4">
                        <Loader2 className="h-4 w-4 animate-spin" /> Loading…
                    </div>
                ) : recentMedicines.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-4">No medicines found. Add one above!</p>
                ) : (
                    <div className="divide-y divide-border">
                        {recentMedicines.map((med) => (
                            <div
                                key={med.medicine_id}
                                className="flex items-center justify-between py-3 gap-4"
                            >
                                <div className="min-w-0">
                                    <p className="font-medium text-sm truncate">{med.medicine_name}</p>
                                    <p className="text-xs text-muted-foreground truncate">
                                        {[
                                            med.strength != null ? `${med.strength}${med.strength_unit ?? ""}` : null,
                                            med.form,
                                            med.manufacturer,
                                        ]
                                            .filter(Boolean)
                                            .join(" · ")}
                                    </p>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                                        onClick={() => startEdit(med)}
                                        title="Edit"
                                    >
                                        <Pencil className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                        onClick={() => deleteMedicine(med.medicine_id, med.medicine_name)}
                                        disabled={deletingId === med.medicine_id}
                                        title="Delete"
                                    >
                                        {deletingId === med.medicine_id ? (
                                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                        ) : (
                                            <Trash2 className="h-3.5 w-3.5" />
                                        )}
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Card>
        </div>
    );
}

// ─────────────────────────────────────────────
// Bulk Upload Tab  (ported from original bulkUpload.tsx)
// ─────────────────────────────────────────────
function BulkUploadTab() {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [result, setResult] = useState<UploadResult | null>(null);
    const { toast } = useToast();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            const fileType = selectedFile.name.split(".").pop()?.toLowerCase();
            if (fileType === "csv" || fileType === "xlsx" || fileType === "xls") {
                setFile(selectedFile);
                setResult(null);
            } else {
                toast({
                    title: "Invalid file type",
                    description: "Please upload a CSV or Excel file",
                    variant: "destructive",
                });
            }
        }
    };

    const parseCSV = (text: string): any[] => {
        const lines = text.split("\n").filter((line) => line.trim());
        const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
        return lines.slice(1).map((line) => {
            const values = line.split(",").map((v) => v.trim());
            const medicine: any = {};
            headers.forEach((header, index) => {
                medicine[header] = values[index];
            });
            return medicine;
        });
    };

    const parseExcel = async (file: File): Promise<any[]> => {
        const XLSX = await import("xlsx");
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = e.target?.result;
                    const workbook = XLSX.read(data, { type: "binary" });
                    const sheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[sheetName];
                    const jsonData = XLSX.utils.sheet_to_json(worksheet);
                    const normalizedData = jsonData.map((row: any) => {
                        const normalized: any = {};
                        Object.keys(row).forEach((key) => {
                            normalized[key.toLowerCase()] = row[key];
                        });
                        return normalized;
                    });
                    resolve(normalizedData);
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = () => reject(reader.error);
            reader.readAsBinaryString(file);
        });
    };

    const handleUpload = async () => {
        if (!file) {
            toast({
                title: "No file selected",
                description: "Please select a CSV or Excel file to upload",
                variant: "destructive",
            });
            return;
        }

        setUploading(true);
        setResult(null);

        try {
            let medicines: any[] = [];
            const fileType = file.name.split(".").pop()?.toLowerCase();
            if (fileType === "csv") {
                const text = await file.text();
                medicines = parseCSV(text);
            } else if (fileType === "xlsx" || fileType === "xls") {
                medicines = await parseExcel(file);
            }

            if (medicines.length === 0) {
                toast({
                    title: "Empty file",
                    description: "The file contains no data",
                    variant: "destructive",
                });
                setUploading(false);
                return;
            }

            const uploadResult: UploadResult = { success: 0, failed: 0, errors: [] };

            for (const medicine of medicines) {
                try {
                    await saveBulkEntry(medicine);
                    uploadResult.success++;
                } catch (error: any) {
                    uploadResult.failed++;
                    const errorMsg =
                        error.response?.data?.message || error.message || "Unknown error";
                    uploadResult.errors.push(
                        `Row ${uploadResult.success + uploadResult.failed}: ${errorMsg}`
                    );
                }
            }

            setResult(uploadResult);

            if (uploadResult.success > 0) {
                toast({
                    title: "Upload complete",
                    description: `Successfully uploaded ${uploadResult.success} medicine(s)`,
                });
            }
            if (uploadResult.failed > 0) {
                toast({
                    title: "Some uploads failed",
                    description: `${uploadResult.failed} medicine(s) failed to upload`,
                    variant: "destructive",
                });
            }
        } catch (error: any) {
            toast({
                title: "Upload failed",
                description: error.message || "Failed to process the file",
                variant: "destructive",
            });
        } finally {
            setUploading(false);
        }
    };

    const clearFile = () => {
        setFile(null);
        setResult(null);
    };

    return (
        <div className="space-y-6">
            <Card className="p-6">
                <div className="space-y-6">
                    {/* File picker */}
                    <div className="space-y-2">
                        <Label htmlFor="file-upload">Select File</Label>
                        <div className="flex items-center gap-4">
                            <div className="flex-1">
                                <Input
                                    id="file-upload"
                                    type="file"
                                    accept=".csv,.xlsx,.xls"
                                    onChange={handleFileChange}
                                    disabled={uploading}
                                    className="h-12 cursor-pointer text-sm file:mr-4 file:rounded-md file:border file:border-input file:bg-muted file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-foreground file:cursor-pointer hover:file:bg-muted/80"
                                />
                            </div>
                            {file && (
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={clearFile}
                                    disabled={uploading}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                        {file && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                                <FileSpreadsheet className="h-4 w-4" />
                                <span>{file.name}</span>
                                <span className="text-xs">({(file.size / 1024).toFixed(2)} KB)</span>
                            </div>
                        )}
                    </div>

                    <Button
                        onClick={handleUpload}
                        disabled={!file || uploading}
                        className="w-full"
                        size="lg"
                    >
                        {uploading ? (
                            <>
                                <Loader2 className="animate-spin mr-2 h-4 w-4" />
                                Uploading…
                            </>
                        ) : (
                            <>
                                <Upload className="mr-2 h-4 w-4" />
                                Upload
                            </>
                        )}
                    </Button>

                    {/* Results */}
                    {result && (
                        <div className="space-y-4 pt-4 border-t">
                            <h3 className="font-semibold text-lg">Upload Results</h3>
                            <div className="grid grid-cols-5 gap-4">
                                <Card className="p-4 bg-success/10 border-success/20">
                                    <div className="flex items-start gap-2">
                                        <CheckCircle2 className="h-5 w-5 text-success" />
                                        <div>
                                            <p className="text-sm text-muted-foreground">Successful</p>
                                            <p className="text-2xl font-bold text-success">{result.success}</p>
                                        </div>
                                    </div>
                                </Card>
                                <Card className="p-4 bg-destructive/10 border-destructive/20">
                                    <div className="flex items-start gap-2">
                                        <AlertCircle className="h-5 w-5 text-destructive" />
                                        <div>
                                            <p className="text-sm text-muted-foreground">Failed</p>
                                            <p className="text-2xl font-bold text-destructive">{result.failed}</p>
                                        </div>
                                    </div>
                                </Card>
                            </div>
                            {result.errors.length > 0 && (
                                <div className="space-y-2">
                                    <h4 className="font-medium text-sm text-destructive">Error Details:</h4>
                                    <div className="max-h-60 overflow-auto bg-destructive/5 rounded-lg p-4 space-y-1 custom-scrollbar">
                                        {result.errors.map((error, index) => (
                                            <p key={index} className="text-sm text-muted-foreground">
                                                • {error}
                                            </p>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </Card>

            {/* Instructions */}
            <Card className="p-6 bg-muted/30">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-primary" />
                    File Format Instructions
                </h3>
                <div className="space-y-2 text-sm text-muted-foreground">
                    <p>Your CSV or Excel file should include the following columns:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                        <li><strong>medicine_name</strong>: Medicine name (required)</li>
                        <li><strong>strength</strong>: Strength/dosage value (e.g., 500 mg)</li>
                        <li><strong>form</strong>: Medicine form (tablet, capsule, powder, etc.)</li>
                        <li><strong>manufacturer</strong>: Manufacturer name</li>
                        <li><strong>description</strong>: Additional description (optional)</li>
                    </ul>
                    <p className="mt-3">
                        <strong>Note:</strong> Column names are case-insensitive. Make sure the first row
                        contains the column headers.
                    </p>
                </div>
            </Card>
        </div>
    );
}

// Helper – replicates the original save logic for bulk entries
async function saveBulkEntry(medicine: any) {
    const GROUPABLE_FIELDS = ["strength", "form", "manufacturer"];
    const expandedMedicinesList = expandRows(medicine, GROUPABLE_FIELDS);

    const entries = expandedMedicinesList.map((med) => {
        if (med.strength) {
            const originalStrength = String(med.strength).trim();
            const match = originalStrength.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
            if (match) {
                med.strength = parseFloat(match[1]);
                med.strength_unit = match[2].trim() || med.strength_unit;
            } else {
                med.strength_unit = originalStrength;
                med.strength = null;
            }
        }
        return med;
    });

    for (const entry of entries) {
        await api.post("/medicines", entry);
    }
}

function expandRows(medicine: any, fields: string[]): any[] {
    const fieldValuesMap: Record<string, string[]> = {};
    const nonExpandingObject: any = Object.fromEntries(
        Object.entries(medicine).filter(([key]) => !fields.includes(key))
    );

    fields.forEach((field) => {
        const value = medicine[field];
        if (value) {
            fieldValuesMap[field] = String(value)
                .split(",")
                .map((v: string) => v.trim())
                .filter((v) => v);
        } else {
            fieldValuesMap[field] = [];
        }
    });

    let expandedMedicines: any[] = [{ ...nonExpandingObject }];

    for (const field of fields) {
        const values = fieldValuesMap[field];
        if (values.length > 0) {
            const newExpandedMedicines: any[] = [];
            expandedMedicines.forEach((med) => {
                values.forEach((value: string) => {
                    newExpandedMedicines.push({ ...med, [field]: value });
                });
            });
            expandedMedicines = newExpandedMedicines;
        }
    }

    return expandedMedicines;
}

// ─────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────
export default function Medicines() {
    return (
        <div className="container mx-auto p-6 max-w-4xl">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-foreground mb-2">Medicine Manager</h1>
                <p className="text-muted-foreground">
                    Add medicines one by one or bulk-upload from a CSV / Excel file.
                </p>
            </div>

            <Tabs defaultValue="add">
                <TabsList className="mb-6 w-full sm:w-auto">
                    <TabsTrigger value="add" className="flex items-center gap-2">
                        <PlusCircle className="h-4 w-4" />
                        Add Medicine
                    </TabsTrigger>
                    <TabsTrigger value="bulk" className="flex items-center gap-2">
                        <Upload className="h-4 w-4" />
                        Bulk Upload
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="add">
                    <AddMedicineTab />
                </TabsContent>

                <TabsContent value="bulk">
                    <BulkUploadTab />
                </TabsContent>
            </Tabs>
        </div>
    );
}
