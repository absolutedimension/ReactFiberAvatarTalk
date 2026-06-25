import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, RefreshCw, CheckCircle, AlertCircle } from "lucide-react";

export default function AdminPage() {
    const [file, setFile] = useState<File | null>(null);
    const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
    const [indexStatus, setIndexStatus] = useState<"idle" | "running" | "success" | "error">("idle");
    const [message, setMessage] = useState("");

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setUploadStatus("idle");
            setMessage("");
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setUploadStatus("uploading");
        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch("/admin/upload", {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                throw new Error("Upload failed");
            }

            setUploadStatus("success");
            setMessage(`Successfully uploaded ${file.name}`);
            setFile(null);
        } catch (error) {
            console.error(error);
            setUploadStatus("error");
            setMessage("Failed to upload file.");
        }
    };

    const handleRunIndexer = async () => {
        setIndexStatus("running");
        try {
            const response = await fetch("/admin/index", {
                method: "POST",
            });

            if (!response.ok) {
                throw new Error("Indexer trigger failed");
            }

            setIndexStatus("success");
            setMessage("Indexer triggered successfully. It may take a few minutes to complete.");
        } catch (error) {
            console.error(error);
            setIndexStatus("error");
            setMessage("Failed to trigger indexer.");
        }
    };

    return (
        <div className="min-h-screen bg-brand-teal100 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-xl p-8 max-w-md w-full space-y-8">
                <div className="text-center space-y-2">
                    <h1 className="text-3xl font-display font-bold text-brand-dark">Admin Dashboard</h1>
                    <p className="text-brand-grey500">Manage your Knowledge Base</p>
                </div>

                <div className="space-y-6">
                    {/* Upload Section */}
                    <div className="space-y-4 p-6 bg-brand-teal100/50 rounded-2xl border border-brand-teal100">
                        <h2 className="text-lg font-semibold text-brand-dark flex items-center gap-2">
                            <Upload className="h-5 w-5 text-brand-primary" />
                            Upload Document
                        </h2>
                        <Input 
                            type="file" 
                            onChange={handleFileChange} 
                            className="bg-white border-brand-grey300"
                        />
                        <Button 
                            onClick={handleUpload} 
                            disabled={!file || uploadStatus === "uploading"}
                            className="w-full bg-brand-primary hover:bg-brand-secondary text-white"
                        >
                            {uploadStatus === "uploading" ? "Uploading..." : "Upload to Storage"}
                        </Button>
                    </div>

                    {/* Indexer Section */}
                    <div className="space-y-4 p-6 bg-brand-teal100/50 rounded-2xl border border-brand-teal100">
                        <h2 className="text-lg font-semibold text-brand-dark flex items-center gap-2">
                            <RefreshCw className="h-5 w-5 text-brand-primary" />
                            Update Search Index
                        </h2>
                        <p className="text-sm text-brand-grey500">
                            Run this after uploading new files to make them searchable.
                        </p>
                        <Button 
                            onClick={handleRunIndexer} 
                            disabled={indexStatus === "running"}
                            variant="outline"
                            className="w-full border-brand-primary text-brand-primary hover:bg-brand-primary/10"
                        >
                            {indexStatus === "running" ? "Running..." : "Run Indexer"}
                        </Button>
                    </div>

                    {/* Status Message */}
                    {message && (
                        <div className={`p-4 rounded-xl flex items-start gap-3 text-sm ${
                            uploadStatus === "error" || indexStatus === "error" 
                                ? "bg-red-50 text-red-600" 
                                : "bg-green-50 text-green-600"
                        }`}>
                            {uploadStatus === "error" || indexStatus === "error" ? (
                                <AlertCircle className="h-5 w-5 shrink-0" />
                            ) : (
                                <CheckCircle className="h-5 w-5 shrink-0" />
                            )}
                            <p>{message}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
