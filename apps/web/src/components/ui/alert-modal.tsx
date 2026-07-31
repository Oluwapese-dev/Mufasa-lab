import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle } from "lucide-react";

interface AlertModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  type: "success" | "error";
  onClose: () => void;
  buttonText?: string;
}

export function AlertModal({
  isOpen,
  title,
  message,
  type,
  onClose,
  buttonText = "OK",
}: AlertModalProps) {
  if (!isOpen) return null;

  const isSuccess = type === "success";

  return (
    <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-white/20 dark:border-white/10 shadow-2xl">
        <CardHeader className="flex flex-col items-center gap-3 pb-2 text-center">
          {isSuccess ? (
            <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center shrink-0 mb-2">
              <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-full bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center shrink-0 mb-2">
              <XCircle className="w-8 h-8 text-rose-600 dark:text-rose-400" />
            </div>
          )}
          <CardTitle className="text-xl font-bold text-slate-900 dark:text-white">
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-2 flex flex-col items-center text-center">
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-8 px-4 leading-relaxed">
            {message}
          </p>
          <Button
            variant="default"
            onClick={onClose}
            className={`w-full max-w-[200px] shadow-md ${
              isSuccess 
                ? "bg-green-600 hover:bg-green-700 text-white shadow-green-500/20" 
                : "bg-rose-600 hover:bg-rose-700 text-white shadow-rose-500/20"
            }`}
          >
            {buttonText}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
