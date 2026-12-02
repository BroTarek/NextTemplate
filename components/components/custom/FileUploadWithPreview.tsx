'use client'

import React, { useState, useRef } from 'react'
import { uploadFile, MAX_UPLOAD_BYTES, ALLOWED_TYPES } from '@/lib/upload/presigned-upload'
import {
    UploadCloud,
    File,
    FileText,
    Image as ImageIcon,
    Music,
    Archive,
    Trash2,
    Eye,
    CheckCircle2,
    AlertCircle,
    X,
    RefreshCw,
    FolderPlus
} from 'lucide-react'

interface UploadedFile {
    id: string
    file: File
    name: string
    size: number
    type: string
    previewUrl?: string | undefined
    progress: number
    status: 'uploading' | 'completed' | 'error'
    errorMessage?: string | undefined
}

export const FileUploadWithPreview = () => {
    const [files, setFiles] = useState<UploadedFile[]>([])
    const [isDragOver, setIsDragOver] = useState<boolean>(false)
    const [previewModalUrl, setPreviewModalUrl] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement | null>(null)

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes'
        const k = 1024
        const sizes = ['Bytes', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    const getFileIcon = (fileType: string) => {
        if (fileType.startsWith('image/')) return <ImageIcon className="w-5 h-5 text-purple-500" />
        if (fileType.includes('pdf')) return <FileText className="w-5 h-5 text-red-500" />
        if (fileType.startsWith('audio/')) return <Music className="w-5 h-5 text-emerald-500" />
        if (fileType.includes('zip') || fileType.includes('rar') || fileType.includes('tar'))
            return <Archive className="w-5 h-5 text-amber-500" />
        return <File className="w-5 h-5 text-blue-500" />
    }

    const processFiles = (incomingFiles: FileList | File[]) => {
        const fileList = Array.from(incomingFiles)

        fileList.forEach((file) => {
            const fileId = Math.random().toString(36).substring(2, 9)
            let previewUrl: string | undefined

            if (file.type.startsWith('image/')) {
                previewUrl = URL.createObjectURL(file)
            }

            const newFileItem: UploadedFile = {
                id: fileId,
                file,
                name: file.name,
                size: file.size,
                type: file.type,
                previewUrl,
                progress: 0,
                status: 'uploading'
            }

            // Validate before uploading (the presign route validates again)
            if (file.size > MAX_UPLOAD_BYTES || !ALLOWED_TYPES.includes(file.type)) {
                setFiles((prev) => [
                    { ...newFileItem, status: 'error', errorMessage: `${file.name}: type or size not allowed` },
                    ...prev,
                ])
                return
            }

            setFiles((prev) => [newFileItem, ...prev])
            startUpload(fileId, file)
        })
    }

    // Real upload: presign → PUT to storage with progress → complete.
    // (Replaces the old setInterval that only simulated progress.)
    const controllers = useRef(new Map<string, AbortController>())

    const startUpload = (fileId: string, file: File) => {
        const controller = new AbortController()
        controllers.current.set(fileId, controller)
        const update = (patch: Partial<UploadedFile>) =>
            setFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, ...patch } : f)))

        uploadFile(file, {
            signal: controller.signal,
            onProgress: (percent) => update({ progress: percent }),
        })
            .then(() => update({ progress: 100, status: 'completed' }))
            .catch((error: unknown) => {
                if (controller.signal.aborted) return // cancelled by the user
                update({ status: 'error', errorMessage: error instanceof Error ? error.message : 'Upload failed' })
            })
            .finally(() => controllers.current.delete(fileId))
    }

    const cancelUpload = (id: string) => controllers.current.get(id)?.abort()

    const retryUpload = (id: string) => {
        const target = files.find((f) => f.id === id)
        if (!target) return
        setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, status: 'uploading', progress: 0, errorMessage: undefined } : f)))
        startUpload(id, target.file)
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragOver(false)
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            processFiles(e.dataTransfer.files)
        }
    }

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragOver(true)
    }

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragOver(false)
    }

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            processFiles(e.target.files)
            e.target.value = ''
        }
    }

    const removeFile = (id: string) => {
        cancelUpload(id) // removing an in-flight file also aborts its request
        setFiles((prev) => {
            const target = prev.find((f) => f.id === id)
            if (target?.previewUrl) {
                URL.revokeObjectURL(target.previewUrl)
            }
            return prev.filter((f) => f.id !== id)
        })
    }

    const clearAllFiles = () => {
        files.forEach((f) => {
            if (f.previewUrl) URL.revokeObjectURL(f.previewUrl)
        })
        setFiles([])
    }

    return (
        <div className="max-w-4xl mx-auto p-6 space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <UploadCloud className="w-6 h-6 text-blue-500" />
                        File Upload with Preview
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                        Drag and drop files to upload with real-time progress, file validation, and image preview lightbox.
                    </p>
                </div>

                {files.length > 0 && (
                    <button
                        onClick={clearAllFiles}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 rounded-lg hover:bg-rose-100 transition-colors"
                    >
                        <Trash2 className="w-3.5 h-3.5" /> Clear All ({files.length})
                    </button>
                )}
            </div>

            {/* Drag and Drop Zone */}
            <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 ${
                    isDragOver
                        ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 scale-[1.01]'
                        : 'border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40 hover:border-blue-400 hover:bg-slate-100/50 dark:hover:bg-slate-850'
                }`}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileInputChange}
                    multiple
                    className="hidden"
                    accept="image/*,.pdf,.doc,.docx,.zip,.audio/*"
                />

                <div className="w-14 h-14 bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mx-auto mb-3 shadow-inner">
                    <UploadCloud className="w-7 h-7" />
                </div>

                <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                    Click to upload or drag & drop files here
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                    Supports Images (PNG, JPG, SVG), Documents (PDF, DOCX), Audio, and Archives up to 50MB.
                </p>

                <div className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-xs">
                    <FolderPlus className="w-4 h-4 text-blue-500" /> Browse Computer Files
                </div>
            </div>

            {/* File List */}
            {files.length > 0 && (
                <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                        <span>Uploaded Queue ({files.length})</span>
                        <span className="text-xs font-normal text-slate-400">
                            {files.filter((f) => f.status === 'completed').length} / {files.length} Ready
                        </span>
                    </h4>

                    <div className="space-y-2.5 max-h-[360px] overflow-y-auto pe-1 custom-scrollbar">
                        {files.map((file) => (
                            <div
                                key={file.id}
                                className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                            >
                                {/* Thumbnail / File Icon & Details */}
                                <div className="flex items-center space-x-3 min-w-0 flex-1 pe-4">
                                    {file.previewUrl ? (
                                        <div
                                            onClick={() => setPreviewModalUrl(file.previewUrl!)}
                                            className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-hidden relative border border-slate-200 dark:border-slate-700 flex-shrink-0 cursor-pointer group"
                                        >
                                            <img
                                                src={file.previewUrl}
                                                alt={file.name}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                                            />
                                            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                                <Eye className="w-4 h-4 text-white" />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0 border border-slate-200 dark:border-slate-700">
                                            {getFileIcon(file.type)}
                                        </div>
                                    )}

                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between mb-1">
                                            <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate pe-2">
                                                {file.name}
                                            </p>
                                            <span className="text-[11px] font-mono text-slate-400">
                                                {formatFileSize(file.size)}
                                            </span>
                                        </div>

                                        {/* Progress Bar */}
                                        <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                                            <div
                                                style={{ width: `${file.progress}%` }}
                                                className={`h-full transition-all duration-300 ${
                                                    file.status === 'completed'
                                                        ? 'bg-emerald-500'
                                                        : 'bg-blue-600'
                                                }`}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Status Icon & Action Buttons */}
                                <div className="flex items-center space-x-2 flex-shrink-0">
                                    {file.status === 'uploading' && (
                                        <>
                                            {/* progressbar role → screen readers announce the percentage */}
                                            <span
                                                role="progressbar"
                                                aria-valuenow={file.progress}
                                                aria-valuemin={0}
                                                aria-valuemax={100}
                                                aria-label={`Uploading ${file.name}`}
                                                className="text-xs font-mono text-blue-600 dark:text-blue-400 font-semibold"
                                            >
                                                {file.progress}%
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => cancelUpload(file.id)}
                                                className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500"
                                                aria-label={`Cancel upload of ${file.name}`}
                                            >
                                                <X className="w-4 h-4" aria-hidden="true" />
                                            </button>
                                        </>
                                    )}

                                    {file.status === 'error' && (
                                        <button
                                            type="button"
                                            onClick={() => retryUpload(file.id)}
                                            className="p-1.5 rounded-lg text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                                            aria-label={`Retry upload of ${file.name}: ${file.errorMessage ?? 'failed'}`}
                                            title={file.errorMessage}
                                        >
                                            <RefreshCw className="w-4 h-4" aria-hidden="true" />
                                        </button>
                                    )}

                                    {file.status === 'completed' && (
                                        <CheckCircle2 className="w-5 h-5 text-emerald-500" aria-label="Uploaded" />
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => removeFile(file.id)}
                                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                        title="Remove file"
                                        aria-label={`Remove ${file.name}`}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Image Lightbox Preview Modal */}
            {previewModalUrl && (
                <div
                    onClick={() => setPreviewModalUrl(null)}
                    className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
                >
                    <div className="relative max-w-3xl max-h-[85vh] bg-slate-900 p-2 rounded-2xl border border-slate-700 shadow-2xl">
                        <button
                            onClick={() => setPreviewModalUrl(null)}
                            className="absolute -top-3 -end-3 w-8 h-8 bg-white text-slate-900 rounded-full flex items-center justify-center shadow-lg hover:bg-slate-200 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        <img
                            src={previewModalUrl}
                            alt="Full Preview"
                            className="max-w-full max-h-[80vh] rounded-xl object-contain"
                        />
                    </div>
                </div>
            )}
        </div>
    )
}

export default FileUploadWithPreview