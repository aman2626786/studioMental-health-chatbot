"use client";

import { Sparkles, FileText, Upload, X } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { useRef } from "react";

interface FilePanelProps {
  fileName: string | null;
  fileContent: string | null;
  onFileChange: (file: File) => void;
  onRemoveFile: () => void;
}

export function FilePanel({ fileName, fileContent, onFileChange, onRemoveFile }: FilePanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileChange(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.classList.remove('border-primary');
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileChange(file);
    }
  };
  
  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <Sparkles className="text-primary w-6 h-6" />
          <span>File Insights Chat</span>
        </CardTitle>
        <CardDescription>Upload a file and start asking questions.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col justify-center gap-6">
        <input
          type="file"
          accept=".txt,.md,.json,.csv"
          onChange={handleFileSelect}
          ref={fileInputRef}
          className="hidden"
        />
        {fileContent && fileName ? (
          <div className="flex flex-col items-center justify-center text-center p-6 border-2 border-dashed rounded-lg bg-card">
            <FileText className="w-12 h-12 text-primary" />
            <p className="mt-4 font-semibold font-headline">{fileName}</p>
            <p className="text-sm text-muted-foreground">{fileContent.length.toLocaleString()} characters</p>
            <Button variant="outline" size="sm" className="mt-4" onClick={() => { onRemoveFile(); if(fileInputRef.current) fileInputRef.current.value = ""; }}>
              <X className="w-4 h-4 mr-2" />
              Remove File
            </Button>
          </div>
        ) : (
          <div
            className="flex flex-col items-center justify-center text-center p-10 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary transition-colors bg-background"
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={(e) => {
              e.preventDefault();
              e.currentTarget.classList.add('border-primary');
            }}
            onDragLeave={(e) => {
              e.currentTarget.classList.remove('border-primary');
            }}
          >
            <Upload className="w-12 h-12 text-muted-foreground" />
            <p className="mt-4 font-semibold font-headline">Drop a file here or click</p>
            <p className="text-sm text-muted-foreground">.txt, .md, .json, .csv supported</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
